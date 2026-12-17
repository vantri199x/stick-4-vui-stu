import "dotenv/config";
import crypto from "node:crypto";
import express from "express";
import * as store from "./store.js";

const PORT = process.env.PORT || 3000;
export const BASE_URL = (process.env.BASE_URL || `http://localhost:${PORT}`).replace(/\/+$/, "");

// Chỉ cho phép chuyển hướng về các trang này sau khi đăng nhập (tránh "open redirect")
const NEXT_OK = new Set(["/chat.html", "/admin.html", "/"]);

const list = (s) => (s || "").split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
const ADMIN_EMAILS = list(process.env.ADMIN_EMAILS); // email Google (đã được Google xác minh)
const ADMIN_GITHUB = list(process.env.ADMIN_GITHUB); // tên đăng nhập GitHub

/* ---------- Cấu hình hai nhà cung cấp ---------- */
async function getJson(url, token) {
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", "User-Agent": "stick-app" },
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) throw new Error(`${new URL(url).host} trả về ${res.status}`);
  return res.json();
}

const PROVIDERS = {
  google: {
    id: process.env.GOOGLE_CLIENT_ID,
    secret: process.env.GOOGLE_CLIENT_SECRET,
    authUrl: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenUrl: "https://oauth2.googleapis.com/token",
    params: { scope: "openid email profile", prompt: "select_account" },
    async profile(token) {
      const r = await getJson("https://openidconnect.googleapis.com/v1/userinfo", token);
      if (!r.sub) throw new Error("Google không trả về mã người dùng");
      return {
        id: `google:${r.sub}`,
        provider: "google",
        name: r.name || r.email || "Người dùng Google",
        email: r.email_verified ? r.email : "", // chỉ tin email đã được Google xác minh
        avatar: r.picture || "",
        login: ""
      };
    }
  },
  github: {
    id: process.env.GITHUB_CLIENT_ID,
    secret: process.env.GITHUB_CLIENT_SECRET,
    authUrl: "https://github.com/login/oauth/authorize",
    tokenUrl: "https://github.com/login/oauth/access_token",
    params: {}, // không xin thêm quyền: chỉ cần hồ sơ công khai
    async profile(token) {
      const r = await getJson("https://api.github.com/user", token);
      if (!r.id || !r.login) throw new Error("GitHub không trả về mã người dùng");
      return {
        id: `github:${r.id}`,
        provider: "github",
        name: r.name || r.login,
        email: "",
        avatar: r.avatar_url || "",
        login: r.login
      };
    }
  }
};

const has = (name) => Object.hasOwn(PROVIDERS, name);
export const configured = (name) => has(name) && !!PROVIDERS[name].id && !!PROVIDERS[name].secret;

async function exchangeCode(name, code) {
  const p = PROVIDERS[name];
  const res = await fetch(p.tokenUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: new URLSearchParams({
      client_id: p.id,
      client_secret: p.secret,
      code,
      redirect_uri: `${BASE_URL}/auth/${name}/callback`,
      grant_type: "authorization_code"
    }),
    signal: AbortSignal.timeout(10000)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) throw new Error(`đổi mã thất bại: ${data.error || res.status}`);
  return data.access_token;
}

function safeEqual(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

/* ---------- Quyền quản trị ---------- */
export function isAdmin(u) {
  if (!u) return false;
  if (u.provider === "google") return !!u.email && ADMIN_EMAILS.includes(u.email.toLowerCase());
  if (u.provider === "github") return !!u.login && ADMIN_GITHUB.includes(u.login.toLowerCase());
  return false;
}

/* ---------- Middleware ---------- */

// Đọc người dùng từ cookie phiên (đã ký) và gắn vào req.user
export function attachUser(req, res, next) {
  req.user = null;
  const snap = req.session?.u;
  if (snap && typeof snap.id === "string") {
    const rec = store.ensureUser(snap);
    req.user = { ...rec, isAdmin: isAdmin(rec) };
  }
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Bạn cần đăng nhập để tiếp tục." });
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Bạn cần đăng nhập." });
  if (!req.user.isAdmin) return res.status(403).json({ error: "Bạn không có quyền quản trị." });
  next();
}

// Với trang HTML: chưa đăng nhập thì đưa về trang đăng nhập
export const pageGuard = (adminOnly = false) => (req, res, next) => {
  if (!req.user) return res.redirect("/login.html?next=" + encodeURIComponent(req.path));
  if (adminOnly && !req.user.isAdmin) return res.redirect("/chat.html");
  next();
};

// Chống CSRF: yêu cầu ghi dữ liệu phải có tiêu đề riêng mà form của trang web khác không thể tự thêm
export function csrfGuard(req, res, next) {
  if (req.get("x-requested-with") !== "stick") return res.status(403).json({ error: "Yêu cầu không hợp lệ." });
  next();
}

export const publicUser = (u) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  avatar: u.avatar,
  provider: u.provider,
  login: u.login,
  isAdmin: !!u.isAdmin,
  blocked: !!u.blocked
});

/* ---------- Các đường dẫn đăng nhập ---------- */
export const router = express.Router();

router.get("/auth/:provider", (req, res) => {
  const name = req.params.provider;
  if (!has(name)) return res.redirect("/login.html?error=khong-ho-tro");
  if (!configured(name)) return res.redirect("/login.html?error=chua-cau-hinh");

  const state = crypto.randomBytes(24).toString("hex");
  const next = NEXT_OK.has(req.query.next) ? req.query.next : "/chat.html";
  req.session.oauth = { state, provider: name, next };

  const p = PROVIDERS[name];
  const url = new URL(p.authUrl);
  url.search = new URLSearchParams({
    client_id: p.id,
    redirect_uri: `${BASE_URL}/auth/${name}/callback`,
    response_type: "code",
    state,
    ...p.params
  }).toString();
  res.redirect(url.toString());
});

router.get("/auth/:provider/callback", async (req, res) => {
  const name = req.params.provider;
  if (!has(name)) return res.redirect("/login.html?error=khong-ho-tro");

  const saved = req.session?.oauth;
  if (req.session) delete req.session.oauth; // mỗi mã "state" chỉ dùng một lần

  if (req.query.error) return res.redirect("/login.html?error=huy");
  const state = String(req.query.state || "");
  if (!saved || saved.provider !== name || !state || !safeEqual(saved.state, state)) {
    return res.redirect("/login.html?error=trang-thai");
  }

  try {
    const token = await exchangeCode(name, String(req.query.code || ""));
    const profile = await PROVIDERS[name].profile(token);
    store.loginUser(profile);
    req.session = { u: profile }; // tạo phiên mới hoàn toàn sau khi đăng nhập
    res.redirect(saved.next);
  } catch (e) {
    console.error("Đăng nhập thất bại:", name, e.message);
    res.redirect("/login.html?error=loi");
  }
});

router.post("/auth/logout", csrfGuard, (req, res) => {
  req.session = null;
  res.json({ ok: true });
});

router.get("/api/me", (req, res) => {
  res.set("Cache-Control", "no-store");
  res.json({
    user: req.user ? publicUser(req.user) : null,
    providers: { google: configured("google"), github: configured("github") }
  });
});