import "dotenv/config";
import express from "express";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import cookieSession from "cookie-session";
import crypto from "node:crypto";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { askStick } from "./ai.js";
import { loadDocs, search } from "./rag.js";
import * as store from "./store.js";
import {
  router as authRouter,
  attachUser,
  requireAuth,
  csrfGuard,
  pageGuard,
  configured,
  BASE_URL
} from "./auth.js";
import { createAdminRouter } from "./admin-api.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const IS_VERCEL = Boolean(process.env.VERCEL);
const IS_PROD = process.env.NODE_ENV === "production" || IS_VERCEL;

let loaded = { chunks: 0, files: 0 };
try {
  loaded = loadDocs(path.join(__dirname, "..", "docs"));
  console.log(`Đã nạp ${loaded.chunks} đoạn tài liệu từ ${loaded.files} file.`);
  if (loaded.chunks === 0) console.warn("Chưa có tài liệu nào trong thư mục docs/.");
} catch (err) {
  console.error("Lỗi khi nạp thư mục docs/:", err?.message);
}

const app = express();
const PORT = process.env.PORT || 3000;
const RATE_PER_MIN = Number(process.env.RATE_PER_MIN) || 8;
const DAILY_LIMIT = Number(process.env.DAILY_LIMIT) || 300;
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS) || 25000;
const MOCK = process.env.AI_MOCK === "true";
const MODEL = (
  process.env.GROQ_MODELS || "openai/gpt-oss-120b,openai/gpt-oss-20b"
)
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean)
  .join(", ");

// Khi chạy sau proxy (Vercel tự nhận là 1; nền tảng khác như Render đặt TRUST_PROXY=1)
app.set("trust proxy", Number(process.env.TRUST_PROXY) || (IS_VERCEL ? 1 : 0));
if (IS_PROD && !process.env.TRUST_PROXY && !IS_VERCEL) {
  console.warn("Đang chạy production mà chưa đặt TRUST_PROXY=1: cookie đăng nhập có thể không được gửi đi trên Render.");
}

/* ---------- Khóa ký cookie đăng nhập ---------- */
let SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) {
  if (IS_PROD && !IS_VERCEL) {
    console.error("Thiếu SESSION_SECRET. Hãy đặt một chuỗi ngẫu nhiên dài trong biến môi trường.");
    process.exit(1);
  }
  SESSION_SECRET = crypto.randomBytes(32).toString("hex");
  console.error(
    IS_VERCEL
      ? "CẢNH BÁO: Thiếu SESSION_SECRET trên Vercel! Đang dùng khóa tạm nên phiên đăng nhập sẽ bị mất giữa các lượt chạy. Hãy thêm SESSION_SECRET vào Environment Variables."
      : "Chưa đặt SESSION_SECRET: dùng khóa tạm, phiên đăng nhập sẽ mất mỗi khi khởi động lại server."
  );
}

/* ---------- Bảo mật HTTP ---------- */
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        // Ảnh đại diện lấy từ Google và GitHub
        "img-src": ["'self'", "data:", "https://*.googleusercontent.com", "https://avatars.githubusercontent.com"],
        // Cho phép nạp Google Fonts và style nội tuyến của biểu đồ / ô nhập liệu
        "style-src": ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        "font-src": ["'self'", "data:", "https://fonts.gstatic.com"],
        // Chạy http://localhost thì tắt, để trình duyệt không ép tải file qua https
        "upgrade-insecure-requests": IS_PROD ? [] : null
      }
    }
  })
);

app.use(express.json({ limit: "100kb" }));

app.use(
  cookieSession({
    name: "stick_session",
    keys: [SESSION_SECRET],
    maxAge: 7 * 24 * 3600 * 1000, // 7 ngày
    httpOnly: true, // JavaScript trên trang không đọc được cookie
    sameSite: "lax", // chặn gửi cookie từ các trang web khác (trừ khi bấm link)
    secure: IS_PROD // chỉ gửi qua https khi chạy thật
  })
);
app.use(attachUser);
app.use(authRouter);

// Các trang cần đăng nhập (phải đặt TRƯỚC express.static)
app.get("/chat.html", pageGuard(false));
app.get("/admin.html", pageGuard(true));

// Chỉ thư mục public/ được phép truy cập từ trình duyệt (docs/, src/, data/, .env nằm ngoài)
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

/* ---------- Giới hạn ---------- */

// 1) Theo từng tài khoản: tối đa RATE_PER_MIN câu mỗi phút
const chatLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: RATE_PER_MIN,
  keyGenerator: (req) => req.user.id, // luôn có req.user vì requireAuth chạy trước
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: (req, res) => {
    store.bump("limited");
    res.status(429).json({ error: "Bạn hỏi hơi nhanh rồi, đợi một chút rồi thử lại nhé." });
  }
});

// 2) Toàn hệ thống: tối đa DAILY_LIMIT lượt gọi AI mỗi ngày (đếm lưu trong kho dữ liệu)
function takeDailySlot() {
  if (store.countToday("aiCalls") >= DAILY_LIMIT) return false;
  store.bump("aiCalls");
  return true;
}

// 3) Thời gian chờ cho lệnh gọi AI
function withTimeout(promise, ms) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(Object.assign(new Error("AI timeout"), { status: 504 })), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// Thử lại một lần nếu model đang bận (503); các lỗi khác báo ngay
async function askSafely(turns, hits) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await withTimeout(askStick(turns, hits), AI_TIMEOUT_MS);
    } catch (err) {
      if (attempt >= 2 || err?.status !== 503) throw err;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

const notBlocked = (req, res, next) => {
  if (req.user.blocked) {
    return res.status(403).json({ error: "Tài khoản của bạn đã bị khóa. Hãy liên hệ quản trị viên." });
  }
  next();
};

/* ---------- API chat (cần đăng nhập) ---------- */

app.post("/api/chat", requireAuth, csrfGuard, notBlocked, chatLimiter, async (req, res) => {
  const { message, history } = req.body ?? {};

  if (typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Vui lòng nhập câu hỏi." });
  }
  if (message.length > 1000) {
    return res.status(400).json({ error: "Câu hỏi quá dài (tối đa 1000 ký tự)." });
  }

  // Giữ cấu trúc turns (vai "bot" -> "model") để khớp với hàm askStick trong src/ai.js, chỉ lấy 12 tin gần nhất
  const turns = [];
  let prevUser = "";
  if (Array.isArray(history)) {
    for (const h of history.slice(-12)) {
      const text = typeof h?.text === "string" ? h.text.trim() : "";
      if (!text || (h.role !== "user" && h.role !== "bot")) continue;
      if (h.role === "user") prevUser = text.slice(0, 1000);
      turns.push({
        role: h.role === "bot" ? "model" : "user",
        parts: [{ text: text.slice(0, 4000) }]
      });
    }
  }
  while (turns.length && turns[0].role === "model") turns.shift();
  turns.push({ role: "user", parts: [{ text: message.trim() }] });

  // Tìm tài liệu. Ghép cả câu hỏi trước để câu nối tiếp vẫn tìm đúng chủ đề
  const hits = search(prevUser + " " + message);

  if (!takeDailySlot()) {
    store.bump("limited");
    return res.status(429).json({ error: "Stick đã hết lượt hỏi trong hôm nay, bạn quay lại vào ngày mai nhé." });
  }

  try {
    const reply = await askSafely(turns, hits);

    // Chỉ trả về những nguồn mà câu trả lời thật sự trích dẫn bằng [1], [2]...
    const noCode = reply.replace(/```[\s\S]*?```/g, ""); // bỏ khối code, tránh nhầm với a[1]
    const cited = [...new Set([...noCode.matchAll(/(?<![\w\]])\[(\d{1,2})\](?!\()/g)].map((m) => Number(m[1])))]
      .filter((n) => n >= 1 && n <= hits.length)
      .sort((a, b) => a - b);
    const sources = cited.map((n) => ({ n, file: hits[n - 1].file, heading: hits[n - 1].heading }));

    store.recordQuestion(req.user.id);
    res.json({ reply, sources });
  } catch (err) {
    // Lỗi thật chỉ ghi ở server (không ghi nội dung câu hỏi), người dùng chỉ thấy câu thân thiện
    console.error("Lỗi gọi AI:", err?.status, err?.message);
    store.bump("errors");

    if (err?.status === 429) {
      return res.status(429).json({ error: "Stick đang quá tải hoặc hết hạn mức, thử lại sau ít phút nhé." });
    }
    if (err?.status === 504) {
      return res.status(504).json({ error: "Stick trả lời quá lâu, bạn thử lại nhé." });
    }
    if (err?.status === 503) {
      return res.status(503).json({ error: "Mô hình AI đang bận, bạn thử lại sau ít phút nhé." });
    }
    res.status(500).json({ error: "Stick đang gặp sự cố, bạn thử lại sau nhé." });
  }
});

/* ---------- API quản trị (chỉ quản trị viên) ---------- */
app.use(
  createAdminRouter({
    mock: MOCK,
    model: MODEL,
    isProd: IS_PROD,
    ratePerMin: RATE_PER_MIN,
    dailyLimit: DAILY_LIMIT
  })
);

/* ---------- Xử lý lỗi chung ---------- */

app.use("/api", (req, res) => {
  res.status(404).json({ error: "Không tìm thấy." });
});

app.use((err, req, res, next) => {
  if (err?.type === "entity.too.large") return res.status(413).json({ error: "Dữ liệu gửi lên quá lớn." });
  if (err?.type === "entity.parse.failed") return res.status(400).json({ error: "Dữ liệu gửi lên không hợp lệ." });
  console.error("Lỗi không mong đợi:", err?.message);
  res.status(500).json({ error: "Có lỗi xảy ra, thử lại nhé." });
});

if (!IS_VERCEL) {
  app.listen(PORT, () => {
    console.log(`Stick đang chạy tại http://localhost:${PORT}`);
    console.log(`Địa chỉ gốc cho đăng nhập: ${BASE_URL}`);
    console.log(`Đăng nhập: Google ${configured("google") ? "✔" : "✘ (chưa cấu hình)"} | GitHub ${configured("github") ? "✔" : "✘ (chưa cấu hình)"}`);
    console.log(MOCK ? "AI: chế độ GIẢ LẬP" : `AI: Groq (${MODEL})`);
  });
}

export default app;