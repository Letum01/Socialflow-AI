# ROADMAP — SOCIALFLOW AI

## Tổng quan

Roadmap chia thành 12 Task, thực hiện tuần tự. Mỗi Task chỉ được đánh dấu DONE khi đáp ứng đầy đủ tiêu chí nghiệm thu trong master prompt.

## Danh sách Task

| Task | Tên | Trạng thái | Mô tả |
|------|-----|-----------|-------|
| Task 0 | Baseline Audit | ✅ Đã hoàn thành | Kiểm tra cấu trúc dự án, dependencies, môi trường. Tạo tài liệu ROADMAP, PROGRESS, LEARNING. |
| Task 1 | Project Foundation | ✅ Đã hoàn thành | Chuẩn hóa cấu trúc, UI System, Sidebar, Header, Dashboard Layout, Dark Mode, Responsive. |
| Task 2 | Supabase Foundation | ✅ Đã hoàn thành | Kết nối Supabase, migrations, Authentication, Authorization, Workspace Management, RLS. |
| Task 3 | Product và Media | ✅ Đã hoàn thành | CRUD danh mục, CRUD sản phẩm, thuộc tính động, Product Variants, Media Library, Upload ảnh. |
| Task 4 | Threads Vertical Slice | ✅ Đã hoàn thành | Threads Adapter, kiểm tra kết nối, tạo bài văn bản, preview, duyệt, đăng thủ công, lưu trạng thái, đăng ảnh, xử lý lỗi, viết test. |
| Task 5 | Facebook và Instagram | ✅ Đã hoàn thành | Kiểm chứng quyền API, Facebook Adapter, Instagram Adapter, OAuth, nhiều tài khoản, Publish Content, kiểm thử. |
| Task 6 | AI Content Studio | ✅ Đã hoàn thành | AI Provider Interface, Gemini Integration, Prompt Templates, Structured Output, Generate Content, Batch, Chỉnh sửa, Kiểm tra dữ liệu AI. |
| Task 7 | Post Management và Calendar | ⚠️ Một phần | Backend (post.service, API routes) đã có; cần thêm Calendar view UI. |
| Task 8 | Automation Engine | ✅ Đã hoàn thành | Persistent Job Queue, Scheduler, Background Worker, Retry, Idempotency, Rate Limit, Publish Logs, Recovery. |
| Task 9 | Campaign Management | ✅ Đã hoàn thành | Tạo chiến dịch, AI lên kế hoạch, Batch Content, Batch Approval, Batch Scheduling. |
| Task 10 | Analytics và Notification | ✅ Đã hoàn thành | Thu thập dữ liệu, Dashboard thống kê, Biểu đồ, Notifications, Activity Logs. |
| Task 11 | Production Readiness | ⏳ Chưa bắt đầu | Security Audit, Performance Audit, Database Audit, Error Handling, Accessibility, Automated Testing, CI/CD, Cloud Deployment, Backup, Monitoring. |
| Task 12 | Business Acceptance | ⏳ Chưa bắt đầu | Kiểm thử toàn bộ quy trình với cửa hàng giày dép thực tế. |

## Tiêu chí nghiệm thu từng Task

Xem chi tiết trong mục 15 của master prompt.

## Lưu ý

- Không tự ý thay đổi thứ tự Task.
- Không phát triển nhiều Task lớn cùng lúc.
- Sau mỗi Task: chạy lint, type checking, test, build.
- Không dùng mock data để báo tính năng production hoàn thành.