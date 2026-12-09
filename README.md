<div align="center">

# 🤖 Stick – Trợ lý AI hỏi đáp môn C và DSA

**Hỏi đâu đáp đó về Lập trình C và Cấu trúc dữ liệu & giải thuật, dựa trên chính giáo trình của môn học.**

![Node.js](https://img.shields.io/badge/Node.js-20%2B-339933?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini-4285F4?logo=googlegemini&logoColor=white)
![Render](https://img.shields.io/badge/Deploy-Render-46E3B7?logo=render&logoColor=white)
![Status](https://img.shields.io/badge/Status-Demo-F4C430)

<img src="assets/home.png" alt="Trang chủ của Stick, có chú thích các thành phần" width="900">

<sub>Trang chủ của Stick. Các số trên ảnh được giải thích ở phần chú thích bên dưới ảnh.</sub>

🌐 **Bản chạy thử:** https://stick-4-vui-stu.onrender.com

</div>

---

Stick là trợ lý AI dành cho sinh viên, trả lời các câu hỏi về **Lập trình C** và **Cấu trúc dữ liệu & giải thuật (DSA)** dựa trên tài liệu môn học được nạp vào thư mục `docs/`. Dự án dùng kỹ thuật **RAG** (tìm đoạn tài liệu liên quan rồi nhờ AI viết câu trả lời) với backend Node.js và AI Gemini.

> ⚠️ Đây là bản demo ở mức cơ bản (small-base). Câu trả lời của AI có thể sai, sinh viên cần đối chiếu với giáo trình.
>
> ⏳ Gói miễn phí của Render tạm dừng khi không có người dùng, nên lần mở đầu có thể phải chờ khoảng 1 phút.

## 📸 Giao diện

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

- [📸 Giao diện](#-giao-diện)
- [✨ Tính năng](#-tính-năng)
- [🧰 Công nghệ](#-công-nghệ)
- [📁 Cấu trúc thư mục](#-cấu-trúc-thư-mục)
- [🚀 Cài đặt và chạy](#-cài-đặt-và-chạy)
- [🔧 Cấu hình](#-cấu-hình)
- [📖 Thêm tài liệu cho Stick](#-thêm-tài-liệu-cho-stick)
- [🔌 API](#-api)
- [🧪 Kiểm tra chất lượng tìm kiếm](#-kiểm-tra-chất-lượng-tìm-kiếm)
- [🌐 Triển khai lên Render](#-triển-khai-lên-render)
- [🔐 Bảo mật](#-bảo-mật)
- [🚧 Giới hạn hiện tại](#-giới-hạn-hiện-tại)
- [📜 Lưu ý về tài liệu và bản quyền](#-lưu-ý-về-tài-liệu-và-bản-quyền)
- [🧭 Hướng phát triển](#-hướng-phát-triển)

## ✨ Tính năng

### 🎨 Giao diện

- 🏠 **Trang chủ** (`index.html`): tông vàng kem phối xanh lá, font Exo 2, họa tiết meander Hy Lạp, hero hai cột kèm khung chat minh họa, thẻ giới thiệu môn học, các bước sử dụng.
- 💬 **Trang chat riêng** (`chat.html`) kiểu ChatGPT/Gemini: thanh bên danh sách hội thoại, vùng tin nhắn ở giữa, ô nhập cố định phía dưới.
- 🟡 Nút nổi **"Hỏi Stick"** ở trang chủ dẫn sang trang chat.
- 📱 Hiển thị tốt trên cả máy tính và điện thoại (thanh bên trượt ra bằng nút ☰ trên màn hình nhỏ).

### 💬 Hội thoại

- 🗂️ **Nhiều cuộc trò chuyện**: tạo mới, chuyển qua lại, xóa từng cuộc, xóa tất cả.
- 💾 **Lưu trong trình duyệt** (`localStorage`): tải lại trang vẫn còn, tối đa 30 cuộc. Hội thoại **không lưu trên server**.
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
- 🔍 **Tìm kiếm BM25**: bỏ dấu tiếng Việt (gõ "con tro" vẫn khớp "con trỏ"), tách từ đơn và cặp từ, bỏ từ phổ biến.
- 🔄 **Từ đồng nghĩa Anh–Việt** (stack/ngăn xếp, queue/hàng đợi, pointer/con trỏ...), dễ mở rộng trong `src/rag.js`.
- 🎚️ Ngưỡng độ liên quan chỉnh được bằng `RAG_MIN_SCORE`.
- 🔗 Ghép cả câu hỏi trước vào lúc tìm kiếm để câu hỏi nối tiếp vẫn tìm đúng chủ đề.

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

### 🔒 Bảo mật và ổn định

- 🗝️ API key chỉ nằm ở server (file `.env` hoặc biến môi trường), trình duyệt không bao giờ thấy.
- 🚦 **Giới hạn theo từng người** (theo IP): `RATE_PER_MIN` câu mỗi phút.
- 📆 **Trần toàn hệ thống mỗi ngày**: `DAILY_LIMIT` lượt gọi AI.
- ⏱️ **Thời gian chờ AI** (`AI_TIMEOUT_MS`) và **thử lại một lần** khi model bận (503).
- 🪖 **Tiêu đề bảo mật HTTP** qua `helmet` (CSP, `nosniff`, chống nhúng khung...).
- 📂 Chỉ thư mục `public/` được phục vụ ra mạng; `docs/`, `src/`, `.env` không truy cập được qua đường link.
- ✅ Kiểm tra dữ liệu đầu vào (rỗng, quá 1000 ký tự, vai trò hợp lệ, cắt độ dài lịch sử); JSON hỏng hoặc quá lớn trả lỗi gọn.
- 🧱 Loại thẻ `<tai_lieu>` khỏi câu hỏi để chống chèn chỉ dẫn giả; chỉ dẫn hệ thống từ chối yêu cầu "bỏ qua quy tắc".
- 🙈 Log không ghi nội dung câu hỏi của sinh viên.

### 🚢 Vận hành

- 💓 Endpoint kiểm tra sức khỏe `GET /api/health`.
- 🧾 Cấu hình hoàn toàn bằng biến môi trường (có `.env.example` làm mẫu).
- ☁️ Triển khai trên Render, tự cập nhật khi `git push`.

## 🧰 Công nghệ

| | Thành phần | Công nghệ |
| --- | --- | --- |
| 🎨 | Giao diện | HTML, CSS, JavaScript thuần |
| 🖥️ | Máy chủ | Node.js, Express |
| 🤖 | AI | Gemini API (`@google/genai`) |
| 🔍 | Tìm kiếm tài liệu | BM25 tự cài đặt (`src/rag.js`) |
| 🛡️ | Bảo mật | `helmet`, `express-rate-limit` |
| ⚙️ | Cấu hình | `dotenv` |
| ☁️ | Triển khai | Render |

## 📁 Cấu trúc thư mục

```
stick-4-vui-stu/
├── assets/                  # Ảnh chụp giao diện dùng trong README
├── docs/                    # Tài liệu môn học (.md, .txt) mà Stick dùng để trả lời
│   ├── c/giao-trinh-c.txt
│   └── dsa/giao-trinh-dsa.txt
├── public/                  # Giao diện, trình duyệt tải về
│   ├── index.html           # Trang chủ
│   ├── style.css
│   ├── chat.html            # Trang chat
│   ├── chat.css
│   └── chat.js
├── src/                     # Máy chủ
│   ├── server.js            # Express, API, giới hạn, bảo mật
│   ├── ai.js                # Gọi Gemini, chỉ dẫn hệ thống, chế độ giả lập
│   ├── rag.js               # Cắt đoạn và tìm kiếm tài liệu
│   └── eval.js              # Bộ kiểm tra chất lượng tìm kiếm
├── .env.example             # Mẫu cấu hình (không chứa key thật)
├── .gitignore
└── package.json
```

## 🚀 Cài đặt và chạy

📋 Yêu cầu: **Node.js 20 trở lên** và một **Gemini API key** (tạo trong Google AI Studio).

```bash
# 1. Cài thư viện
npm install

# 2. Tạo file cấu hình từ mẫu rồi điền key
#    Windows PowerShell:  copy .env.example .env
#    macOS / Linux:       cp .env.example .env

# 3. Chạy chế độ phát triển (tự khởi động lại khi sửa trong src/)
npm run dev
```

🌍 Mở http://localhost:3000. Muốn thử giao diện mà chưa cần key, đặt `AI_MOCK=true` trong `.env`.

▶️ Chạy chế độ thường: `npm start`.

> 💡 Server chỉ đọc `.env` và thư mục `docs/` **lúc khởi động**. Sau khi sửa một trong hai, hãy dừng (`Ctrl + C`) và chạy lại.

## 🔧 Cấu hình

Tất cả đặt trong `.env` (máy cá nhân) hoặc mục Environment của nền tảng triển khai.

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| 🔑 `GEMINI_API_KEY` | (bắt buộc, trừ khi giả lập) | Key gọi Gemini. **Không đưa lên GitHub** |
| 🧠 `GEMINI_MODEL` | `gemini-3.5-flash` | Tên model. Tên model thay đổi theo thời gian, hãy kiểm tra tài liệu Gemini |
| 🧪 `AI_MOCK` | `false` | `true` để dùng câu trả lời mẫu, không gọi Gemini |
| 🔌 `PORT` | `3000` | Cổng chạy server |
| 🎚️ `RAG_MIN_SCORE` | `6` | Ngưỡng điểm tối thiểu để một đoạn tài liệu được coi là liên quan |
| 🚦 `RATE_PER_MIN` | `8` | Số câu hỏi tối đa mỗi người mỗi phút |
| 📆 `DAILY_LIMIT` | `300` | Tổng số lượt gọi AI tối đa mỗi ngày cho cả hệ thống |
| ⏱️ `AI_TIMEOUT_MS` | `25000` | Thời gian chờ AI tối đa (mili giây). Nên đặt khoảng `40000` |
| 🏭 `NODE_ENV` | (trống) | Đặt `production` khi triển khai thật |
| 🔀 `TRUST_PROXY` | `0` | Đặt `1` khi chạy sau máy chủ trung gian (như Render) để tính giới hạn đúng theo từng người |

## 📖 Thêm tài liệu cho Stick

1. 📄 Bỏ file `.md` hoặc `.txt` vào `docs/` (có thể tạo thư mục con theo môn).
2. 🏷️ Chia chủ đề bằng đầu mục để Stick cắt đoạn gọn và hiển thị nguồn rõ:
   - File `.md`: dùng `#`, `##`, `###`.
   - File `.txt`: dùng dòng như `Chương 3`, `3.2. Tên mục`.
3. 🎯 Mỗi đoạn nên chỉ nói về một ý. Nên ghi cả tên tiếng Anh, ví dụ "Ngăn xếp (stack)".
4. 🔄 Thêm các cặp từ đồng nghĩa mới vào `SYNONYMS` trong `src/rag.js` nếu cần.
5. ✏️ Muốn nguồn hiển thị tên đẹp, sửa `FILE_LABELS` ở đầu `public/chat.js`.
6. 🔁 Khởi động lại server.

## 🔌 API

### 💓 `GET /api/health`

Trả `{ "ok": true }`.

### 💬 `POST /api/chat`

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
| 📦 413 | Dữ liệu gửi lên quá lớn |
| 🚦 429 | Hỏi quá nhanh, hết lượt trong ngày, hoặc Gemini hết hạn mức |
| 🙇 503 | Mô hình AI đang bận |
| ⏱️ 504 | Hết thời gian chờ AI |
| 💥 500 | Lỗi khác |

Khi lỗi, phản hồi có dạng `{ "error": "Thông báo thân thiện" }`.

## 🧪 Kiểm tra chất lượng tìm kiếm

Bộ tìm kiếm chạy hoàn toàn trên máy, không cần Gemini và không tốn hạn mức:

```bash
node src/eval.js
```

Lệnh in ra từng câu hỏi thử (ĐẠT/TRƯỢT), điểm số, đoạn tài liệu tìm được, và gợi ý `RAG_MIN_SCORE`. Hãy sửa danh sách `TESTS` trong `src/eval.js` cho khớp với tài liệu của bạn. Mỗi lần sửa tài liệu hoặc thông số, chạy lại để biết chất lượng tốt lên hay tệ đi.

## 🌐 Triển khai lên Render

1. 📤 Đẩy mã nguồn lên GitHub (**không** đẩy `.env`).
2. 🆕 Trên Render chọn **New + → Web Service**, kết nối kho GitHub.
3. 🛠️ Cấu hình: Runtime `Node`, Build Command `npm install`, Start Command `npm start`, Health Check Path `/api/health`.
4. 🔐 Thêm các biến môi trường như bảng [Cấu hình](#-cấu-hình), trong đó đặt `NODE_ENV=production` và `TRUST_PROXY=1`.
5. 🔄 Mỗi lần `git push`, Render tự triển khai lại.

> 💤 Với gói miễn phí: dịch vụ tạm dừng khi không có truy cập một thời gian, bộ đếm `DAILY_LIMIT` (lưu trong bộ nhớ) bị đặt lại khi khởi động lại. Hãy xem trang giá của Render để biết giới hạn hiện hành.

## 🔐 Bảo mật

- 🚫 Không bao giờ commit file `.env`. Nếu key bị lộ, tạo key mới và xóa key cũ trong Google AI Studio.
- 🔔 Đặt cảnh báo chi tiêu và hạn mức ở phía Google như một lớp bảo vệ độc lập với mã nguồn.
- 📉 Đặt `DAILY_LIMIT` thấp hơn hạn mức thực của tài khoản Gemini.
- 🕵️ Câu hỏi của sinh viên được gửi tới Google để xử lý. Nhắc người dùng không nhập thông tin cá nhân (họ tên, mã sinh viên, số điện thoại).
- 🧹 Chạy `npm audit` định kỳ để kiểm tra lỗ hổng trong thư viện.

## 🚧 Giới hạn hiện tại

- 👤 Chưa có đăng nhập; hội thoại không đồng bộ giữa các thiết bị.
- 🌊 Chưa hiển thị chữ chạy từng dòng (streaming).
- 🔤 Tìm kiếm theo **từ khóa**, chưa theo **ý nghĩa** (embedding), nên câu diễn đạt quá khác tài liệu có thể bị trượt.
- 🖼️ Chưa đọc được hình vẽ, bảng, công thức trong giáo trình (mất khi chuyển từ PDF sang `.txt`).
- 🎲 Phần tự soạn của AI (ví dụ đời thường, câu trắc nghiệm) có thể sai, cần đối chiếu giáo trình.
- 📈 Chưa có thống kê, nút đánh giá câu trả lời hay trang quản trị.
- 🧠 Bộ đếm trần ngày nằm trong bộ nhớ, mất khi server khởi động lại.

## 📜 Lưu ý về tài liệu và bản quyền

> 📕 Thư mục `docs/` chứa giáo trình học tập. Một số giáo trình có ghi **"Lưu hành nội bộ"**. Trước khi công khai mã nguồn hoặc mở Stick cho người ngoài đơn vị, hãy xin phép chủ sở hữu tài liệu. Nếu chưa chắc, để kho GitHub ở chế độ **Private** hoặc không đưa `docs/` lên Git.

## 🧭 Hướng phát triển

- [ ] 👍 Nút "Hữu ích / Chưa hữu ích" dưới mỗi câu trả lời và thống kê chất lượng.
- [ ] 📄 Trang giới thiệu và điều khoản sử dụng.
- [ ] 🧬 Tìm kiếm theo ý nghĩa (embedding) kết hợp từ khóa.
- [ ] 🌊 Hiển thị câu trả lời chạy từng dòng (streaming).
- [ ] 🗄️ Lưu đếm lượt dùng bền vững (cơ sở dữ liệu) thay cho bộ nhớ.
- [ ] 📑 Hỗ trợ đọc PDF và slide trực tiếp, giữ lại bảng và công thức.
