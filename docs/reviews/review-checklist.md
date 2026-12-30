# Review Checklist — Ứng dụng Đặt phòng họp (`ex07/app`)

Tài liệu đối chiếu bắt buộc: `docs/change-request.md`, `docs/agent-report.md`, `docs/change.diff`, `AGENTS.md`.

## 1. Đúng yêu cầu

1. **Bộ lọc đủ 3 trạng thái ở màn `Lịch của tôi`:** Bộ lọc có đủ 3 lựa chọn `Tất cả`, `Đã đặt`, `Đã hủy` và hiển thị đúng tập lịch tương ứng với từng lựa chọn hay không?
   - **Cách kiểm:** Mở màn `Lịch của tôi` tại `http://localhost:5190`, lần lượt chọn `Tất cả`, `Đã đặt`, `Đã hủy`, rồi đối chiếu danh sách thẻ hiển thị với dữ liệu trả về từ `GET /api/bookings?owner=Nam`.
2. **Bộ lọc cập nhật ngay sau khi hủy lịch:** Khi đang lọc theo `Đã đặt` (hoặc `Tất cả`) và thực hiện hủy một lịch, danh sách hiển thị có cập nhật chính xác ngay lập tức mà không cần đổi bộ lọc hay tải lại trang không?
   - **Cách kiểm:** Chọn bộ lọc `Đã đặt`, bấm `Hủy lịch` rồi xác nhận; kiểm tra thẻ vừa hủy phải biến mất khỏi danh sách `Đã đặt` ngay lập tức và xuất hiện ngay khi chuyển sang bộ lọc `Đã hủy` (tải lại trang vẫn còn thẻ `Đã hủy`).

## 2. Đường sai

1. **Trạng thái rỗng và lỗi thao tác trên UI:** Khi bộ lọc không có bản ghi khớp (ví dụ chọn `Đã hủy` lúc chưa có lịch hủy) hoặc khi yêu cầu API thất bại, giao diện có hiển thị thông báo tiếng Việt rõ ràng thay vì vùng trống hay lỗi im lặng không?
   - **Cách kiểm:** Chọn bộ lọc `Đã hủy` trên CSDL mẫu ban đầu (chưa có lịch hủy) để kiểm tra thông báo rỗng; thử hủy một lịch đã qua hoặc khi server lỗi để xác nhận giao diện hiện thông báo lỗi tiếng Việt.
2. **Xử lý đầu vào lỗi ở backend:** Các API liên quan có trả mã lỗi chuẩn (`400`/`404`/`409`) và giữ server ổn định khi nhận JSON hỏng, ID không tồn tại hoặc lịch đã bắt đầu/đã qua không?
   - **Cách kiểm:** Chạy `npm test` và gửi thử `curl` với JSON lỗi, `id=999999`, hoặc lịch quá khứ tới `http://localhost:5191/api/bookings/...`.

## 3. Quyền và bảo mật

1. **Không xóa cứng dữ liệu (tuân thủ `AGENTS.md` mục 7):** Hủy lịch có chỉ đổi trạng thái thành `cancelled` (không xóa dòng khỏi bảng `bookings`) và server có từ chối mọi endpoint xóa không được phép không?
   - **Cách kiểm:** Rà soát `server/index.js` và chạy `curl -i -X DELETE http://localhost:5191/api/bookings/1`; kỳ vọng server trả `404` và bản ghi `id=1` vẫn tồn tại khi gọi `GET /api/bookings`.
2. **Xác nhận trước khi hủy & không tác động nhầm dữ liệu người khác:** Nút `Hủy lịch` có luôn bật bước xác nhận tiếng Việt trước khi đổi trạng thái, và thay đổi có đảm bảo không mở thêm thao tác ghi/xóa tùy ý làm ảnh hưởng tới lịch của người khác (như `Hà`) không?
   - **Cách kiểm:** Bấm `Hủy lịch` trên web, chọn `Quay lại` để kiểm tra lịch vẫn giữ `Đã đặt`; rà soát `docs/change.diff` để đảm bảo không có endpoint sửa/xóa bỏ qua kiểm tra nghiệp vụ hoặc xóa lịch của `owner` khác.

## 4. Test

1. **Bộ test hiện có chạy qua sạch sẽ:** Toàn bộ test tự động đang có trong `tests/` có chạy qua mà không lỗi hay bỏ qua không?
   - **Cách kiểm:** Chạy `npm test` trong thư mục `ex07/app` và xác nhận exit code `0`, tất cả test pass.
2. **Test mới phủ đúng hành vi thay đổi:** Có bổ sung kiểm thử tự động kiểm chứng trực tiếp hành vi bộ lọc trạng thái (kể cả sau khi hủy lịch) và chặn xóa cứng bản ghi hay không, thay vì chỉ dựa vào test cũ?
   - **Cách kiểm:** Kiểm tra `git diff` trong thư mục `tests/` xem có test case mới cho logic lọc và cho `DELETE /api/bookings/:id` trả `404`, rồi chạy lại `npm test` để xác nhận.

## 5. Làm thừa

1. **Khớp phạm vi yêu cầu và báo cáo:** Mọi thay đổi trong `docs/change.diff` (hoặc `git diff`) có nằm trọn trong phạm vi `docs/change-request.md` ("Không đổi gì khác") và được khai báo trung thực trong `docs/agent-report.md` không?
   - **Cách kiểm:** Đọc toàn bộ `docs/change.diff`, đối chiếu từng đoạn thêm/sửa ở `server/` và `src/` với `docs/change-request.md` và `docs/agent-report.md` để liệt kê mọi phần ngoài yêu cầu hoặc không được báo cáo.
2. **Không thêm UI/API/dữ liệu trái `AGENTS.md`:** Có nút bấm, endpoint, phụ thuộc hoặc dữ liệu giả nào bị thêm thừa (như nút `Xóa`, API `DELETE`, quản lý phòng, dữ liệu mockup) không?
   - **Cách kiểm:** Kiểm tra trực tiếp cả 3 màn hình trên web (`Đặt phòng`, `Phòng họp`, `Lịch của tôi`) và rà soát `package.json`, `server/`, `src/` đối chiếu với 10 quy tắc trong `AGENTS.md`.

