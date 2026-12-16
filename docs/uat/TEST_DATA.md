# TEST DATA — DỮ LIỆU TEST UAT

Dữ liệu dưới đây được sử dụng để kiểm thử UAT với cửa hàng giày dép thực tế.

## 1. Workspace mẫu

```sql
-- Tạo workspace cho cửa hàng giày dép
INSERT INTO workspaces (name, slug, description, industry, target_customers, brand_voice, owner_id)
VALUES (
  'Shop Giày Dép Crocs',
  'shop-crocs',
  'Cửa hàng bán giày dép Crocs chính hãng',
  'Giày dép',
  'Thanh niên tuổi trẻ, yêu thích thời trang thoải mái',
  'Thân thiện, năng động, hiện đại',
  '00000000-0000-0000-0000-000000000001'
);
```

## 2. Thành viên mẫu

| Tên | Email | Vai trò | Mục đích |
|-----|-------|---------|----------|
| Nguyễn Văn A | owner@shopcrocs.vn | owner | Quản lý toàn hệ thống |
| Trần Thị B | editor@shopcrocs.vn | editor | Tạo và duyệt bài viết |
| Lê Văn C | viewer@shopcrocs.vn | viewer | Chỉ xem báo cáo |

## 3. Sản phẩm mẫu

| Tên | SKU | Giá | Tồn kho | Danh mục |
|-----|-----|-----|---------|----------|
| Giày Crocs Classic Clog - Đen | CROCS-001 | 450.000 | 50 | Giày dép nam |
| Giày Crocs Classic Clog - Trắng | CROCS-002 | 450.000 | 45 | Giày dép nữ |
| Giày Crocs Literider - Xanh | CROCS-003 | 550.000 | 30 | Giày thể thao |

## 4. Tài khoản mạng xã hội mẫu

| Platform | Tên hiển thị | Tên người dùng | Mục đích |
|----------|--------------|----------------|----------|
| Threads | Shop Crocs | @shopcrocs | Đăng bài văn bản + ảnh |
| Facebook | Shop Giày Dép Crocs | @shopcrocs.fb | Đăng bài lên Page |
| Instagram | shop.crocs.vn | @shop.crocs.vn | Đăng ảnh sản phẩm |

## 5. Bài viết mẫu

### Bài 1: Ra mắt sản phẩm mới
- **Tiêu đề**: Giày Crocs mới đã đến shop!
- **Nội dung**: Chào mừng mùa xuân với dòng giày Crocs Classic Clog mới nhất.
- **Caption Threads**: 👟 Giày Crocs mới đã đến! Thoải mái, thời trang, đi đâu cũng nổi bật. #Crocs #GiayDep
- **Caption Facebook**: 👟 Giày Crocs Classic Clog mới đã về shop! Chất lượng chính hãng, giá chỉ 450.000đ. Liên hệ ngay!
- **Caption Instagram**: New Crocs arrival! ✨ Comfortable & stylish. #crocs #shoes #fashion

### Bài 2: Khuyến mãi Giáng sinh
- **Tiêu đề**: Giảm giá Giáng sinh 20%
- **Nội dung**: Giảm giá sốc 20% cho tất cả sản phẩm Crocs trong tháng 12.
- **Caption Threads**: 🎄 Giáng sinh sớm đến với giảm giá 20% toàn bộ shop! #GiangSinh #GiamGia
- **Caption Instagram**: 🎄 Christmas sale! 20% OFF all Crocs. Shop now! #christmas #crocssale

## 6. Lên lịch đăng mẫu

| Bài | Ngày | Giờ | Nền tảng |
|-----|------|-----|----------|
| Bài 1 | Hôm nay | 10:00 | Threads, Facebook, Instagram |
| Bài 2 | Ngày mai | 14:00 | Facebook, Instagram |

## 7. Dữ liệu analytics mẫu (để test dashboard)

| Bài | Lượt xem | Tương tác | Thích | Bình luận | Chia sẻ |
|-----|----------|-----------|-------|-----------|---------|
| Bài 1 | 1,250 | 85 | 60 | 15 | 10 |
| Bài 2 | 980 | 62 | 45 | 12 | 5 |
