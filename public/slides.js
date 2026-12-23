(() => {
  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;
  const currentEl = document.getElementById("slide-current");
  const totalEl = document.getElementById("slide-total");
  const progressFill = document.getElementById("progress-fill");
  const prevBtn = document.getElementById("btn-prev");
  const nextBtn = document.getElementById("btn-next");
  const dotsWrap = document.getElementById("deck-dots");
  const overviewBtn = document.getElementById("btn-overview");
  const fullscreenBtn = document.getElementById("btn-fullscreen");

  let index = 0;

  if (totalEl) totalEl.textContent = String(total).padStart(2, "0");

  // Khởi tạo 10 nút chuyển nhanh theo số slide
  const dots = slides.map((_, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "deck-dot";
    btn.textContent = String(i + 1).padStart(2, "0");
    btn.setAttribute("aria-label", `Chuyển tới Slide ${i + 1}`);
    btn.addEventListener("click", () => {
      if (document.body.classList.contains("is-overview")) {
        toggleOverview(false);
      }
      goTo(i);
    });
    dotsWrap?.appendChild(btn);
    return btn;
  });

  function readHashIndex() {
    const m = location.hash.match(/^#slide-(\d+)$/);
    if (!m) return 0;
    const n = Number(m[1]) - 1;
    return n >= 0 && n < total ? n : 0;
  }

  function goTo(nextIndex, updateHash = true) {
    index = Math.max(0, Math.min(total - 1, nextIndex));

    slides.forEach((s, i) => {
      const active = i === index;
      s.classList.toggle("is-active", active);
      s.setAttribute("aria-hidden", String(!active));
      if (active) s.scrollTop = 0;
    });

    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === index);
      d.setAttribute("aria-current", i === index ? "step" : "false");
    });

    if (currentEl) currentEl.textContent = String(index + 1).padStart(2, "0");
    if (progressFill) {
      progressFill.style.width = `${((index + 1) / total) * 100}%`;
    }

    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === total - 1;

    if (updateHash) {
      history.replaceState(null, "", `#slide-${index + 1}`);
    }
  }

  function toggleOverview(force) {
    const next = typeof force === "boolean" ? force : !document.body.classList.contains("is-overview");
    document.body.classList.toggle("is-overview", next);
    if (overviewBtn) {
      overviewBtn.setAttribute("aria-pressed", String(next));
      const lbl = overviewBtn.querySelector("span");
      if (lbl) lbl.textContent = next ? "Chế độ chiếu" : "Xem tất cả";
    }
  }

  // Bấm vào một slide khi đang ở chế độ lưới sẽ phóng to đúng slide đó
  slides.forEach((s, i) => {
    s.addEventListener("click", (e) => {
      if (!document.body.classList.contains("is-overview")) return;
      if (e.target.closest("a, button")) return;
      toggleOverview(false);
      goTo(i);
    });
  });

  prevBtn?.addEventListener("click", () => goTo(index - 1));
  nextBtn?.addEventListener("click", () => goTo(index + 1));
  overviewBtn?.addEventListener("click", () => toggleOverview());

  fullscreenBtn?.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Điều hướng bàn phím: ← →, PageUp/PageDown, Home/End, O (Overview), F (Fullscreen)
  document.addEventListener("keydown", (e) => {
    if (e.target.matches("input, textarea, select")) return;

    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      if (document.body.classList.contains("is-overview")) return;
      e.preventDefault();
      goTo(index + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      if (document.body.classList.contains("is-overview")) return;
      e.preventDefault();
      goTo(index - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1);
    } else if (e.key === "o" || e.key === "O") {
      e.preventDefault();
      toggleOverview();
    } else if (e.key === "Escape" && document.body.classList.contains("is-overview")) {
      toggleOverview(false);
    }
  });

  // Tương tác thử câu hỏi trắc nghiệm mẫu ở Slide 6
  document.querySelectorAll("[data-quiz-opt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = btn.closest(".demo-quiz");
      if (!box) return;
      const explain = box.querySelector(".demo-quiz__explain");
      box.querySelectorAll("[data-quiz-opt]").forEach((b) => {
        b.classList.remove("is-correct", "is-wrong");
        if (b.dataset.quizOpt === "correct") b.classList.add("is-correct");
      });
      if (btn.dataset.quizOpt !== "correct") {
        btn.classList.add("is-wrong");
      }
      if (explain) explain.hidden = false;
    });
  });

  window.addEventListener("hashchange", () => goTo(readHashIndex(), false));
  goTo(readHashIndex(), false);
})();
