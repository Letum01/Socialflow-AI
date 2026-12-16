# USER TRAINING GUIDE — HƯỚNG DẪN SỬ DỤNG SOCIALFLOW AI

Tài liệu này hướng dẫn người dùng cuối (nhân viên cửa hàng giày dép) sử dụng hệ thống SocialFlow AI.

## 1. Đăng nhập và Dashboard

### 1.1 Đăng nhập
1. Truy cập https://app.socialflow.ai (hoặc http://localhost:3000 trong môi trường phát triển)
2. Nhập email và mật khẩu
3. Chọn workspace nếu có nhiều cửa hàng

### 1.2 Dashboard chính
Sau khi đăng nhập, bạn sẽ thấy dashboard tổng quan với:
- Thẻ thống kê: tổng số bài viết, số bài đã đăng, số bài chờ duyệt
- Danh sách bài viết gần đây
- Thông báo mới nhất

## 2. Quản lý workspace (Chỉ Owner/Admin)

### 2.1 Tạo workspace
1. Vào mục "Cửa hàng" > "Tạo cửa hàng mới"
2. Nhập tên cửa hàng, slug, mô tả, ngành, khách hàng mục tiêu, giọng nói thương hiệu
3. Nhấn "Tạo"

### 2.2 Quản lý thành viên
1. Vào mục "Cửa hàng" > "Thành viên"
2. Nhấn "Thêm thành viên", nhập email và chọn vai trò
3. Vai trò có sẵn: Owner, Admin, Editor, Viewer

## 3. Quản lý sản phẩm và Media

### 3.1 Tạo danh mục
1. Vào mục "Sản phẩm" > "Danh mục" > "Thêm mới"
2. Nhập tên danh mục (ví dụ: "Giày dép nam")
3. Nhấn "Lưu"

### 3.2 Tạo sản phẩm
1. Vào mục "Sản phẩm" > "Sản phẩm" > "Thêm mới"
2. Nhập SKU, tên, mô tả, giá bán, số lượng tồn kho
3. Chọn danh mục
4. Nhấn "Lưu"

### 3.3 Upload ảnh sản phẩm
1. Vào mục "Media Library"
2. Kéo thả hoặc chọn ảnh từ máy tính
3. Ảnh sẽ được lưu và có sẵn để chọn khi tạo bài viết

## 4. Kết nối tài khoản mạng xã hội

### 4.1 Kết nối Threads
1. Vào mục "Mạng xã hội" > "Kết nối mới"
2. Chọn nền tảng "Threads"
3. Nhập Access Token từ Meta Developer Dashboard
4. Nhấn "Kết nối"
5. Kiểm tra trạng thái "Kích hoạt"

### 4.2 Kết nối Facebook Page
1. Chọn nền tảng "Facebook"
2. Nhập Page Access Token
3. Nhấn "Kết nối"

### 4.3 Kết nối Instagram
1. Chọn nền tảng "Instagram"
2. Nhập Instagram Access Token
3. Lưu ý: Instagram yêu cầu phải có ảnh khi đăng bài

### 4.4 Kiểm tra kết nối
1. Nhấn nút "Kiểm tra" bên cạnh từng tài khoản
2. Hệ thống sẽ xác thực token còn hiệu lực hay không

## 5. Tạo và quản lý bài viết

### 5.1 Tạo bài viết mới
1. Vào mục "Bài viết" > "Tạo mới"
2. Nhập tiêu đề (tùy chọn) và nội dung
3. Chọn trạng thái: Bản nháp / Chờ duyệt / Đã duyệt / Lên lịch
4. Thêm nền tảng mục tiêu (Threads, Facebook, Instagram)
5. Đối với mỗi nền tảng, chọn tài khoản, nhập caption, chọn ảnh (nếu có)
6. Đặt thời gian đăng (nếu muốn lên lịch)
7. Nhấn "Tạo bài viết"

### 5.2 Duyệt bài viết (Chỉ Owner/Admin)
1. Vào mục "Bài viết" > "Chờ duyệt"
2. Xem nội dung bài viết
3. Nhấn "Duyệt" hoặc "Từ chối"

### 5.3 Lên lịch đăng
1. Trong form tạo bài, chọn "Lên lịch"
2. Nhập ngày giờ đăng
3. Hệ thống sẽ tự động đăng vào đúng giờ

### 5.4 Hủy lịch đăng
1. Vào danh sách bài viết
2. Tìm bài có trạng thái "Lên lịch" hoặc "Đã duyệt"
3. Nhấn "Hủy"

## 6. Lịch đăng bài (Calendar)

### 6.1 Xem calendar
1. Vào mục "Lịch đăng"
2. Xem calendar tháng hiện tại
3. Các ngày có bài sẽ hiển thị badge số lượng

### 6.2 Xem danh sách
1. Chuyển sang tab "Danh sách"
2. Xem chi tiết từng bài: ngày giờ, tiêu đề, trạng thái, nền tảng

## 7. AI Content Studio

### 7.1 Sinh caption
1. Vào mục "AI Studio" > "Tạo nội dung"
2. Chọn loại nội dung: Caption / Mô tả sản phẩm / Nội dung quảng cáo / Hashtags
3. Nhập prompt hoặc chọn mẫu có sẵn
4. Chọn giọng nói (thân thiện, năng động, xa xỉ...)
5. Nhấn "Tạo"
6. AI sẽ sinh nội dung, bạn có thể chỉnh sửa trước khi dùng

### 7.2 Tạo batch
1. Chọn "Tạo nhiều cùng lúc"
2. Nhập nhiều prompt khác nhau
3. AI sẽ sinh tất cả cùng lúc
4. Chọn nội dung tốt nhất để dùng

## 8. Chiến dịch

### 8.1 Tạo chiến dịch
1. Vào mục "Chiến dịch" > "Tạo mới"
2. Nhập tên, mô tả, mục tiêu, ngày bắt đầu/kết thúc
3. Nhấn "Tạo"

### 8.2 Gán bài viết vào chiến dịch
1. Trong chi tiết chiến dịch, nhấn "Thêm bài viết"
2. Chọn bài viết đã tạo
3. Bài viết sẽ hiển thị trong chiến dịch

### 8.3 Kích hoạt/Tạm dừng
1. Trong danh sách chiến dịch, nhấn "Kích hoạt" hoặc "Tạm dừng"

## 9. Analytics & Thông báo

### 9.1 Xem thống kê
1. Vào mục "Báo cáo" > "Tổng quan"
2. Xem tổng lượt xem, tương tác, thích, bình luận, chia sẻ
3. Lọc theo nền tảng, khoảng thời gian

### 9.2 Xem thông báo
1. Vào mục "Thông báo" (chuông thông báo ở góc trên phải)
2. Xem danh sách thông báo mới
3. Nhấn để đánh dấu đã đọc

## 10. Mẹo sử dụng

| Mẹo | Chi tiết |
|-----|----------|
| Instagram bắt buộc ảnh | Không thể đăng văn bản thuần trên Instagram |
| Token hết hạn | Nếu đăng thất bại, hãy làm mới token trong mục Mạng xã hội |
| Lên lịch trước | Đăng bài sớm nhất 15 phút trước giờ mong muốn |
| Xem lại trước khi duyệt | Luôn xem lại nội dung và ảnh trước khi nhấn duyệt |
| Sử dụng template AI | Tiết kiệm thời gian viết caption bằng mẫu có sẵn |

## 11. Hỗ trợ

Nếu gặp vấn đề, vui lòng liên hệ:
- Email: support@socialflow.ai
- Hotline: 0901-234-567
- Thời gian làm việc: 8:00 - 17:30 (Thứ 2 - Thứ 6)
