const $ = (id) => document.getElementById(id);

// Tạo phần tử an toàn: chữ luôn đi qua textContent, không dùng innerHTML
function h(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v === true ? "" : v);
  }
  for (const c of children.flat()) {
    if (c == null || c === false) continue;
    node.append(c.nodeType ? c : document.createTextNode(String(c)));
  }
  return node;
}

const fmtNum = (n) => Number(n || 0).toLocaleString("vi-VN");
const pad = (n) => String(n).padStart(2, "0");
const fmtDate = (ts) => {
  if (!ts) return "—";
  const d = new Date(ts);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
};
const fmtTime = (ts) => {
  if (!ts) return "—";
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())} ${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
};

function showAlert(msg) {
  const box = $("alert");
  box.textContent = msg;
  box.hidden = !msg;
}

// Gọi API quản trị; tự đưa về trang đăng nhập khi hết phiên
async function api(path, body) {
  const opts = body === undefined
    ? {}
    : { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "stick" }, body: JSON.stringify(body) };
  const res = await fetch(path, opts);
  if (res.status === 401) {
    location.href = "/login.html?next=/admin.html";
    throw new Error("Hết phiên đăng nhập");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Lỗi ${res.status}`);
  return data;
}

function avatar(user, cls) {
  const box = h("div", { class: cls });
  const initial = (user.name || "?").trim().charAt(0).toUpperCase();
  if (/^https:\/\//.test(user.avatar || "")) {
    const img = h("img", { src: user.avatar, alt: "", referrerpolicy: "no-referrer" });
    img.addEventListener("error", () => { img.remove(); box.textContent = initial; });
    box.append(img);
  } else {
    box.textContent = initial;
  }
  return box;
}

/* ---------- Tổng quan ---------- */
function renderOverview(d) {
  const used = d.today.aiCalls;
  const stats = [
    { label: "Tổng người dùng", value: fmtNum(d.users.total), note: `${fmtNum(d.users.newLast7)} mới trong 7 ngày` },
    { label: "Câu hỏi hôm nay", value: fmtNum(d.today.questions), note: `${fmtNum(d.today.logins)} lượt đăng nhập` },
    { label: "Tổng câu hỏi", value: fmtNum(d.totalQuestions), note: "tính trên các tài khoản" },
    { label: "Lượt gọi AI hôm nay", value: `${fmtNum(used)} / ${fmtNum(d.system.dailyLimit)}`, note: "trần mỗi ngày của hệ thống" },
    { label: "Bị chặn do giới hạn", value: fmtNum(d.today.limited), note: "hôm nay" },
    { label: "Lỗi AI hôm nay", value: fmtNum(d.today.errors), note: "xem nhật ký máy chủ để biết chi tiết", warn: d.today.errors > 0 },
    { label: "Tài khoản bị khóa", value: fmtNum(d.users.blocked), note: "" }
  ];
  $("stats").replaceChildren(
    ...stats.map((s) =>
      h("div", { class: "stat" + (s.warn ? " stat--warn" : "") },
        h("div", { class: "stat__label", text: s.label }),
        h("div", { class: "stat__value", text: s.value }),
        s.note ? h("div", { class: "stat__note", text: s.note }) : null)
    )
  );

  // Biểu đồ cột: chiều cao theo tỉ lệ với ngày nhiều câu hỏi nhất
  const max = Math.max(1, ...d.series.map((x) => x.questions));
  const cols = d.series.map((x, i) =>
    h("div", { class: "chart__col", title: `${x.day}: ${x.questions} câu hỏi, ${x.signups} đăng ký mới` },
      h("span", { class: "chart__num", text: x.questions ? String(x.questions) : "" }),
      h("div", { class: "chart__bar" + (i === d.series.length - 1 ? " chart__bar--today" : ""), style: `height:${Math.round((x.questions / max) * 100)}%` }))
  );
  const labels = h("div", { class: "chart-labels" },
    d.series.map((x) => h("span", { text: x.day.slice(8, 10) + "/" + x.day.slice(5, 7) })));
  $("chart").replaceChildren(...cols);
  $("chart").parentElement.querySelector(".chart-labels")?.remove();
  $("chart").after(labels);

  const s = d.system;
  const pill = (ok, yes, no) => h("span", { class: "pill" + (ok ? "" : " pill--off"), text: ok ? yes : no });
  const rows = [
    ["Chế độ AI", h("span", { class: "pill" + (s.ai === "Giả lập" ? " pill--off" : ""), text: s.ai + (s.model ? ` · ${s.model}` : "") })],
    ["Môi trường", s.env],
    ["Giới hạn mỗi người", `${s.ratePerMin} câu mỗi phút`],
    ["Trần mỗi ngày", `${fmtNum(s.dailyLimit)} lượt gọi AI`],
    ["Tài liệu", `${fmtNum(s.docFiles)} file, ${fmtNum(s.docChunks)} đoạn`],
    ["Đăng nhập Google", pill(s.providers.google, "Đã cấu hình", "Chưa cấu hình")],
    ["Đăng nhập GitHub", pill(s.providers.github, "Đã cấu hình", "Chưa cấu hình")],
    ["Lưu dữ liệu", h("span", {}, "File ", h("code", { text: "data/db.json" }), " trên máy chủ (gói miễn phí có thể bị xóa khi khởi động lại)")]
  ];
  $("system").replaceChildren(...rows.flatMap(([k, v]) => [h("dt", { text: k }), h("dd", {}, v)]));
}

/* ---------- Người dùng ---------- */
let allUsers = [];
let meId = null;

function renderUsers() {
  const q = $("user-search").value.trim().toLowerCase();
  const list = allUsers.filter((u) =>
    !q || [u.name, u.email, u.login, u.provider].some((x) => (x || "").toLowerCase().includes(q))
  );
  $("user-count").textContent = `(${list.length}/${allUsers.length})`;

  const body = $("user-table").tBodies[0];
  if (!list.length) {
    body.replaceChildren(h("tr", { class: "empty-row" }, h("td", { colspan: "7", text: "Không có người dùng nào." })));
    return;
  }

  body.replaceChildren(
    ...list.map((u) => {
      const account = u.provider === "github" ? `GitHub · @${u.login}` : `Google · ${u.email || "chưa có email"}`;
      const statusPills = [
        u.isAdmin ? h("span", { class: "pill pill--admin", text: "Quản trị" }) : null,
        u.blocked ? h("span", { class: "pill pill--bad", text: "Đã khóa" }) : h("span", { class: "pill", text: "Hoạt động" })
      ];
      const canBlock = !u.isAdmin && u.id !== meId;
      const btn = canBlock
        ? h("button", {
            class: "btn-admin" + (u.blocked ? "" : " btn-admin--danger"),
            type: "button",
            text: u.blocked ? "Mở khóa" : "Khóa",
            onclick: (e) => toggleBlock(u, e.currentTarget)
          })
        : null;
      return h("tr", {},
        h("td", {}, h("div", { class: "who" }, avatar(u, "who__avatar"), h("b", { text: u.name || "(không tên)" }))),
        h("td", { text: account }),
        h("td", { class: "nowrap", text: fmtDate(u.createdAt) }),
        h("td", { class: "nowrap", text: fmtTime(u.lastActive) }),
        h("td", { class: "num", text: fmtNum(u.questions) }),
        h("td", {}, h("div", { class: "pills" }, statusPills)),
        h("td", { class: "act" }, btn)
      );
    })
  );
}

async function toggleBlock(u, button) {
  const next = !u.blocked;
  if (next && !confirm(`Khóa tài khoản "${u.name}"? Người này sẽ không hỏi được Stick nữa.`)) return;
  button.disabled = true;
  try {
    await api("/api/admin/users/block", { id: u.id, blocked: next });
    u.blocked = next;
    showAlert("");
    renderUsers();
  } catch (e) {
    showAlert(e.message);
    button.disabled = false;
  }
}

/* ---------- Tài liệu ---------- */
function renderDocs(docs) {
  const body = $("doc-table").tBodies[0];
  if (!docs.length) {
    body.replaceChildren(h("tr", { class: "empty-row" }, h("td", { colspan: "3", text: "Chưa nạp tài liệu nào (hoặc rag.js chưa có hàm docStats)." })));
    return;
  }
  body.replaceChildren(
    ...docs.map((d) => h("tr", {}, h("td", { text: d.file }), h("td", { class: "num", text: fmtNum(d.chunks) }), h("td", { class: "num", text: fmtNum(d.chars) })))
  );
}

async function runSearch(e) {
  e.preventDefault();
  const q = $("search-q").value.trim();
  if (!q) return;
  const out = $("search-results");
  out.replaceChildren(h("p", { class: "hint", text: "Đang tìm..." }));
  try {
    const { hits } = await api("/api/admin/search", { q });
    showAlert("");
    out.replaceChildren(
      ...(hits.length
        ? hits.map((x) =>
            h("div", { class: "hit" },
              h("div", { class: "hit__head" },
                h("span", { class: "pill", text: `điểm ${x.score}` }),
                h("span", { text: x.heading }),
                h("span", { class: "hit__file", text: x.file })),
              h("p", { text: x.snippet + (x.snippet.length >= 280 ? "..." : "") })))
        : [h("p", { class: "hint", text: "Không tìm thấy đoạn nào khớp." })])
    );
  } catch (err) {
    out.replaceChildren();
    showAlert(err.message);
  }
}

/* ---------- Chuyển tab và tải dữ liệu ---------- */
const TITLES = { overview: "Tổng quan", users: "Người dùng", docs: "Tài liệu" };
let currentTab = "overview";

async function load(tab = currentTab) {
  showAlert("");
  try {
    if (tab === "overview") renderOverview(await api("/api/admin/overview"));
    if (tab === "users") { allUsers = (await api("/api/admin/users")).users; renderUsers(); }
    if (tab === "docs") renderDocs((await api("/api/admin/docs")).docs);
  } catch (e) {
    showAlert(e.message);
  }
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll(".menu__item").forEach((b) => b.classList.toggle("is-active", b.dataset.tab === tab));
  document.querySelectorAll(".tab").forEach((s) => (s.hidden = s.id !== "tab-" + tab));
  $("page-title").textContent = TITLES[tab];
  closeSidebar();
  load(tab);
}

function openSidebar() { $("sidebar").classList.add("open"); $("scrim").hidden = false; }
function closeSidebar() { $("sidebar").classList.remove("open"); $("scrim").hidden = true; }

document.querySelectorAll(".menu__item").forEach((b) => b.addEventListener("click", () => switchTab(b.dataset.tab)));
$("refresh").addEventListener("click", () => load());
$("user-search").addEventListener("input", renderUsers);
$("search-form").addEventListener("submit", runSearch);
$("menu-btn").addEventListener("click", openSidebar);
$("scrim").addEventListener("click", closeSidebar);
$("logout").addEventListener("click", async () => {
  try { await fetch("/auth/logout", { method: "POST", headers: { "X-Requested-With": "stick" } }); } catch { /* bỏ qua */ }
  location.href = "/login.html";
});

/* ---------- Khởi động ---------- */
(async () => {
  try {
    const me = (await (await fetch("/api/me")).json()).user;
    if (!me) { location.href = "/login.html?next=/admin.html"; return; }
    if (!me.isAdmin) { location.href = "/chat.html"; return; }
    meId = me.id;

    const box = $("user");
    box.replaceChildren(
      avatar(me, "user__avatar"),
      h("div", { class: "user__info" },
        h("b", { text: me.name }),
        h("small", { text: me.provider === "github" ? `GitHub · @${me.login}` : `Google · ${me.email}` }))
    );
    box.hidden = false;
  } catch {
    showAlert("Không kết nối được máy chủ.");
    return;
  }
  load("overview");
})();