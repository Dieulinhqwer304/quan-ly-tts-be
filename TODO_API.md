# 📋 DANH SÁCH API CẦN CHO FRONTEND (API TODO)

Dưới đây là danh sách các API quan trọng cần được gọi từ phía Frontend để hoàn thiện quy trình nghiệp vụ theo tài liệu `NỘI DUNG.md`.

## 🤝 1. MODULE TUYỂN DỤNG (RECRUITMENT)

- [x] **Sàng lọc hồ sơ (CV Screening)**:
  - `PATCH /candidates/:id`: **(ĐÃ CÓ)** Cập nhật trạng thái (`CV_SCREENED`, `REJECTED`).
- [x] **Quản lý Phỏng vấn (Interview)**:
  - `POST /interviews`: **(ĐÃ CÓ)** Lên lịch phỏng vấn mới.
  - `PATCH /interviews/:id`: **(ĐÃ CÓ)** Cập nhật kết quả phỏng vấn + Ghi chú.
- [x] **Chuyển đổi thực tập sinh (Conversion)**:
  - `POST /candidates/:id/convert-to-intern`: **(ĐÃ CÓ)** Chuyển ứng viên trúng tuyển thành Intern & tạo User tự động.
- [x] **Onboarding Step**:
  - `PATCH /onboarding-steps/:id/status`: **(ĐÃ CÓ)** Đánh dấu hoàn thành các bước chuẩn bị (Cấp máy tính, setup email...).

## 📖 2. MODULE ĐÀO TẠO (TRAINING)

- [x] **Học tập & Tài liệu**:
  - `GET /training-content/contents/:moduleId`: **(ĐÃ CÓ)** Lấy danh sách video/PDF theo module.
- [x] **Làm bài Kiểm tra (Quiz)**:
  - `POST /training-content/quizzes/submit`: **(ĐÃ CÓ)** Nộp bài trắc nghiệm và nhận kết quả điểm/pass/fail ngay lập tức.
- [x] **Theo dõi Tiến độ**:
  - `GET /interns/me/progress`: **(ĐÃ CÓ)** Lấy thông tin lộ trình học hiện tại và % hoàn thành (Dành cho TTS).

## 🛠️ 3. QUẢN LÝ NHIỆM VỤ (TASK MANAGEMENT)

- [x] **Luồng Task của Intern**:
  - `PATCH /tasks/:id/status`: **(ĐÃ CÓ)** Thực tập sinh cập nhật `IN_PROGRESS` -> `UNDER_REVIEW`.
- [x] **Mentor Review**:
  - `PATCH /tasks/:id/status`: **(ĐÃ CÓ)** Mentor cập nhật `COMPLETED` hoặc `NEED_REWORK`.
  - `POST /tasks/:id/comments`: **(ĐÃ CÓ)** Gửi nhận xét và thảo luận trực tiếp trên task.

## 📊 4. ĐÁNH GIÁ & KẾT THÚC (EVALUATION)

- [x] **Đánh giá định kỳ**:
  - `POST /evaluations`: **(ĐÃ CÓ)** Mentor tạo phiếu đánh giá thái độ/chuyên môn.
- [x] **Quyết định cuối cùng**:
  - `PATCH /evaluations/:id`: **(ĐÃ CÓ)** Chốt kết quả (Lên chính thức/Gia hạn/Kết thúc).

## 📁 5. LƯU TRỮ (STORAGE)

- [x] **Tải lên tài liệu/CV**:
  - `POST /storage/upload`: **(ĐÃ CÓ)** Tải file lên hệ thống MinIO.
  - `GET /storage/url/:fileName`: **(ĐÃ CÓ)** Lấy link xem file (có thời hạn).

---

_Ghi chú: Tất cả các API nghiệp vụ quan trọng đã được triển khai logic hoàn chỉnh ở Backend. Các bạn Frontend có thể yên tâm sử dụng theo tài liệu Swagger nhé! 🚀🏆_
