<div align="center">

# 🤖 Stick – Trợ lý AI hỏi đáp môn C và DSA

**Hỏi đâu đáp đó về Lập trình C và Cấu trúc dữ liệu & giải thuật, dựa trên chính giáo trình của môn học.**

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-4285F4?logo=googlegemini&logoColor=white)
![Auth](https://img.shields.io/badge/Login-Google%20%7C%20GitHub-1F6FEB?logo=oauth&logoColor=white)
![Render](https://img.shields.io/badge/Deploy-Render-46E3B7?logo=render&logoColor=white)
![Status](https://img.shields.io/badge/Status-Demo%20v0.2-F4C430)

<img src="assets/home.png" alt="Trang chủ của Stick, có chú thích các thành phần" width="900">

<sub>Trang chủ của Stick. Các số trên ảnh được giải thích ở phần chú thích bên dưới ảnh.</sub>

🌐 **Bản chạy thử:** [https://stick-4-vui-stu.onrender.com](https://stick-4-vui-stu.vercel.app/)

</div>

---

Stick là trợ lý AI dành cho sinh viên, trả lời các câu hỏi về **Lập trình C** và **Cấu trúc dữ liệu & giải thuật (DSA)** dựa trên tài liệu môn học được nạp vào thư mục `docs/`. Dự án dùng kỹ thuật **RAG** (tìm đoạn tài liệu liên quan rồi nhờ AI viết câu trả lời) với backend Node.js và AI Gemini.

Từ **phiên bản 0.2**, người dùng cần **đăng nhập bằng Google hoặc GitHub** để hỏi Stick, và có thêm **trang quản trị** cho người vận hành (thống kê, quản lý người dùng, thử tìm kiếm tài liệu).

> ⚠️ Đây là bản demo ở mức cơ bản (small-base). Câu trả lời của AI có thể sai, sinh viên cần đối chiếu với giáo trình.
>
> ⏳ Gói miễn phí của Render tạm dừng khi không có người dùng, nên lần mở đầu có thể phải chờ khoảng 1 phút.

## 🆕 Có gì mới ở phiên bản 0.2

| | Thay đổi | Chi tiết |
| --- | --- | --- |
| 🔐 | **Đăng nhập Google / GitHub** | OAuth 2.0, tự tạo tài khoản ở lần đăng nhập đầu, phiên lưu bằng cookie đã ký (7 ngày) |
| 🛂 | **Trang chat cần đăng nhập** | `/chat.html` và `POST /api/chat` chặn người chưa đăng nhập; tài khoản bị khóa không hỏi được |
| 🧑‍💼 | **Trang quản trị** (`/admin.html`) | Tổng quan, danh sách người dùng (khóa/mở khóa), tài liệu đã nạp, thử tìm kiếm RAG |
| 🗃️ | **Kho dữ liệu `data/db.json`** | Lưu người dùng và thống kê theo ngày (`src/store.js`), không cần cài cơ sở dữ liệu |
| 🚦 | **Giới hạn theo tài khoản** | `RATE_PER_MIN` tính theo từng tài khoản thay cho địa chỉ IP; trần `DAILY_LIMIT` được lưu trong kho dữ liệu |
| 🗂️ | **Lịch sử chat riêng từng tài khoản** | Khóa `localStorage` gắn theo mã tài khoản, dùng chung máy cũng không lộ lịch sử của nhau |
| 🛡️ | **Bảo mật thêm** | Chống CSRF bằng tiêu đề `X-Requested-With`, kiểm tra `state` OAuth dùng một lần, chặn chuyển hướng lạ, cookie `httpOnly` + `sameSite` |
| 🧰 | **Script tiện ích** | `src/check-gemini.js` (thử gọi model), `src/list-models.js` (liệt kê model) |

## 📸 Giao diện

> 📝 Các ảnh dưới đây chụp từ giao diện trước khi có đăng nhập, nên chưa thấy khung tài khoản ở cuối thanh bên.

### 💬 Trang chat: màn hình chào

Thanh bên chứa danh sách hội thoại; giữa màn hình là lời chào và các thẻ câu hỏi gợi ý.

<p align="center"><img src="assets/chat-welcome.png" alt="Trang chat lúc mới vào, có chú thích" width="900"></p>

### 📝 Câu trả lời có cấu trúc

Câu trả lời có tiêu đề đánh số, danh sách, khối code C có nút "Chép", bảng giải thích và số trích dẫn nguồn.

<p align="center"><img src="assets/chat-answer.png" alt="Câu trả lời có tiêu đề, code và bảng, có chú thích" width="900"></p>

### 🎯 Câu trắc nghiệm và nguồn tham khảo

Cuối mỗi câu trả lời giải thích có một câu trắc nghiệm bấm được và danh sách nguồn lấy từ giáo trình.

<p align="center"><img src="assets/chat-quiz-sources.png" alt="Câu trắc nghiệm, lời giải thích và nguồn tham khảo" width="900"></p>

### 🚫 Từ chối câu hỏi ngoài phạm vi

Với câu hỏi không liên quan đến C và DSA, Stick từ chối lịch sự và không kèm nguồn.

<p align="center"><img src="assets/chat-no-answer.png" alt="Stick từ chối câu hỏi ngoài phạm vi" width="900"></p>

## 📑 Mục lục

- [🆕 Có gì mới ở phiên bản 0.2](#-có-gì-mới-ở-phiên-bản-02)
- [📸 Giao diện](#-giao-diện)
- [✨ Tính năng](#-tính-năng)
- [🧰 Công nghệ](#-công-nghệ)
- [📁 Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [🚀 Cài đặt và chạy](#-cài-đặt-và-chạy)
- [🔧 Cấu hình](#-cấu-hình)
- [🔑 Thiết lập đăng nhập](#-thiết-lập-đăng-nhập)
- [🧑‍💼 Trang quản trị](#-trang-quản-trị)
- [📖 Thêm tài liệu cho Stick](#-thêm-tài-liệu-cho-stick)
- [🔌 API](#-api)
- [🧪 Kiểm tra chất lượng tìm kiếm](#-kiểm-tra-chất-lượng-tìm-kiếm)
- [🌐 Triển khai lên Render](#-triển-khai-lên-render)
- [🔐 Bảo mật và quyền riêng tư](#-bảo-mật-và-quyền-riêng-tư)
- [🚧 Giới hạn hiện tại](#-giới-hạn-hiện-tại)
- [📜 Lưu ý về tài liệu và bản quyền](#-lưu-ý-về-tài-liệu-và-bản-quyền)
- [🧭 Hướng phát triển](#-hướng-phát-triển)

## ✨ Tính năng

### 🎨 Giao diện

- 🏠 **Trang chủ** (`index.html`): tông vàng kem phối xanh lá, font Exo 2, họa tiết meander Hy Lạp, hero hai cột kèm khung chat minh họa, thẻ giới thiệu môn học, các bước sử dụng.
- 💬 **Trang chat riêng** (`chat.html`) kiểu ChatGPT/Gemini: thanh bên danh sách hội thoại, vùng tin nhắn ở giữa, ô nhập cố định phía dưới, khung tài khoản (ảnh đại diện, tên, nhà cung cấp, nút "Đăng xuất") ở cuối thanh bên.
- 🔑 **Trang đăng nhập** (`login.html`): hai nút "Tiếp tục với Google" và "Tiếp tục với GitHub", có thông báo lỗi thân thiện; nút của nhà cung cấp chưa cấu hình sẽ bị làm mờ.
- 🧑‍💼 **Trang quản trị** (`admin.html`): dùng chung khung sườn với trang chat, gồm ba tab Tổng quan, Người dùng, Tài liệu.
- 🟡 Nút nổi **"Hỏi Stick"** ở trang chủ dẫn sang trang chat.
- 📱 Hiển thị tốt trên cả máy tính và điện thoại (thanh bên trượt ra bằng nút ☰ trên màn hình nhỏ).

### 🔐 Tài khoản và đăng nhập

- 🔑 Đăng nhập bằng **Google** hoặc **GitHub** (OAuth 2.0), không cần mật khẩu riêng; lần đầu đăng nhập Stick tự tạo tài khoản.
- 👤 Chỉ lưu **tên, ảnh đại diện**, **email** (chỉ với Google và chỉ khi Google đã xác minh) và **tên đăng nhập GitHub**.
- 🍪 Phiên đăng nhập lưu bằng cookie đã ký (`stick_session`), hiệu lực 7 ngày, JavaScript trên trang không đọc được.
- 🚪 Nút **Đăng xuất** ở trang chat, trang quản trị.
- ⛔ Chưa đăng nhập mà mở `/chat.html` hoặc `/admin.html` sẽ được đưa về `login.html`, sau khi đăng nhập quay lại đúng trang đang mở.
- 🔒 Tài khoản bị quản trị viên **khóa** sẽ nhận thông báo và không gửi được câu hỏi.

### 💬 Hội thoại

- 🗂️ **Nhiều cuộc trò chuyện**: tạo mới, chuyển qua lại, xóa từng cuộc, xóa tất cả.
- 💾 **Lưu trong trình duyệt** (`localStorage`), tối đa 30 cuộc, **mỗi tài khoản một kho riêng** (khóa `stick.chats.v1.<mã tài khoản>`). Hội thoại **không lưu trên server**.
- 🧠 **Nhớ ngữ cảnh**: gửi kèm tối đa 12 tin gần nhất, nên có thể hỏi nối tiếp (ví dụ "cho ví dụ code đi").
- 💡 **Thẻ câu hỏi gợi ý** ở màn hình chào.
- ⌨️ `Enter` để gửi, `Shift + Enter` để xuống dòng, ô nhập tự giãn chiều cao.
- ⏳ Hiệu ứng ba chấm khi Stick đang trả lời.
- 🔁 Khi lỗi, câu hỏi được trả lại vào ô nhập để gửi lại.

### 📝 Hiển thị câu trả lời

- 🔤 Tiêu đề có gạch chân vàng, **chữ đậm**, mã `inline`, danh sách, đường kẻ ngang, ô lưu ý nền vàng nhạt.
- 📊 **Bảng** so sánh/giải thích.
- 💻 **Khối code C có nút "Chép"**.
- 🎯 **Câu trắc nghiệm bấm được** ở cuối câu trả lời, báo đúng/sai kèm lời giải thích.
- 🔢 **Trích dẫn** `[1]`, `[2]` hiển thị thành huy hiệu nhỏ.
- 📚 **Nguồn tham khảo** ở cuối: chỉ hiện những nguồn mà câu trả lời thực sự trích dẫn, ghi tên giáo trình và đầu mục.
- 🧼 Toàn bộ nội dung được vẽ bằng `textContent`, nên mã HTML độc hại chỉ hiện thành chữ, không chạy được.

### 📚 RAG: trả lời dựa trên tài liệu

- 📥 Tự đọc mọi file `.md` và `.txt` trong `docs/` (kể cả thư mục con) khi khởi động.
- ✂️ **Cắt đoạn theo đầu mục** (`#`, "Chương 1", "1.2. Tên mục"), không cắt giữa khối code, không nhầm dòng `#include`/`#define` với đầu mục, đánh số "(phần n)" cho các đoạn cùng đầu mục.
- 🔍 **Tìm kiếm BM25**: bỏ dấu tiếng Việt (gõ "con tro" vẫn khớp "con trỏ"), tách từ đơn và cặp từ, bỏ từ phổ biến; đầu mục thật được tính điểm gấp đôi.
- 🎚️ Ngưỡng độ liên quan chỉnh được bằng `RAG_MIN_SCORE`; chỉ giữ tối đa 4 đoạn có điểm không thấp hơn 35% điểm đoạn cao nhất.
- 🔗 Ghép cả câu hỏi trước vào lúc tìm kiếm để câu hỏi nối tiếp vẫn tìm đúng chủ đề.
- 🧪 Trang quản trị có ô **thử tìm kiếm** hiển thị điểm số từng đoạn, giúp chọn `RAG_MIN_SCORE`.

### 🤖 AI (Gemini)

- ⚡ Gọi Gemini qua SDK `@google/genai`; tên model đặt trong `GEMINI_MODEL`.
- 🧭 **Chỉ dẫn hệ thống** phân loại câu hỏi:
  - 📘 Kiến thức C/DSA: trả lời dựa trên tài liệu, có trích dẫn nguồn.
  - 👋 Hỏi về Stick, chào hỏi: trả lời tự nhiên, ngắn gọn.
  - 🚫 Ngoài phạm vi: từ chối lịch sự và mời hỏi về C/DSA.
- 🏗️ Cấu trúc câu trả lời cho câu hỏi giải thích: mở đầu, các mục đánh số (ví dụ đời thường, ví dụ code, lưu ý), một câu trắc nghiệm, dòng "Tóm lại".
- 🙅 Khi giáo trình không có nội dung, Stick nói "tài liệu chưa đề cập" thay vì tự giải thích.
- 🅲 Ví dụ code viết bằng **ngôn ngữ C**.
- 🧪 **Chế độ giả lập** (`AI_MOCK=true`): trả câu trả lời mẫu để thử giao diện mà không tốn hạn mức API.

### 🧑‍💼 Quản trị

- 📊 **Tổng quan**: tổng người dùng, người mới 7 ngày, câu hỏi hôm nay và tổng, lượt gọi AI so với trần ngày, số lần bị chặn do giới hạn, lỗi AI, tài khoản bị khóa, biểu đồ câu hỏi 14 ngày và thông tin hệ thống.
- 👥 **Người dùng**: tìm theo tên/email/tài khoản, xem ngày tham gia, hoạt động gần nhất, số câu hỏi, **khóa/mở khóa** tài khoản.
- 📚 **Tài liệu**: số đoạn và số ký tự của từng file đã nạp, kèm ô thử tìm kiếm.

### 🔒 Bảo mật và ổn định

- 🗝️ API key và khóa OAuth chỉ nằm ở server (file `.env` hoặc biến môi trường), trình duyệt không bao giờ thấy.
- 🚦 **Giới hạn theo từng tài khoản**: `RATE_PER_MIN` câu mỗi phút.
- 📆 **Trần toàn hệ thống mỗi ngày**: `DAILY_LIMIT` lượt gọi AI, tính theo giờ Việt Nam (UTC+7) và lưu trong kho dữ liệu.
- ⏱️ **Thời gian chờ AI** (`AI_TIMEOUT_MS`) và **thử lại một lần** khi model bận (503).
- 🪖 **Tiêu đề bảo mật HTTP** qua `helmet` (CSP, `nosniff`, chống nhúng khung...); CSP chỉ cho phép ảnh đại diện từ Google và GitHub.
- 🛡️ **Chống CSRF**: mọi yêu cầu ghi dữ liệu phải có tiêu đề `X-Requested-With: stick`.
- 🔁 **OAuth an toàn**: tham số `state` ngẫu nhiên dùng một lần, so sánh thời gian hằng định, chỉ chuyển hướng về `/`, `/chat.html`, `/admin.html`, tạo phiên mới sau khi đăng nhập.
- 📂 Chỉ thư mục `public/` được phục vụ ra mạng; `docs/`, `src/`, `data/`, `.env` không truy cập được qua đường link.
- ✅ Kiểm tra dữ liệu đầu vào (rỗng, quá 1000 ký tự, vai trò hợp lệ, cắt độ dài lịch sử); JSON hỏng hoặc quá lớn trả lỗi gọn.
- 🧱 Loại thẻ `<tai_lieu>` khỏi câu hỏi để chống chèn chỉ dẫn giả; chỉ dẫn hệ thống từ chối yêu cầu "bỏ qua quy tắc".
- 🙈 Log không ghi nội dung câu hỏi của sinh viên.

### 🚢 Vận hành

- 💓 Endpoint kiểm tra sức khỏe `GET /api/health`.
- 🧾 Cấu hình hoàn toàn bằng biến môi trường (có `.env.example` làm mẫu).
- 💾 Dữ liệu người dùng và thống kê ghi vào `data/db.json` (ghi gom, ghi tạm rồi đổi tên để không hỏng file, tự ghi nốt khi tắt server), chỉ giữ thống kê 120 ngày gần nhất.
- ☁️ Triển khai trên Render, tự cập nhật khi `git push`.

## 🧰 Công nghệ

| | Thành phần | Công nghệ |
| --- | --- | --- |
| 🎨 | Giao diện | HTML, CSS, JavaScript thuần |
| 🖥️ | Máy chủ | Node.js, Express 5 |
| 🤖 | AI | Gemini API (`@google/genai`) |
| 🔍 | Tìm kiếm tài liệu | BM25 tự cài đặt (`src/rag.js`) |
| 🔐 | Đăng nhập | OAuth 2.0 Google và GitHub tự cài đặt (`src/auth.js`), `cookie-session` |
| 🗃️ | Lưu dữ liệu | File JSON (`src/store.js`) |
| 🛡️ | Bảo mật | `helmet`, `express-rate-limit` |
| ⚙️ | Cấu hình | `dotenv` |
| ☁️ | Triển khai | Render |

## 📁 Cấu trúc thư mục

```
stick-4-vui-stu/
├── assets/                  # Ảnh chụp giao diện dùng trong README (.png và .jpg)
├── data/                    # Kho dữ liệu db.json, tự tạo khi chạy (đã có trong .gitignore)
├── docs/                    # Tài liệu môn học (.md, .txt) mà Stick dùng để trả lời
│   ├── c/giao-trinh-c.txt
│   └── dsa/giao-trinh-dsa.txt
├── public/                  # Giao diện, trình duyệt tải về
│   ├── index.html           # Trang chủ
│   ├── style.css            # Giao diện trang chủ và trang đăng nhập
│   ├── app.js               # Mã của trang chủ
│   ├── nav-auth.js          # Hiện "Đăng nhập" / tài khoản trên thanh điều hướng
│   ├── login.html           # Trang đăng nhập / đăng ký
│   ├── login.js
│   ├── auth.css
│   ├── chat.html            # Trang chat (cần đăng nhập)
│   ├── chat.css             # Khung sườn dùng chung cho chat và quản trị
│   ├── chat.js
│   ├── admin.html           # Trang quản trị (chỉ quản trị viên)
│   ├── admin.css
│   └── admin.js
├── src/                     # Máy chủ
│   ├── server.js            # Express, API chat, giới hạn, bảo mật, ghép các router
│   ├── auth.js              # OAuth Google/GitHub, phiên, quyền quản trị, chống CSRF
│   ├── admin-api.js         # API cho trang quản trị
│   ├── store.js             # Kho dữ liệu người dùng và thống kê (data/db.json)
│   ├── ai.js                # Gọi Gemini, chỉ dẫn hệ thống, chế độ giả lập
│   ├── rag.js               # Cắt đoạn và tìm kiếm tài liệu
│   ├── eval.js              # Bộ kiểm tra chất lượng tìm kiếm
│   ├── check-gemini.js      # Thử gọi model Gemini bằng key hiện tại
│   └── list-models.js       # Liệt kê các model mà key được dùng
├── .vscode/settings.json    # Cấu hình riêng của trình soạn thảo
├── .env.example             # Mẫu cấu hình (không chứa key thật)
├── .gitignore               # node_modules, .env, /data
└── package.json
```

## 🚀 Cài đặt và chạy

📋 Yêu cầu: **Node.js 20 trở lên** và một **Gemini API key** (tạo trong Google AI Studio). Muốn đăng nhập thật cần thêm khóa OAuth, xem [Thiết lập đăng nhập](#-thiết-lập-đăng-nhập).

```bash
# 1. Cài thư viện
npm install

# 2. Tạo file cấu hình từ mẫu rồi điền key
#    Windows PowerShell:  copy .env.example .env
#    macOS / Linux:       cp .env.example .env

# 3. Chạy chế độ phát triển (tự khởi động lại khi sửa trong src/)
npm run dev
```

🌍 Mở http://localhost:3000. Muốn thử giao diện mà chưa cần key AI, đặt `AI_MOCK=true` trong `.env`.

▶️ Chạy chế độ thường: `npm start`.

> 🔑 `/chat.html` luôn yêu cầu đăng nhập. Nếu chưa cấu hình Google hoặc GitHub, cả hai nút ở trang đăng nhập đều bị làm mờ và bạn sẽ không vào được trang chat. Hãy làm phần [Thiết lập đăng nhập](#-thiết-lập-đăng-nhập) trước.
>
> 💡 Server chỉ đọc `.env` và thư mục `docs/` **lúc khởi động**. Sau khi sửa một trong hai, hãy dừng (`Ctrl + C`) và chạy lại.
>
> 🧪 Khi chạy ở máy cá nhân mà chưa đặt `SESSION_SECRET`, server dùng khóa tạm và phiên đăng nhập mất mỗi lần khởi động lại.

## 🔧 Cấu hình

Tất cả đặt trong `.env` (máy cá nhân) hoặc mục Environment của nền tảng triển khai.

### 🤖 AI, máy chủ và giới hạn

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| 🔑 `GEMINI_API_KEY` | (bắt buộc, trừ khi giả lập) | Key gọi Gemini. **Không đưa lên GitHub** |
| 🧠 `GEMINI_MODEL` | `gemini-3.5-flash` | Tên model. Tên model thay đổi theo thời gian, hãy kiểm tra tài liệu Gemini |
| 🧪 `AI_MOCK` | `false` | `true` để dùng câu trả lời mẫu, không gọi Gemini |
| 🔌 `PORT` | `3000` | Cổng chạy server |
| 🏭 `NODE_ENV` | (trống) | Đặt `production` khi triển khai thật |
| 🔀 `TRUST_PROXY` | `0` | Đặt `1` khi chạy sau máy chủ trung gian (như Render) để lấy đúng giao thức và cookie đăng nhập hoạt động |
| 🎚️ `RAG_MIN_SCORE` | `6` | Ngưỡng điểm tối thiểu để một đoạn tài liệu được coi là liên quan |
| 🚦 `RATE_PER_MIN` | `8` | Số câu hỏi tối đa **mỗi tài khoản** mỗi phút |
| 📆 `DAILY_LIMIT` | `300` | Tổng số lượt gọi AI tối đa mỗi ngày cho cả hệ thống |
| ⏱️ `AI_TIMEOUT_MS` | `25000` (trong `.env.example` là `40000`) | Thời gian chờ AI tối đa (mili giây). Nên đặt khoảng `40000` |
| 💾 `DATA_FILE` | `data/db.json` | Đường dẫn file kho dữ liệu (tùy chọn, không có trong `.env.example`) |

### 🔐 Đăng nhập và quản trị

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| 🌍 `BASE_URL` | `http://localhost:<PORT>` | Địa chỉ gốc của trang, **không có dấu `/` ở cuối**. Dùng để dựng địa chỉ quay lại cho OAuth |
| 🧂 `SESSION_SECRET` | (trống) | Chuỗi ngẫu nhiên dài để ký cookie. **Bắt buộc khi `NODE_ENV=production`**, thiếu thì server từ chối khởi động |
| 🅖 `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | (trống) | Khóa OAuth của Google |
| 🐙 `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | (trống) | Khóa OAuth của GitHub |
| 👑 `ADMIN_EMAILS` | (trống) | Email Google (đã xác minh) của quản trị viên, nhiều giá trị cách nhau bằng dấu phẩy |
| 👑 `ADMIN_GITHUB` | (trống) | Tên đăng nhập GitHub (không có `@`) của quản trị viên, nhiều giá trị cách nhau bằng dấu phẩy |

Tạo chuỗi ngẫu nhiên cho `SESSION_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 🔑 Thiết lập đăng nhập

Chỉ cần cấu hình **một** trong hai nhà cung cấp là đủ dùng. Địa chỉ quay lại (redirect URI) phải khớp với `BASE_URL`.

### 🅖 Google

1. Vào Google Cloud Console, tạo **OAuth client ID** loại *Web application*.
2. Thêm **Authorized redirect URI**: `<BASE_URL>/auth/google/callback`, ví dụ `http://localhost:3000/auth/google/callback`.
3. Chép Client ID và Client secret vào `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.

Stick xin các quyền `openid email profile`.

### 🐙 GitHub

1. Vào **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Đặt **Authorization callback URL**: `<BASE_URL>/auth/github/callback`.
3. Chép Client ID và Client secret vào `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`.

Stick không xin thêm quyền nào, chỉ đọc hồ sơ công khai.

> 💡 Chạy ở máy cá nhân và chạy trên Render cần **hai ứng dụng OAuth riêng** (hoặc thêm cả hai địa chỉ quay lại nếu nhà cung cấp cho phép), vì `BASE_URL` khác nhau.

## 🧑‍💼 Trang quản trị

- 📍 Địa chỉ: `/admin.html`. Người không phải quản trị viên bị đưa về `/chat.html`; trên thanh bên của trang chat, quản trị viên thấy thêm nút **"Quản trị"**.
- 👑 Quản trị viên được xác định bằng `ADMIN_EMAILS` (tài khoản Google, email phải được Google xác minh) và `ADMIN_GITHUB` (tài khoản GitHub). Sau khi sửa hai biến này, khởi động lại server.
- 🚫 Không thể khóa chính mình hay một tài khoản quản trị khác.
- 📚 Trang quản trị **chỉ xem** tài liệu; muốn thêm hoặc sửa tài liệu, đặt file vào `docs/`, đẩy lên GitHub và triển khai lại.

## 📖 Thêm tài liệu cho Stick

1. 📄 Bỏ file `.md` hoặc `.txt` vào `docs/` (có thể tạo thư mục con theo môn).
2. 🏷️ Chia chủ đề bằng đầu mục để Stick cắt đoạn gọn và hiển thị nguồn rõ:
   - File `.md`: dùng `#`, `##`, `###`.
   - File `.txt`: dùng dòng như `Chương 3`, `3.2. Tên mục`.
3. 🎯 Mỗi đoạn nên chỉ nói về một ý. Nên ghi cả tên tiếng Anh, ví dụ "Ngăn xếp (stack)".
4. ✏️ Muốn nguồn hiển thị tên đẹp, sửa `FILE_LABELS` ở đầu `public/chat.js`.
5. 🔁 Khởi động lại server rồi vào tab **Tài liệu** của trang quản trị để kiểm tra số đoạn và thử tìm kiếm.

## 🔌 API

Mọi yêu cầu `POST` (chat, đăng xuất, thao tác quản trị) phải có tiêu đề `X-Requested-With: stick`, nếu không sẽ nhận lỗi 403.

### 💓 `GET /api/health`

Trả `{ "ok": true }`. Không cần đăng nhập.

### 👤 Tài khoản

| Đường dẫn | Ý nghĩa |
| --- | --- |
| `GET /auth/google`, `GET /auth/github` | Bắt đầu đăng nhập, chuyển sang nhà cung cấp. Nhận `?next=` (chỉ chấp nhận `/`, `/chat.html`, `/admin.html`) |
| `GET /auth/:provider/callback` | Nhà cung cấp gọi về sau khi đăng nhập; lỗi sẽ chuyển về `/login.html?error=...` |
| `POST /auth/logout` | Đăng xuất, trả `{ "ok": true }` |
| `GET /api/me` | Trả người dùng hiện tại và nhà cung cấp nào đã cấu hình |

`GET /api/me`:

```json
{
  "user": {
    "id": "github:12345",
    "name": "Tên hiển thị",
    "email": "",
    "avatar": "https://avatars.githubusercontent.com/...",
    "provider": "github",
    "login": "ten-dang-nhap",
    "isAdmin": false,
    "blocked": false
  },
  "providers": { "google": true, "github": true }
}
```

Chưa đăng nhập thì `user` là `null`.

### 💬 `POST /api/chat` (cần đăng nhập)

Yêu cầu:

```json
{
  "message": "Con trỏ khác mảng ở điểm nào?",
  "history": [
    { "role": "user", "text": "..." },
    { "role": "bot", "text": "..." }
  ]
}
```

Phản hồi thành công:

```json
{
  "reply": "Nội dung trả lời (Markdown)...",
  "sources": [
    { "n": 1, "file": "c/giao-trinh-c.txt", "heading": "3.2.1. Khái niệm" }
  ]
}
```

| Mã | Ý nghĩa |
| --- | --- |
| ✅ 200 | Thành công |
| ❌ 400 | Thiếu câu hỏi hoặc dữ liệu không hợp lệ |
| 🔐 401 | Chưa đăng nhập |
| ⛔ 403 | Thiếu tiêu đề `X-Requested-With`, hoặc tài khoản đã bị khóa |
| 📦 413 | Dữ liệu gửi lên quá lớn |
| 🚦 429 | Hỏi quá nhanh, hết lượt trong ngày, hoặc Gemini hết hạn mức |
| 🙇 503 | Mô hình AI đang bận |
| ⏱️ 504 | Hết thời gian chờ AI |
| 💥 500 | Lỗi khác |

Khi lỗi, phản hồi có dạng `{ "error": "Thông báo thân thiện" }`.

### 🧑‍💼 API quản trị (chỉ quản trị viên; chưa đăng nhập trả 401, không đủ quyền trả 403)

| Đường dẫn | Ý nghĩa |
| --- | --- |
| `GET /api/admin/overview` | Số liệu tổng quan, chuỗi 14 ngày, thông tin hệ thống |
| `GET /api/admin/users` | Danh sách người dùng |
| `POST /api/admin/users/block` | Khóa/mở khóa. Gửi `{ "id": "...", "blocked": true }` |
| `GET /api/admin/docs` | Số đoạn và số ký tự của từng file tài liệu |
| `POST /api/admin/search` | Thử tìm kiếm. Gửi `{ "q": "..." }`, trả 6 đoạn kèm điểm số (không lọc theo ngưỡng) |

## 🧪 Kiểm tra chất lượng tìm kiếm

Bộ tìm kiếm chạy hoàn toàn trên máy, không cần Gemini và không tốn hạn mức:

```bash
node src/eval.js
```

Lệnh in ra từng câu hỏi thử (ĐẠT/TRƯỢT), điểm số, đoạn tài liệu tìm được, và gợi ý `RAG_MIN_SCORE`. Hãy sửa danh sách `TESTS` trong `src/eval.js` cho khớp với tài liệu của bạn. Mỗi lần sửa tài liệu hoặc thông số, chạy lại để biết chất lượng tốt lên hay tệ đi.

Hai script nhỏ khác, cần `GEMINI_API_KEY` trong `.env`:

```bash
node src/check-gemini.js   # thử gọi model đang đặt trong GEMINI_MODEL
node src/list-models.js    # liệt kê các model mà key được dùng
```

## 🌐 Triển khai lên Render

1. 📤 Đẩy mã nguồn lên GitHub (**không** đẩy `.env` và `data/`).
2. 🆕 Trên Render chọn **New + → Web Service**, kết nối kho GitHub.
3. 🛠️ Cấu hình: Runtime `Node`, Build Command `npm install`, Start Command `npm start`, Health Check Path `/api/health`.
4. 🔐 Thêm các biến môi trường như bảng [Cấu hình](#-cấu-hình), trong đó bắt buộc:
   - `NODE_ENV=production`, `TRUST_PROXY=1`
   - `SESSION_SECRET` (chuỗi ngẫu nhiên dài)
   - `BASE_URL` là địa chỉ thật, ví dụ `https://stick-4-vui-stu.onrender.com`
   - Khóa OAuth của ít nhất một nhà cung cấp, với redirect URI trỏ về `BASE_URL`
   - `GEMINI_API_KEY`, và `ADMIN_EMAILS` hoặc `ADMIN_GITHUB` nếu muốn dùng trang quản trị
5. 🔄 Mỗi lần `git push`, Render tự triển khai lại.

> 💤 Với gói miễn phí: dịch vụ tạm dừng khi không có truy cập một thời gian, và ổ đĩa không bền vững nên `data/db.json` có thể bị xóa khi khởi động lại (mất thống kê, số câu hỏi, trạng thái khóa tài khoản và bộ đếm `DAILY_LIMIT`). Người dùng đang có phiên đăng nhập sẽ được tạo lại bản ghi tự động. Muốn giữ dữ liệu lâu dài, dùng ổ đĩa bền vững (đặt `DATA_FILE` trỏ vào đó) hoặc chuyển sang cơ sở dữ liệu. Hãy xem trang giá của Render để biết giới hạn hiện hành.

## 🔐 Bảo mật và quyền riêng tư

- 🚫 Không bao giờ commit file `.env` hay thư mục `data/`. Nếu key hoặc khóa OAuth bị lộ, tạo khóa mới và thu hồi khóa cũ ở nhà cung cấp.
- 🧂 Giữ `SESSION_SECRET` bí mật; đổi giá trị này sẽ đăng xuất mọi người.
- 🔔 Đặt cảnh báo chi tiêu và hạn mức ở phía Google như một lớp bảo vệ độc lập với mã nguồn.
- 📉 Đặt `DAILY_LIMIT` thấp hơn hạn mức thực của tài khoản Gemini.
- 🗃️ Máy chủ lưu về mỗi người dùng: mã tài khoản, nhà cung cấp, tên, email (Google), tên đăng nhập (GitHub), ảnh đại diện, thời điểm tham gia, đăng nhập và hoạt động gần nhất, số câu hỏi, trạng thái khóa. **Không lưu nội dung câu hỏi hay hội thoại.**
- 🕵️ Câu hỏi của sinh viên được gửi tới Google để xử lý. Nhắc người dùng không nhập thông tin cá nhân (họ tên, mã sinh viên, số điện thoại).
- 🧹 Chạy `npm audit` định kỳ để kiểm tra lỗ hổng trong thư viện.

## 🚧 Giới hạn hiện tại

- 🔄 Hội thoại chỉ nằm trong trình duyệt nên không đồng bộ giữa các thiết bị.
- 🌊 Chưa hiển thị chữ chạy từng dòng (streaming).
- 🔤 Tìm kiếm theo **từ khóa**, chưa theo **ý nghĩa** (embedding), nên câu diễn đạt quá khác tài liệu có thể bị trượt.
- 🖼️ Chưa đọc được hình vẽ, bảng, công thức trong giáo trình (mất khi chuyển từ PDF sang `.txt`).
- 🎲 Phần tự soạn của AI (ví dụ đời thường, câu trắc nghiệm) có thể sai, cần đối chiếu giáo trình.
- 🗃️ Kho dữ liệu là một file JSON giữ toàn bộ trong bộ nhớ: phù hợp quy mô demo, không phù hợp nhiều máy chủ chạy song song hay lượng người dùng lớn.
- 👤 Chỉ có hai cách đăng nhập (Google, GitHub), chưa có đăng nhập bằng email/mật khẩu hay phân quyền chi tiết.
- 📈 Trang quản trị mới chỉ xem thống kê, khóa người dùng và thử tìm kiếm; chưa có nút đánh giá câu trả lời, chưa thêm/sửa tài liệu trên giao diện.

## 📜 Lưu ý về tài liệu và bản quyền

> 📕 Thư mục `docs/` chứa giáo trình học tập. Một số giáo trình có ghi **"Lưu hành nội bộ"**. Trước khi công khai mã nguồn hoặc mở Stick cho người ngoài đơn vị, hãy xin phép chủ sở hữu tài liệu. Nếu chưa chắc, để kho GitHub ở chế độ **Private** hoặc không đưa `docs/` lên Git.

## 🧭 Hướng phát triển

- [ ] 🔐 Đăng nhập Google / GitHub và giới hạn theo tài khoản.
- [ ] 🧑‍💼 Trang quản trị: thống kê, quản lý người dùng, thử tìm kiếm tài liệu.
- [ ] 👍 Nút "Hữu ích / Chưa hữu ích" dưới mỗi câu trả lời và thống kê chất lượng.
- [ ] 📄 Trang giới thiệu và điều khoản sử dụng.
- [ ] 🧬 Tìm kiếm theo ý nghĩa (embedding) kết hợp từ khóa.
- [ ] 🌊 Hiển thị câu trả lời chạy từng dòng (streaming).
- [ ] 🗄️ Chuyển kho dữ liệu sang cơ sở dữ liệu hoặc ổ đĩa bền vững thay cho file JSON.
- [ ] ☁️ Đồng bộ lịch sử hội thoại giữa các thiết bị (tùy chọn, có sự đồng ý của người dùng).
- [ ] 📤 Tải tài liệu lên ngay trong trang quản trị.
- [ ] 📑 Hỗ trợ đọc PDF và slide trực tiếp, giữ lại bảng và công thức.
