const params = new URLSearchParams(location.search);
const OK_NEXT = ["/chat.html", "/admin.html", "/"];
const next = OK_NEXT.includes(params.get("next")) ? params.get("next") : "/chat.html";

const MESSAGES = {
  "chua-cau-hinh": "Cách đăng nhập này chưa được cấu hình trên máy chủ. Hãy thử cách còn lại hoặc liên hệ quản trị viên.",
  "huy": "Bạn đã hủy đăng nhập. Hãy thử lại khi sẵn sàng nhé.",
  "trang-thai": "Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Hãy thử lại, và kiểm tra trình duyệt có đang chặn cookie không.",
  "loi": "Không đăng nhập được. Vui lòng thử lại sau ít phút.",
  "khong-ho-tro": "Cách đăng nhập này không được hỗ trợ."
};

const notice = document.getElementById("notice");
const err = params.get("error");
if (err) {
  notice.textContent = MESSAGES[err] || "Có lỗi xảy ra, vui lòng thử lại.";
  notice.hidden = false;
}

// Gắn trang cần quay lại vào hai nút đăng nhập
for (const name of ["google", "github"]) {
  document.getElementById("btn-" + name).href = `/auth/${name}?next=${encodeURIComponent(next)}`;
}

// Nếu đã đăng nhập thì chuyển thẳng đi; nếu máy chủ chưa cấu hình nhà cung cấp nào thì làm mờ nút tương ứng
(async () => {
  try {
    const res = await fetch("/api/me");
    const data = await res.json();
    if (data.user) {
      location.replace(next);
      return;
    }
    for (const name of ["google", "github"]) {
      if (!data.providers?.[name]) {
        const btn = document.getElementById("btn-" + name);
        btn.setAttribute("aria-disabled", "true");
        btn.removeAttribute("href");
        btn.title = "Chưa được cấu hình trên máy chủ";
      }
    }
  } catch {
    /* mất kết nối: giữ nguyên hai nút */
  }
})();