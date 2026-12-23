(() => {
  const toastWrap = document.getElementById("toast-wrap");

  function showToast(title, msg) {
    if (!toastWrap) return;
    const item = document.createElement("div");
    item.className = "mc-toast";

    const body = document.createElement("div");
    const t = document.createElement("strong");
    t.className = "mc-toast__title";
    t.textContent = title;
    const m = document.createElement("span");
    m.className = "mc-toast__msg";
    m.textContent = msg;

    body.append(t, m);
    item.appendChild(body);
    toastWrap.appendChild(item);

    setTimeout(() => {
      item.remove();
    }, 2600);
  }

  // 1a. Khi bấm "Hỏi ngay trong Phòng đọc", lưu tạm câu hỏi vào sessionStorage để giữ nguyên cả khi người dùng mới phải qua bước Đăng nhập OAuth
  document.querySelectorAll("[data-ask-prompt]").forEach((link) => {
    link.addEventListener("click", () => {
      const q = link.getAttribute("data-ask-prompt") || "";
      if (!q) return;
      try {
        sessionStorage.setItem("stick.prefill", q);
      } catch { /* ignore */ }
    });
  });

  // 1b. Nút "Chép câu mẫu" trong thư viện câu hỏi gợi ý
  document.querySelectorAll("[data-copy-prompt]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.getAttribute("data-copy-prompt") || "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "✓ Đã chép";
        showToast("Đã sao chép câu hỏi mẫu", "Bạn có thể dán ngay vào ô trò chuyện của Stick.");
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch {
        showToast("Không thể chép tự động", "Hãy bôi đen câu hỏi để sao chép thủ công.");
      }
    });
  });

  // 2. Hộp câu hỏi trắc nghiệm dùng thử ngay trên trang hướng dẫn
  document.querySelectorAll("[data-guide-quiz]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const box = btn.closest(".guide-quiz");
      if (!box) return;
      const explain = box.querySelector(".guide-quiz__explain");
      box.querySelectorAll("[data-guide-quiz]").forEach((b) => {
        b.classList.remove("is-correct", "is-wrong");
        if (b.dataset.guideQuiz === "correct") b.classList.add("is-correct");
      });
      if (btn.dataset.guideQuiz !== "correct") {
        btn.classList.add("is-wrong");
      }
      if (explain) explain.hidden = false;
    });
  });

  // 3. Đánh dấu mục lục bên trái (ScrollSpy) khi cuộn trang
  const tocLinks = Array.from(document.querySelectorAll(".guide-toc__link"));
  const sections = tocLinks
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  if (sections.length && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = "#" + entry.target.id;
          tocLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === id);
          });
        });
      },
      { rootMargin: "-20% 0px -68% 0px", threshold: 0 }
    );
    sections.forEach((sec) => observer.observe(sec));
  }
})();
