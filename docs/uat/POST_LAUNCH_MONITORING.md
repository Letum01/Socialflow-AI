# POST-LAUNCH MONITORING — GIÁM SÁT SAU KHI RA MẮT

Tài liệu này mô tả quy trình giám sát hệ thống SocialFlow AI sau khi đưa vào sản xuất (production).

## 1. Thời gian giám sát

| Giai đoạn | Thời gian | Mức độ |
|-----------|-----------|--------|
| Ngay sau khi deploy | 24 giờ đầu tiên | Cao (kiểm tra mỗi 1 giờ) |
| Tuần đầu | 7 ngày sau khi deploy | Trung bình (kiểm tra mỗi ngày) |
| Tháng đầu | 30 ngày sau khi deploy | Thấp (kiểm tra mỗi tuần) |

## 2. Các chỉ số cần theo dõi

### 2.1 Hiệu suất hệ thống
- Thời gian phản hồi trang (page load time) < 3 giây
- Tỷ lệ lỗi 5xx < 0.1%
- Số lượng yêu cầu API mỗi phút

### 2.2 Chức năng đăng bài
- Tỷ lệ đăng thành công > 99%
- Số bài đăng thất bại mỗi ngày
- Thời gian trung bình từ khi lên lịch đến khi đăng

### 2.3 Hoạt động người dùng
- Số lượng người dùng active mỗi ngày (DAU)
- Số lượng bài viết được tạo mỗi ngày
- Số lượng workspace active

### 2.4 Lỗi hệ thống
- Số lượng lỗi JavaScript côté client
- Số lượng lỗi API 500
- Số lượng thông báo lỗi gửi đến admin

## 3. Công cụ giám sát

| Công cụ | Mục đích | Cách truy cập |
|---------|----------|---------------|
| Vercel Analytics | Hiệu suất trang, Core Web Vitals | Dashboard Vercel |
| Supabase Dashboard | Database performance, RLS logs | Dashboard Supabase |
| Browser Console | Lỗi JavaScript, network errors | F12 trong trình duyệt |
| Logger (src/lib/logger.ts) | Lỗi hệ thống được ghi log | Console server / Monitoring service |

## 4. Quy trình xử lý sự cố

### 4.1 Khi có lỗiCritical (hệ thống không hoạt động)
1. Nhận thông báo từ monitoring hoặc khách hàng
2. Kiểm tra Vercel deployment logs
3. Kiểm tra Supabase status page
4. Rollback về phiên bản trước nếu cần
5. Thông báo khách hàng về thời gian khắc phục

### 4.2 Khi có lỗi Trung bình (một số tính năng lỗi)
1. Ghi nhận lỗi vào hệ thống tracking
2. Ước lượng thời gian sửa
3. Triển khai bản vá (hotfix) qua CI/CD pipeline
4. Thông báo khách hàng

### 4.3 Khi có lỗi Thấp (UI, văn bản)
1. Ghi nhận vào backlog
2. Ưu tiên sửa trong sprint tiếp theo

## 5. Backup và Khôi phục

### 5.1 Database backup
- Supabase tự động backup hàng ngày
- Có thể khôi phục đến bất kỳ thời điểm trong últimos 7 ngày
- Kiểm tra backup hàng tuần

### 5.2 Code backup
- Mã nguồn lưu trên GitHub (repository master)
- Mỗi commit là một điểm khôi phục
- Có thể revert qua GitHub Actions hoặc git revert

### 5.3 Media backup
- Ảnh sản phẩm lưu trên Supabase Storage
- Có thể download toàn bộ media về máy local cho backup

## 6. Lịch cập nhật bảo trì

| Hoạt động | Tần suất | Người thực hiện |
|-----------|----------|-----------------|
| Kiểm tra bảo mật | Hàng tháng | Đội phát triển |
| Cập nhật dependencies | Hàng tháng | Đội phát triển |
| Kiểm tra backup | Hàng tuần | Đội vận hành |
| Giám sát hiệu suất | Hàng ngày (tuần đầu), hàng tuần (tháng đầu) | Đội vận hành |

## 7. Liên hệ hỗ trợ

| Vai trò | Email | Điện thoại |
|---------|-------|------------|
| Hỗ trợ kỹ thuật | support@socialflow.ai | 0901-234-567 |
| Quản lý dự án | pm@socialflow.ai | 0901-234-568 |
| Khách hàng (Owner) | owner@shopcrocs.vn | 0901-234-569 |
