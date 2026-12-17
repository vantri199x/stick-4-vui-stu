import express from "express";
import * as store from "./store.js";
import * as rag from "./rag.js";
import { requireAdmin, csrfGuard, isAdmin, configured } from "./auth.js";

// info: các thông số của máy chủ do server.js truyền vào (chế độ AI, giới hạn...)
export function createAdminRouter(info) {
  const r = express.Router();
  r.use("/api/admin", requireAdmin);

  const docStats = () => (typeof rag.docStats === "function" ? rag.docStats() : []);

  const lastDays = (n) => {
    const out = [];
    for (let i = n - 1; i >= 0; i--) out.push(store.dayKey(Date.now() - i * 86400000));
    return out;
  };

  r.get("/api/admin/overview", (req, res) => {
    const users = store.listUsers();
    const stats = store.getStats();
    const today = stats[store.dayKey()] || {};
    const weekAgo = Date.now() - 7 * 86400000;
    const docs = docStats();

    res.json({
      users: {
        total: users.length,
        blocked: users.filter((u) => u.blocked).length,
        newLast7: users.filter((u) => u.createdAt >= weekAgo).length
      },
      totalQuestions: users.reduce((s, u) => s + (u.questions || 0), 0),
      today: {
        questions: today.questions || 0,
        errors: today.errors || 0,
        limited: today.limited || 0,
        aiCalls: today.aiCalls || 0,
        logins: today.logins || 0
      },
      series: lastDays(14).map((day) => ({
        day,
        questions: stats[day]?.questions || 0,
        signups: stats[day]?.signups || 0
      })),
      system: {
        ai: info.mock ? "Giả lập" : "Gemini",
        model: info.mock ? "" : info.model,
        env: info.isProd ? "production" : "development",
        ratePerMin: info.ratePerMin,
        dailyLimit: info.dailyLimit,
        docFiles: docs.length,
        docChunks: docs.reduce((s, d) => s + d.chunks, 0),
        providers: { google: configured("google"), github: configured("github") }
      }
    });
  });

  r.get("/api/admin/users", (req, res) => {
    res.json({
      users: store.listUsers().map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        login: u.login,
        provider: u.provider,
        avatar: u.avatar,
        createdAt: u.createdAt,
        lastLogin: u.lastLogin,
        lastActive: u.lastActive,
        questions: u.questions || 0,
        blocked: !!u.blocked,
        isAdmin: isAdmin(u)
      }))
    });
  });

  r.post("/api/admin/users/block", csrfGuard, (req, res) => {
    const { id, blocked } = req.body ?? {};
    if (typeof id !== "string" || typeof blocked !== "boolean") {
      return res.status(400).json({ error: "Dữ liệu không hợp lệ." });
    }
    const target = store.getUser(id);
    if (!target) return res.status(404).json({ error: "Không tìm thấy người dùng." });
    if (target.id === req.user.id) return res.status(400).json({ error: "Bạn không thể tự khóa tài khoản của mình." });
    if (isAdmin(target)) return res.status(400).json({ error: "Không thể khóa tài khoản quản trị." });
    store.setBlocked(id, blocked);
    res.json({ ok: true, blocked });
  });

  r.get("/api/admin/docs", (req, res) => {
    res.json({ docs: docStats() });
  });

  // Thử tìm kiếm trong tài liệu: xem điểm số từng đoạn, rất hữu ích khi chỉnh RAG_MIN_SCORE
  r.post("/api/admin/search", csrfGuard, (req, res) => {
    const q = typeof req.body?.q === "string" ? req.body.q.trim().slice(0, 200) : "";
    if (!q) return res.status(400).json({ error: "Hãy nhập câu hỏi cần thử." });
    const hits = rag.search(q, 6, 0).map((h) => ({
      file: h.file,
      heading: h.heading,
      score: Math.round(h.score * 100) / 100,
      snippet: h.text.replace(/\s+/g, " ").slice(0, 280)
    }));
    res.json({ hits });
  });

  return r;
}