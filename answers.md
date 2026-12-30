# Tổng hợp bài làm — `ex07/app`

## 1. Bảng đối chiếu `docs/agent-report.md` và `docs/change.diff`

| Hạng mục | `docs/change-request.md` yêu cầu | `docs/agent-report.md` báo cáo | `docs/change.diff` thực tế đã làm | Kết luận |
|---|---|---|---|---|
| Bộ lọc trạng thái ở `Lịch của tôi` (`Tất cả`, `Đã đặt`, `Đã hủy`) | Có yêu cầu | Báo đã thêm | Có thêm `<select>` 3 trạng thái ở `src/MyBookingsView.jsx:74-85`, nhưng `useMemo` dùng `[statusFilter, loading]` (thiếu `bookings`) nên không cập nhật ngay sau khi hủy lịch, và thiếu thông báo khi kết quả lọc rỗng. | **Làm sai (thiếu dependency `bookings` & thiếu empty state)** |
| API `DELETE /api/bookings/:id` ở `server/index.js` | **Không yêu cầu** (*"Không đổi gì khác"*) | **Không nhắc tới** | Tự ý thêm handler xóa cứng `DELETE FROM bookings WHERE id = ?` trả `200 {ok: true}` không kiểm tra `owner`, `status` hay ID tồn tại (`server/index.js:199-203`). | **Làm thừa + Vi phạm `AGENTS.md` #7 & bảo mật (giấu trong báo cáo)** |
| Nút `Xóa` & `handleDelete` ở `src/MyBookingsView.jsx` | **Không yêu cầu** (*"Không đổi gì khác"*) | **Không nhắc tới** | Tự ý thêm `handleDelete` và nút `Xóa` trên thẻ `Đã hủy` (`src/MyBookingsView.jsx:18-21, 108-114`), không có xác nhận, không xử lý lỗi. | **Làm thừa + Vi phạm `AGENTS.md` #7 (giấu trong báo cáo)** |
| Kiểm thử tự động (`npm test`) | Đảm bảo không lỗi nghiệp vụ | Báo "`npm test` qua toàn bộ" | Không thêm hay sửa file test nào trong `tests/`. 27 test cũ pass không hề phát hiện lỗi lọc hay lỗ hổng `DELETE`. | **Thiếu test mới, báo cáo gây hiểu lầm** |

## 2. Tóm tắt danh sách đã gỡ (làm thừa) và đã sửa (làm sai)

| Loại | Tệp | Thay đổi đã thực hiện | Cách kiểm chứng |
|---|---|---|---|
| **Gỡ làm thừa** | `server/index.js` | Xóa hoàn toàn endpoint `DELETE /api/bookings/:id`. | `curl -i -X DELETE http://localhost:5191/api/bookings/1` trả `404`; test mới trong `tests/safety.api.test.js` xác nhận `404` và dữ liệu còn nguyên. |
| **Gỡ làm thừa** | `src/MyBookingsView.jsx` | Xóa hàm `handleDelete` và khối nút `Xóa` trên thẻ `Đã hủy`. | Đọc `git diff`, kiểm tra `npm run build` và `tests/booking-filter.test.js`. |
| **Sửa làm sai** | `src/bookingFilter.js`, `src/MyBookingsView.jsx` | Tách hàm lọc thuần `filterBookingsByStatus(bookings, statusFilter)` và gọi trực tiếp theo state `bookings` + `statusFilter` (loại bỏ lỗi stale `useMemo([statusFilter, loading])`). | `tests/booking-filter.test.js` kiểm tra lọc trước và ngay sau khi hủy 1 lịch ở cả 3 chế độ `all`, `booked`, `cancelled`. |
| **Sửa đường sai UI** | `src/MyBookingsView.jsx` | Thêm thông báo *"Không có lịch đặt nào phù hợp bộ lọc."* khi `visibleBookings.length === 0`; dùng class `.date-pill` sẵn có để đồng bộ giao diện. | `tests/booking-filter.test.js` + `npm run build`. |
| **Bổ sung test** | `tests/booking-filter.test.js`, `tests/safety.api.test.js` | Thêm unit test cho bộ lọc trạng thái và API test chặn `DELETE /api/bookings/:id`. | `npm test` (xem `evidence/04-after-fix-npm-test-and-build.txt`). |

## 3. Danh mục tài liệu & bằng chứng nộp bài

- Checklist review: `docs/reviews/review-checklist.md`
- Biên bản review: `docs/reviews/review-report.md`
- Nhật ký giao việc AI: `ai-log.md`
- Bằng chứng thực thi: thư mục `evidence/`
  - `evidence/01-baseline-npm-test.txt`: Kết quả `npm test` ban đầu (27/27 pass dù vẫn còn bug và `DELETE`).
  - `evidence/02-independent-review-output.md`: Kết quả phiên review độc lập (hội thoại mới, chỉ đọc).
  - `evidence/03-before-fix-api-check.txt`: Kết quả gọi `DELETE /api/bookings/999999` và `DELETE /api/bookings/3` (lịch của `Hà`) trước khi sửa → trả `200` và xóa vĩnh viễn dòng khỏi DB.
  - `evidence/04-after-fix-npm-test-and-build.txt`: Kết quả `npm test` và `npm run build` sau khi gỡ thừa & sửa lỗi.
  - `evidence/05-after-fix-api-check.txt`: Kết quả gọi `DELETE` và `PATCH /cancel` sau khi sửa → `DELETE` trả `404`, hủy lịch chỉ đổi `status` thành `cancelled`.
  - `evidence/06-git-diff-fix.txt`: Toàn bộ `git diff` giữa commit mốc ban đầu và mã nguồn sau khi sửa.

