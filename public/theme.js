(() => {
  const KEY = "stick.theme";

  function readTheme() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "dark" || saved === "light") return saved;
    } catch { /* ignore storage restrictions */ }
    return "light";
  }

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEY, theme);
    } catch { /* ignore */ }
    syncButtons(theme);
  }

  function syncButtons(theme) {
    const isDark = theme === "dark";
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.title = isDark ? "Chuyển sang chế độ Sáng (Overworld)" : "Chuyển sang chế độ Tối (Obsidian)";
      const sun = btn.querySelector("[data-theme-icon='sun']");
      const moon = btn.querySelector("[data-theme-icon='moon']");
      const label = btn.querySelector("[data-theme-label]");
      if (sun) sun.hidden = !isDark;
      if (moon) moon.hidden = isDark;
      if (label) label.textContent = isDark ? "Sáng" : "Tối";
    });
  }

  const initial = readTheme();
  document.documentElement.dataset.theme = initial;

  document.addEventListener("DOMContentLoaded", () => {
    syncButtons(document.documentElement.dataset.theme || initial);
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(next);
      });
    });
  });
})();
