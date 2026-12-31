# Hướng dẫn chỉnh sửa FSSC FTU trên Google AI Studio

Tài liệu này giúp AI trên Google AI Studio hiểu đúng cấu trúc, ràng buộc nghiệp vụ CSDL và chuẩn giao diện khi bạn yêu cầu chỉnh sửa hoặc nâng cấp web.

## 1. Kiến trúc & Dữ liệu
- **Web tĩnh thuần (HTML + CSS + Vanilla JS)**, chạy SQLite trực tiếp trên trình duyệt qua `sql.js` (không có backend server).
- Toàn bộ bảng, view, trigger và dữ liệu mẫu nằm trong `js/sql-bundle.js` và được nạp theo thứ tự chuẩn trong `js/db.js`.
- Mọi thao tác ghi nhiều bảng phải đi qua `FSSC_DB.runTransaction(...)` để đảm bảo toàn vẹn (thành công toàn bộ hoặc rollback toàn bộ).
- **Không** sửa tên bảng/cột/trigger trừ khi thay đổi logic CSDL; **không** tự bịa thêm quy trình, số liệu hay trường dữ liệu ngoài 5 quy trình A–E (`course_reg`, `job_apply`, `counsel`, `support`, `event_reg`).

## 2. Quy tắc ngôn ngữ & Hiển thị
- Toàn bộ chữ giao diện, nhãn trạng thái, tên quy trình, định dạng ngày (`dd/mm/yyyy`), tiền tệ (`500.000 ₫`) và thông báo lỗi thân thiện đều tập trung trong `js/i18n.js`.
- **Tuyệt đối không** hiển thị tên bảng, tên cột, tên trigger, mã yêu cầu (`SR-*`, `SH-*`) hay ID nội bộ ra giao diện người dùng.
- Lỗi từ SQLite trigger phải được dịch qua `FSSC_I18N.translateError(err.message)` thành câu tiếng Việt rõ lý do và cách xử lý.

## 3. Hệ thống thiết kế & Chuẩn Hallmark
- **Bảng màu cố định (`:root` trong `styles.css`):**
  - Primary Navy: `#122454`
  - Accent Red: `#C3212B`
  - White: `#FFFFFF`
  - Light Gray: `#F3F5F9`
- **Typography:** Heading dùng `Dela Gothic One`, nội dung dùng `Nunito`.
- **Quy tắc bắt buộc khi sửa UI:**
  1. Mọi màu sắc và font phải dùng biến CSS trong `:root` — không viết mã màu hex/rgba trực tiếp trong JS hoặc CSS ngoài `:root`.
  2. Không dùng `transition: all`; không animate `width`, `height`, `top`, `left`.
  3. Giữ `overflow-x: clip` trên `html, body` và đảm bảo bảng nằm trong `.table-wrap` để không tràn ngang ở màn hình `390px` và `1280px`.
  4. Mọi nút/link/input phải giữ `:focus-visible`, `:active`, `:disabled` và `prefers-reduced-motion: reduce`.
  5. Không dùng emoji làm icon (dùng SVG có `aria-hidden="true"`).
  6. Giữ `font-variant-numeric: tabular-nums` cho bảng, số liệu KPI và tiền tệ.

## 4. Cấu trúc thư mục hiện tại
- `index.html` — Khung trang chính, favicon (`assets/favicon.png`), font và script.
- `styles.css` — Toàn bộ token và CSS giao diện.
- `assets/` — `fssc-logo.jpg`, `favicon.png`.
- `js/i18n.js` — Ngôn ngữ tiếng Việt, formatter, dịch lỗi SQLite.
- `js/sql-bundle.js` — Gói SQL schema, trigger và dữ liệu mẫu.
- `js/db.js` — Khởi tạo `sql.js`, `queryAll`, `queryOne`, `execute`, `runTransaction`.
- `js/ui.js` — Modal, toast, badge, stepper, xem trước PDF, tạo QR mẫu.
- `js/student.js` — Cổng Sinh viên (5 quy trình + Đơn & Thông báo của tôi).
- `js/staff.js` — Cổng Chuyên viên FSSC (Xử lý đơn + Báo cáo tổng hợp).
- `js/app.js` — Đăng nhập giả 2 vai, điều hướng, đặt lại dữ liệu mẫu.
