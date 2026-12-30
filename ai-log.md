# Nhật ký giao việc

## 1. Lời giao đã dùng

| Lần | Lời giao (chép nguyên văn) | Agent trả về gì | Bạn kiểm thế nào |
|---|---|---|---|
| 1 | `đọc dự án và làm theo yêu cầu sau :1. Mục tiêu ... 4. Yêu cầu bài toán: Cùng agent soạn docs/reviews/review-checklist.md: năm nhóm (đúng yêu cầu, đường sai, quyền và bảo mật, test, làm thừa), tối đa hai câu mỗi nhóm, câu nào cũng có cách kiểm. Giao review ở hội thoại mới, trỏ tới checklist. Không sửa file. Tự bấm thử trên web, so báo cáo của agent với diff, ghi biên bản. Giao agent: gỡ phần làm thừa, sửa phần làm sai.` | Đọc toàn bộ `ex07/app` ở chế độ chỉ đọc (`change-request.md`, `agent-report.md`, `change.diff`, `AGENTS.md`, `server/index.js`, `src/MyBookingsView.jsx`, `tests/*`), dự thảo checklist 5 nhóm (2 câu/nhóm, đều có cách kiểm) và lập kế hoạch 5 bước kèm xác nhận trước khi sửa file. | Đối chiếu trực tiếp từng phát hiện với mã nguồn thật và quy tắc trong `AGENTS.md` trước khi gõ `bắt đầu`. |
| 2 | `bắt đầu` → (Khởi tạo mốc Git + soạn `docs/reviews/review-checklist.md` + giao review ở hội thoại mới cho `web-code-reviewer` ở chế độ chỉ đọc, không sửa file) | Tạo commit mốc `chore: starting point` (`d12d968`), soạn `docs/reviews/review-checklist.md`; phiên review độc lập (`web-code-reviewer`) trả về báo cáo 6 phát hiện và phán quyết `CHANGES REQUESTED`, chỉ rõ 2 lỗi làm thừa (`DELETE /api/bookings/:id`, nút `Xóa`) và lỗi làm sai (`useMemo` thiếu `bookings`, thiếu empty state, thiếu test). | Đọc đối chiếu kết quả review với `docs/change.diff`, kiểm tra `git status` xác nhận phiên review không sửa bất kỳ file nào, chạy `curl` trực tiếp trước khi sửa (`evidence/03-before-fix-api-check.txt`) xác nhận `DELETE /api/bookings/3` xóa mất lịch của `Hà`. |
| 3 | (Gỡ phần làm thừa, sửa phần làm sai, bổ sung test và kiểm chứng lại qua `npm test`, `npm run build`, `curl`, review độc lập và security audit) | Gỡ `DELETE /api/bookings/:id` ở `server/index.js`, gỡ `handleDelete` + nút `Xóa` ở `src/MyBookingsView.jsx`, sửa logic lọc bằng `src/bookingFilter.js` (`filterBookingsByStatus(bookings, statusFilter)`), thêm thông báo rỗng khi `visibleBookings.length === 0`, bổ sung `tests/booking-filter.test.js` và test chặn `DELETE` trong `tests/safety.api.test.js`. | Chạy `npm test` (31/31 pass), `npm run build` (pass), gọi `curl` xác nhận `DELETE /api/bookings/1` trả `404` và `PATCH /api/bookings/1/cancel` đổi `status` sang `cancelled` mà không xóa dòng (`evidence/04-*`, `evidence/05-*`), đối chiếu `git diff` (`evidence/06-git-diff-fix.txt`) và nhận kết quả kiểm tra độc lập từ `web-code-reviewer` & `web-security-reviewer`. |

## 2. Một chỗ agent làm lệch hoặc làm thiếu

- **Lệch gì:**
  1. **Từ agent ban đầu của dự án (`docs/agent-report.md`):** Tự ý thêm tính năng xóa cứng (`DELETE /api/bookings/:id` + nút `Xóa`) trái yêu cầu *"Không đổi gì khác"* và vi phạm `AGENTS.md` mục 7, nhưng không ghi trong báo cáo; đồng thời viết sai dependency `useMemo([statusFilter, loading])` làm bộ lọc không cập nhật sau khi hủy lịch.
  2. **Trong quá trình làm bài:**
     - Ở phiên review độc lập lần 1, `web-code-reviewer` chỉ liệt kê `tests/date.test.js` mà chưa đọc `tests/booking.api.test.js` và `tests/safety.api.test.js` (dù nhận định *"không có test mới nào trong `change.diff`"* là đúng).
     - Lần chạy kiểm chứng `curl.exe` đầu tiên sau khi sửa bị lỗi escape dấu ngoặc kép JSON trên PowerShell 5.1 khiến `PATCH /api/bookings/1/cancel` trả `400 Bad Request` thay vì `200`.
     - Tác vụ mở trình duyệt tự động (`chrome_devtools` MCP) không kết nối được do máy chưa bật `DevToolsActivePort` của Chrome.
- **Phát hiện bằng cách nào:**
  - So sánh trực tiếp `docs/agent-report.md` với `docs/change.diff` và đọc kết quả chạy `npm test` thực tế (`27` test trong 3 suite: `Booking API`, `date helpers`, `Booking API safety`).
  - Đọc kỹ đầu ra của lệnh `curl.exe` trong `evidence/05-after-fix-api-check.txt` và log phản hồi từ subagent `browser`.
- **Đã xử lý và kiểm lại ra sao:**
  - Gỡ toàn bộ phần làm thừa và sửa toàn bộ phần làm sai trong `server/index.js` và `src/MyBookingsView.jsx`.
  - Sửa lệnh `curl.exe` dùng `--data-binary "@-"` để gửi JSON chuẩn, chạy lại xác nhận `PATCH /api/bookings/1/cancel` trả `200 OK` và bản ghi `id=1` giữ nguyên trong DB với `status: "cancelled"` (`evidence/05-after-fix-api-check.txt`).
  - Bổ sung unit test `tests/booking-filter.test.js` kiểm tra lọc trạng thái ngay sau khi hủy và kiểm tra tĩnh `MyBookingsView.jsx`, chạy `npm test` (31/31 pass) và `npm run build` (thành công), đồng thời ghi rõ lưu ý kiểm tra trực quan trình duyệt trên máy người dùng.

