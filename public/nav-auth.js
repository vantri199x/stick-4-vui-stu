// Hiện "Đăng nhập" hoặc thông tin tài khoản ở thanh điều hướng của trang chủ
(async () => {
  const slot = document.getElementById("nav-auth");
  if (!slot) return;

  let user = null;
  try {
    user = (await (await fetch("/api/me")).json()).user;
  } catch {
    /* mất kết nối: coi như chưa đăng nhập */
  }

  slot.replaceChildren();

  if (!user) {
    const a = document.createElement("a");
    a.href = "/login.html";
    a.className = "btn btn--sm";
    a.textContent = "Đăng nhập";
    slot.appendChild(a);
    return;
  }

  // Ảnh đại diện (nếu tải lỗi thì hiện chữ cái đầu của tên)
  const av = document.createElement("span");
  av.className = "nav__avatar";
  const initial = (user.name || "?").trim().charAt(0).toUpperCase();
  if (/^https:\/\//.test(user.avatar || "")) {
    const img = document.createElement("img");
    img.src = user.avatar;
    img.alt = "";
    img.referrerPolicy = "no-referrer";
    img.addEventListener("error", () => { img.remove(); av.textContent = initial; });
    av.appendChild(img);
  } else {
    av.textContent = initial;
  }

  const name = document.createElement("span");
  name.className = "nav__name";
  name.textContent = user.name;

  slot.append(av, name);

  if (user.isAdmin) {
    const admin = document.createElement("a");
    admin.href = "/admin.html";
    admin.textContent = "Quản trị";
    slot.appendChild(admin);
  }

  const out = document.createElement("button");
  out.type = "button";
  out.className = "nav__out";
  out.textContent = "Đăng xuất";
  out.addEventListener("click", async () => {
    try {
      await fetch("/auth/logout", { method: "POST", headers: { "X-Requested-With": "stick" } });
    } catch {
      /* bỏ qua */
    }
    location.reload();
  });
  slot.appendChild(out);
})();