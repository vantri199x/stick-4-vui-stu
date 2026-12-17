import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = process.env.DATA_FILE || path.join(__dirname, "..", "data", "db.json");

// Ngày theo giờ Việt Nam (UTC+7). Dùng chung cho thống kê và trần lượt hỏi mỗi ngày.
export function dayKey(ts = Date.now()) {
  return new Date(ts + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

let db = { users: {}, stats: {} };
try {
  const raw = JSON.parse(fs.readFileSync(FILE, "utf8"));
  db = { users: raw.users || {}, stats: raw.stats || {} };
} catch {
  /* lần chạy đầu tiên: chưa có file dữ liệu */
}

/* ---------- Ghi file: gom nhiều thay đổi, ghi tạm rồi đổi tên để không hỏng file ---------- */
let timer = null;
function writeNow() {
  clearTimeout(timer);
  timer = null;
  try {
    fs.mkdirSync(path.dirname(FILE), { recursive: true });
    const tmp = FILE + ".tmp";
    fs.writeFileSync(tmp, JSON.stringify(db));
    fs.renameSync(tmp, FILE);
  } catch (e) {
    console.error("Không ghi được dữ liệu:", e.message);
  }
}
function save() {
  if (!timer) timer = setTimeout(writeNow, 1000);
}
for (const sig of ["SIGINT", "SIGTERM"]) {
  process.once(sig, () => {
    if (timer) writeNow();
    process.exit(0);
  });
}

/* ---------- Thống kê theo ngày ---------- */
export function bump(kind, n = 1) {
  const k = dayKey();
  if (!db.stats[k]) {
    db.stats[k] = {};
    const keys = Object.keys(db.stats).sort();
    while (keys.length > 120) delete db.stats[keys.shift()]; // chỉ giữ 120 ngày gần nhất
  }
  db.stats[k][kind] = (db.stats[k][kind] || 0) + n;
  save();
}
export const countToday = (kind) => db.stats[dayKey()]?.[kind] || 0;
export const getStats = () => db.stats;

/* ---------- Người dùng ---------- */
const fields = (p) => ({
  provider: p.provider,
  name: p.name || "",
  email: p.email || "",
  avatar: p.avatar || "",
  login: p.login || ""
});

// Lấy bản ghi; nếu chưa có (ví dụ file dữ liệu bị xóa khi máy chủ khởi động lại) thì dựng lại. Không ghi đĩa khi đã có.
export function ensureUser(p) {
  let u = db.users[p.id];
  if (!u) {
    const now = Date.now();
    u = db.users[p.id] = { id: p.id, ...fields(p), createdAt: now, lastLogin: now, lastActive: now, questions: 0, blocked: false };
    save();
  }
  return u;
}

// Gọi khi người dùng vừa đăng nhập xong: tạo mới (đăng ký) hoặc cập nhật thông tin (đăng nhập)
export function loginUser(p) {
  const isNew = !db.users[p.id];
  const u = ensureUser(p);
  Object.assign(u, fields(p));
  u.lastLogin = Date.now();
  u.lastActive = u.lastLogin;
  bump("logins");
  if (isNew) bump("signups");
  save();
  return u;
}

export const getUser = (id) => db.users[id] || null;
export const listUsers = () => Object.values(db.users).sort((a, b) => b.lastLogin - a.lastLogin);

export function setBlocked(id, blocked) {
  const u = db.users[id];
  if (!u) return null;
  u.blocked = !!blocked;
  save();
  return u;
}

export function recordQuestion(userId) {
  const u = db.users[userId];
  if (u) {
    u.questions = (u.questions || 0) + 1;
    u.lastActive = Date.now();
  }
  bump("questions");
}