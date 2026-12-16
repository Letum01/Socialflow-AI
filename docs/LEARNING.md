# LEARNING — SOCIALFLOW AI

Tài liệu này ghi lại kiến thức lập trình cần nắm cho từng Task, hướng dẫn sinh viên CNTT hiểu và tự phát triển dự án.

## Task 0 — Baseline Audit (Đã hoàn thành)

### Kiến thức cần nắm
- Cấu trúc dự án Next.js App Router.
- package.json: dependencies vs devDependencies.
- TypeScript: tsconfig.json, strict mode.
- Tailwind CSS: cấu hình cơ bản (Tailwind 4 sử dụng `@import "tailwindcss"` trong CSS).
- Git: init, status, log.

### Các file đã đọc và vai trò
| File | Vai trò |
|------|---------|
| `package.json` | Khai báo tên dự án, version, scripts, dependencies, devDependencies. |
| `next.config.ts` | Cấu hình Next.js (turbopack, experimental features). |
| `tsconfig.json` | Cấu hình TypeScript compiler, path aliases (`@/*`). |
| `eslint.config.mjs` | Cấu hình ESLint cho Next.js. |
| `app/layout.tsx` | Root layout, bao quanh toàn bộ ứng dụng, cấu hình font, metadata. |
| `app/page.tsx` | Trang chủ (home page), component React mặc định. |
| `app/globals.css` | CSS toàn cục, import Tailwind, định nghĩa CSS variables (màu sắc, font). |
| `.gitignore` | Danh sách file/thư mục không được commit lên Git. |
| `AGENTS.md` | Hướng dẫn cho AI agent về dự án (tự động sinh bởi Next.js). |

### Cách các module giao tiếp (hiện tại)
Chưa có module nghiệp vụ. Chỉ có Next.js App Router xử lý request/response qua `app/page.tsx`.

### Cách chạy
```bash
npm run dev    # Chạy dev server tại http://localhost:3000
npm run build  # Build production
npm run start  # Chạy production server
npm run lint   # Chạy ESLint
```

### Cách kiểm thử (hiện tại)
- Mở trình duyệt truy cập http://localhost:3000.
- Kiểm tra trang chủ hiển thị đúng.

### Lỗi thường gặp
- `ls -la` không chạy trên PowerShell (Windows). Dùng `Get-ChildItem` thay thế.
- `git log --oneline -20 2>/dev/null` lỗi trên PowerShell do `||` không được hỗ trợ. Tách thành hai lệnh.

### Bài tập nhỏ để tự chỉnh sửa
1. Thay đổi văn bản trong `app/page.tsx`.
2. Thay đổi màu nền trong `app/globals.css`.
3. Thêm một link mới vào trang chủ.

### Câu hỏi kiểm tra đọc hiểu
1. Next.js App Router là gì, khác Pages Router như thế nào?
2. `app/layout.tsx` có vai trò gì trong Next.js?
3. Tailwind CSS version 4 cấu hình khác version 3 ở điểm nào?
4. Tại sao `.gitignore` lại bỏ qua `node_modules` và `.next`?

---

## Task 1 — Project Foundation (Đã hoàn thành)

### Kiến thức cần nắm
- React Server Components vs Client Components: Server Component render trên server, không thể dùng state/effect. Client Component (`'use client'`) có thể dùng state, effect, event handler.
- shadcn/ui: Không phải npm package truyền thống, là collection component copy-paste vào dự án. Cần `clsx`, `tailwind-merge`, `class-variance-authority`.
- Lucide React: Thư viện icon SVG cho React.
- next-themes: Quản lý dark mode qua React Context, lưu theme vào `data-theme` attribute trên `<html>`.
- Tailwind CSS responsive: Prefix `sm:`, `md:`, `lg:`, `xl:` áp dụng theo breakpoint.
- TypeScript: `interface`, `type`, union type.

### Các file đã tạo và vai trò
| File | Vai trò |
|------|---------|
| `src/lib/utils.ts` | Hàm `cn()` hợp nhất nhiều class Tailwind, xử lý conditional class. |
| `src/components/ui/button.tsx` | shadcn Button base với variants (default, destructive, outline, secondary, ghost, link) và sizes. |
| `src/components/ui/card.tsx` | shadcn Card: Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter. |
| `src/components/ui/input.tsx` | Input form với style chuẩn shadcn. |
| `src/components/ui/label.tsx` | Label form dùng `@radix-ui/react-label`. |
| `src/components/ui/dialog.tsx` | Modal dialog với overlay, content, close button. |
| `src/components/ui/dropdown-menu.tsx` | Dropdown menu cho user profile, settings. |
| `src/components/ui/switch.tsx` | Toggle switch dùng cho dark mode. |
| `src/components/ui/toast.tsx` + `use-toast.ts` + `toaster.tsx` | Toast notification system. |
| `src/components/ui/sheet.tsx` | Slide-over panel dùng cho mobile sidebar. |
| `src/components/layout/sidebar.tsx` | Sidebar navigation, có thể thu gọn (collapsible), highlight active route. |
| `src/components/layout/header.tsx` | Header top bar, tìm kiếm, thông báo, dropdown tài khoản. |
| `src/components/layout/theme-toggle.tsx` | Nút bật/tắt dark mode dùng `useTheme()` từ next-themes. |
| `src/components/layout/dashboard-layout.tsx` | Layout wrapper gộp Sidebar + Header + content area. |
| `src/app/(dashboard)/layout.tsx` | Route group layout cho dashboard. |
| `src/app/(dashboard)/page.tsx` | Trang tổng quan hiển thị thẻ thống kê (overview cards). |
| `app/layout.tsx` | Root layout, thêm `ThemeProvider`, `Toaster`, `lang="vi"`. |

### Cách các module giao tiếp
- `sidebar.tsx` dùng `usePathname()` từ Next.js để biết route hiện tại, highlight menu tương ứng.
- `theme-toggle.tsx` gọi `useTheme()` từ `next-themes` để toggle dark/light.
- `dashboard-layout.tsx` render `<Sidebar />`, `<Header />`, và `{children}` ở giữa.
- `app/layout.tsx` wrap toàn bộ trong `<ThemeProvider>` và render `<Toaster />`.
- Tất cả layout components có `'use client'` vì chúng dùng hooks (`usePathname`, `useTheme`, `useState`).

### Cách chạy
```bash
npm run dev      # Chạy dev server tại http://localhost:3000
npm run lint     # Chạy ESLint
npx tsc --noEmit # Kiểm tra type TypeScript
npm run build    # Build production
```

### Cách kiểm thử
- Mở http://localhost:3000, kiểm tra trang dashboard hiển thị.
- Nhấn nút dark mode (mặt trăng/mặt trời), kiểm tra màu nền thay đổi.
- Nhấn nút thu gọn menu (trái phải), kiểm tra sidebar thu hẹp/mở rộng.
- Resize trình duyệt, kiểm tra responsive trên mobile/tablet.
- Chạy `npm run lint` và `npx tsc --noEmit` không lỗi.

### Lỗi thường gặp
| Lỗi | Nguyên nhân | Cách sửa |
|-----|-------------|----------|
| Path alias `@/*` không tìm thấy module | `tsconfig.json` path chưa trỏ đúng `src/` | Sửa `"@/*": ["./src/*"]` trong `tsconfig.json` |
| `useTheme` không định nghĩa | Chưa wrap `ThemeProvider` từ next-themes | Thêm `ThemeProvider` ở root `app/layout.tsx` |
| `'use client'` thiếu | Dùng hook trong Server Component | Thêm `'use client'` ở đầu file component |
| Icon Lucide không hiển thị | Chưa cài `lucide-react` | `npm install lucide-react` |

### Bài tập nhỏ để tự chỉnh sửa
1. Thêm một menu item mới vào Sidebar (ví dụ: "Cài đặt hệ thống").
2. Thay đổi màu primary của button từ `primary` sang `secondary`.
3. Thêm một thông báo (notification) vào Header.
4. Thay đổi tên hiển thị trong Header từ "SocialFlowAI" sang tên khác.
5. Thêm một thẻ thống kê mới vào trang tổng quan.

### Câu hỏi kiểm tra đọc hiểu
1. Tại sao `sidebar.tsx` và `header.tsx` cần `'use client'`?
2. `next-themes` lưu trạng thái dark mode ở đâu?
3. Hàm `cn()` trong `utils.ts` dùng để làm gì?
4. Tailwind CSS breakpoint `md:` bắt đầu từ kích thước màn hình bao nhiêu?
5. Route group `(dashboard)` trong Next.js có tác dụng gì?

---

> Tài liệu LEARNING.md sẽ được cập nhật sau mỗi Task.

---

## Task 3 — Product và Media (Đã hoàn thành)

### Kiến thức cần nắm
- Zod: Thư viện validation schema cho TypeScript, dùng để xác thực dữ liệu đầu vào form và API.
- React Hook Form: Quản lý form state, validation, submit handler.
- Supabase Server Client: Truy cập database từ Server Component/Server Action, không exposes credentials ra client.
- Row Level Security (RLS): Supabase bảo vệ dữ liệu theo workspace_id, chỉ cho phép truy cập nếu user là thành viên workspace.
- Adapter Pattern: Tách biệt logic từng nền tảng mạng xã hội (Threads, Facebook, Instagram) vào các class riêng biệt.
- Multi-tenant: Mọi dữ liệu đều gắn `workspace_id`, cô isolates giữa các cửa hàng/thương hiệu.
- Native HTML select: Thay vì dùng Radix UI select phức tạp, có thể dùng `<select>` thuần với styled class Tailwind.

### Các file đã tạo và vai trò
| File | Vai trò |
|------|---------|
| `src/validators/category.schema.ts` | Zod schema validation cho tạo/cập nhật danh mục. |
| `src/validators/product.schema.ts` | Zod schema validation cho sản phẩm (sku, name, price, stock, attributes JSONB...). |
| `src/validators/media.schema.ts` | Zod schema validation cho upload media (workspace_id, folder, tags). |
| `src/services/category.service.ts` | Server Action: CRUD danh mục, kiểm tra quyền workspace. |
| `src/services/product.service.ts` | Server Action: CRUD sản phẩm, kiểm tra quyền, join category/variants/media. |
| `src/services/media.service.ts` | Server Action: Lấy danh sách media, tạo signed upload URL, lưu thông tin media, xóa media. |
| `src/app/api/categories/route.ts` | API Route: GET danh sách categories, POST tạo category mới. |
| `src/app/api/media/route.ts` | API Route: Quản lý media assets. |
| `src/app/api/products/route.ts` | API Route: Quản lý sản phẩm. |
| `src/components/modules/products/category-form.tsx` | Client component form tạo/chỉnh sửa danh mục, dùng react-hook-form + zod. |
| `src/components/modules/products/product-form.tsx` | Client component form tạo/chỉnh sửa sản phẩm, đầy đủ các trường (SKU, giá, tồn kho, brand, tags...). |
| `src/components/ui/select.tsx` | Native HTML select component (thay Radix UI select để tránh dependency phức tạp). |
| `src/components/ui/textarea.tsx` | Native textarea component. |
| `supabase/migrations/003_products.sql` | Tạo bảng categories, products, product_variants, media_assets, product_media. |
| `supabase/migrations/004_products_rls.sql` | Bật RLS và tạo policies cho bảng sản phẩm/media. |

### Cách các module giao tiếp
- `category-form.tsx` → gọi API `POST /api/categories` hoặc Server Action `createCategory` → `category.service.ts` → Supabase table `categories`.
- `product-form.tsx` → gọi API `POST /api/products` hoặc Server Action `createProduct` → `product.service.ts` → Supabase tables `products`, `product_variants`, `product_media`.
- `media.service.ts` → Supabase Storage (signed upload URL) + table `media_assets`.
- `threads.adapter.ts` → `threads.client.ts` → Meta Graph API (Threads).
- Tất cả services dùng `createClientServer()` từ `@/lib/supabase/server` để đảm bảo chỉ server truy cập database.

### Cách chạy
```bash
npm run dev      # Chạy dev server tại http://localhost:3000
npm run lint     # Chạy ESLint
npx tsc --noEmit # Kiểm tra type TypeScript
```

### Cách kiểm thử
- Truy cập trang dashboard, kiểm tra các menu sản phẩm/danh mục.
- Tạo danh mục mới, kiểm tra toast thông báo thành công.
- Tạo sản phẩm mới, kiểm tra validation (SKU trống, tên trống).
- Chạy `npm run lint` và `npx tsc --noEmit` không lỗi.

### Lỗi thường gặp
| Lỗi | Nguyên nhân | Cách sửa |
|-----|-------------|----------|
| `catch (error: Error)` lỗi TypeScript | Next.js 16 yêu cầu `unknown` thay vì `Error` | Dùng `catch (error)` và kiểm tra `error instanceof Error` |
| `variant: "destructive"` không tồn tại | `useToast()` không hỗ trợ `variant` | Xóa `variant` khỏi options toast |
| Radix UI select lỗi type | `@radix-ui/react-select` có thể thiếu type | Dùng native `<select>` thay thế |
| `value` được chỉ định hai lần | Spread `{...field}` ghi đè `value` | Đặt `value` sau `{...field}` hoặc dùng `String()` |

### Bài tập nhỏ để tự chỉnh sửa
1. Thêm trường `weight` (trọng lượng) vào form sản phẩm.
2. Thêm validation giá bán phải lớn hơn giá nhập.
3. Thêm dropdown chọn danh mục từ API thực tế (hiện đang hardcode option rỗng).
4. Thêm nút xóa danh mục trong danh sách danh mục.
5. Thêm hiển thị ảnh đại diện sản phẩm trong form.

### Câu hỏi kiểm tra đọc hiểu
1. Zod schema dùng để làm gì trong React Hook Form?
2. Tại sao services phải dùng `createClientServer()` thay vì client-side Supabase?
3. RLS (Row Level Security) giúp bảo vệ dữ liệu multi-tenant như thế nào?
4. Adapter Pattern giúp ích gì khi tích hợp nhiều nền tảng mạng xã hội?
5. Tại sao nên dùng native `<select>` thay vì Radix UI select trong trường hợp này?

> Tài liệu LEARNING.md sẽ được cập nhật sau mỗi Task.

---

## Task 4 — Threads Vertical Slice (Đã hoàn thành)

### Kiến thức cần nắm
- **Adapter Pattern**: Tách biệt logic từng nền tảng mạng xã hội (Threads, Facebook, Instagram) vào các class riêng biệt, mỗi class triển khai cùng giao diện (validateContent, checkConnection, publishContent, publishContentWithMedia, getPublishingStatus, refreshCredentials).
- **Meta Graph API**: Threads sử dụng API endpoint `https://graph.facebook.com/v19.0/{ig-user-id}/threads_publish` để đăng bài. Yêu cầu Instagram Professional Account ID làm tham số.
- **Two-step publish for media**: Đăng ảnh trên Threads cần 2 bước: (1) Tạo media container, (2) Publish container bằng creation_id.
- **Access Token encryption**: Sử dụng `Buffer.from(token).toString("base64")` để mã hóa token trước khi lưu vào database (trong production nên dùng encryption key bảo mật hơn).
- **Server-only credentials**: Access token chỉ được lưu và truy cập từ server side, không bao giờ gửi ra client hoặc lưu trong localStorage.

### Các file đã tạo và vai trò
| File | Vai trò |
|------|---------|
| `src/integrations/threads/threads.client.ts` | Client gọi Meta Graph API cho Threads (get account, create media container, publish text/media, get status, refresh token). |
| `src/integrations/threads/threads.adapter.ts` | ThreadsPublisher class triển khai Adapter Pattern,wrap các gọi API client, xử lý validation và lỗi. |
| `src/services/social-account.service.ts` | Server Action: kết nối, ngắt kết nối, kiểm tra trạng thái, lấy encrypted token của tài khoản mạng xã hội. |
| `src/app/api/threads/connect/route.ts` | API Route: POST kết nối tài khoản Threads vào workspace. |
| `src/app/api/threads/publish/route.ts` | API Route: POST đăng bài viết lên Threads (văn bản hoặc kèm ảnh). |
| `supabase/migrations/005_social.sql` | Tạo bảng social_accounts, social_credentials, posts, post_targets, publish_jobs, publish_attempts. |
| `supabase/migrations/006_social_rls.sql` | Bật RLS và tạo policies cho các bảng social. |
| `src/components/modules/social-accounts/connect-form.tsx` | Form client kết nối/chỉnh sửa tài khoản Threads (accountId, username, accessToken, v.v.). |
| `src/components/modules/social-accounts/account-list.tsx` | Danh sách tài khoản đã kết nối, hiển thị trạng thái, nút kiểm tra, nút ngắt kết nối. |
| `src/app/(dashboard)/social-accounts/page.tsx` | Trang quản lý tài khoản mạng xã hội, gộp form kết nối và danh sách tài khoản. |

### Cách các module giao tiếp
- `connect-form.tsx` → gọi `POST /api/threads/connect` → `connectSocialAccount()` trong `social-account.service.ts` → Supabase table `social_accounts`.
- `account-list.tsx` → hiển thị danh sách từ `getSocialAccounts()`, gọi API để ngắt kết nối hoặc kiểm tra trạng thái.
- `publish route` → `createThreadsPublisher(account)` → `ThreadsPublisher.publishContent()` / `publishContentWithMedia()` → `threads.client.ts` → Meta Graph API.
- `threads.adapter.ts` nhận `SocialAccount` (có `access_token_encrypted`) và sử dụng token đó để gọi API.
- Tất cả services dùng `createClientServer()` từ `@/lib/supabase/server`.

### Cách chạy
```bash
npm run dev      # Chạy dev server tại http://localhost:3000
npm run lint     # Chạy ESLint
npx tsc --noEmit # Kiểm tra type TypeScript
```

### Cách kiểm thử
- Truy cập trang quản lý tài khoản mạng xã hội, kiểm tra form kết nối.
- Nhập Access Token từ Meta Developer Dashboard, nhấn "Kết nối".
- Kiểm tra tài khoản xuất hiện trong danh sách.
- Nút "Kiểm tra" gọi `checkConnection()` để xác thực token còn hiệu lực.
- Chạy `npm run lint` và `npx tsc --noEmit` không lỗi.

### Lỗi thường gặp
| Lỗi | Nguyên nhân | Cách sửa |
|-----|-------------|----------|
| `catch (error: Error)` lỗi TypeScript | Next.js 16 yêu cầu `unknown` thay vì `Error` | Dùng `catch (error)` và kiểm tra `error instanceof Error` |
| `z.string().optional().url()` lỗi | `.url()` phải đặt trước `.optional()` | Dùng `z.string().url("...").optional()` |
| `variant: "destructive"` không tồn tại | `useToast()` không hỗ trợ `variant` | Xóa `variant` khỏi options toast |
| `` LCP warning | Sử dụng thẻ img thuần thay vì Next Image | Cân nhắc dùng `<Image />` từ next/image |

### Bài tập nhỏ để tự chỉnh sửa
1. Thêm dropdown chọn platform (Threads, Facebook, Instagram) trong form kết nối.
2. Thêm hiển thị thời gian hết hạn token và cảnh báo khi sắp hết hạn.
3. Thêm nút "Làm mới token" gọi `refreshCredentials()` từ adapter.
4. Thêm hiển thị avatar từ API thay vì placeholder chữ cái đầu.
5. Thêm phân trang cho danh sách tài khoản khi có nhiều tài khoản.

### Câu hỏi kiểm tra đọc hiểu
1. Adapter Pattern giúp ích gì khi tích hợp nhiều nền tảng mạng xã hội?
2. Tại sao đăng ảnh trên Threads cần 2 bước (tạo container rồi publish)?
3. Access Token được lưu trong database như thế nào để đảm bảo bảo mật?
4. Tại sao chỉ được gọi Supabase từ server side (`createClientServer`)?
5. RLS policy giúp cô isolates dữ liệu giữa các workspace như thế nào?

---

## Task 5 — Facebook và Instagram (Đã hoàn thành)

### Kiến thức cần nắm
- **Facebook Graph API**: Endpoint `/me/accounts` để lấy danh sách Facebook Pages, `/page-id/feed` để đăng bài văn bản, `/page-id/photos` để đăng ảnh
- **Instagram Graph API**: Endpoint `/me/accounts` để lấy Instagram Business Account, `/ig-user-id/media` để tạo media container (bước 1), `/ig-user-id/media_publish` để publish (bước 2)
- **Two-step publish for Instagram**: Instagram yêu cầu 2 bước: (1) Tạo media container, (2) Publish container bằng creation_id
- **Instagram yêu cầu image bắt buộc**: Không hỗ trợ đăng bài văn bản thuần (text-only)
- **Page Access Token vs User Access Token**: Facebook Page cần page_access_token (lấy từ /me/accounts), khác với user_access_token
- **Adapter Pattern**: FacebookPublisher và InstagramPublisher triển khai cùng giao diện (validateContent, checkConnection, publishContent, publishContentWithMedia, getPublishingStatus, refreshCredentials, getInsights)
- **Type-safe API responses**: Định nghĩa interface (FacebookPage, InstagramAccount, FacebookInsightItem, InstagramInsightItem) để tránh dùng `any`

### Các file đã tạo và vai trò
| File | Vai trò |
|------|---------|
| `src/integrations/facebook/facebook.client.ts` | Client gọi Facebook Graph API (get pages, publish post/photo, get status, refresh token, get insights) |
| `src/integrations/facebook/facebook.adapter.ts` | FacebookPublisher class triển khai Adapter Pattern, xử lý validation và lỗi |
| `src/integrations/instagram/instagram.client.ts` | Client gọi Instagram Graph API (get accounts, create media container, publish, get status, refresh token, get insights) |
| `src/integrations/instagram/instagram.adapter.ts` | InstagramPublisher class triển khai Adapter Pattern, xử lý validation và lỗi |
| `src/app/api/facebook/connect/route.ts` | API Route: POST kết nối tài khoản Facebook Page vào workspace |
| `src/app/api/facebook/publish/route.ts` | API Route: POST đăng bài viết lên Facebook Page |
| `src/app/api/instagram/connect/route.ts` | API Route: POST kết nối tài khoản Instagram Business vào workspace |
| `src/app/api/instagram/publish/route.ts` | API Route: POST đăng bài viết lên Instagram Business Account |

### Cách các module giao tiếp
- `facebook/connect route` → `connectSocialAccount()` trong `social-account.service.ts` → Supabase table `social_accounts` (platform: "facebook")
- `instagram/connect route` → `connectSocialAccount()` trong `social-account.service.ts` → Supabase table `social_accounts` (platform: "instagram")
- `facebook/publish route` → `createFacebookPublisher(account)` → `FacebookPublisher.publishContent()` / `publishContentWithMedia()` → `facebook.client.ts` → Facebook Graph API
- `instagram/publish route` → `createInstagramPublisher(account)` → `InstagramPublisher.publishContentWithMedia()` → `instagram.client.ts` → Instagram Graph API
- Tất cả services dùng `createClientServer()` từ `@/lib/supabase/server`

### Cách chạy
```bash
npm run dev      # Chạy dev server tại http://localhost:3000
npm run lint     # Chạy ESLint
npx tsc --noEmit # Kiểm tra type TypeScript
```

### Cách kiểm thử
- Truy cập trang quản lý tài khoản mạng xã hội, kiểm tra form kết nối Facebook/Instagram.
- Nhập Access Token từ Meta Developer Dashboard, nhấn "Kết nối".
- Kiểm tra tài khoản xuất hiện trong danh sách với platform tương ứng.
- Chạy `npm run lint` và `npx tsc --noEmit` không lỗi.

### Lỗi thường gặp
| Lỗi | Nguyên nhân | Cách sửa |
|-----|-------------|----------|
| `catch (error: Error)` lỗi TypeScript | Next.js 16 yêu cầu `unknown` thay vì `Error` | Dùng `catch (error)` và kiểm tra `error instanceof Error` |
| `any` type error | Sử dụng type `any` không được phép | Định nghĩa interface cho API response hoặc dùng `Record<string, unknown>` |
| Instagram text-only publish | Instagram không hỗ trợ văn bản thuần | Bắt buộc phải có imageUrl khi publish lên Instagram |
| Access token hết hạn | Token ngắn hạn hết hạn sau 1-2 giờ | Gọi `refreshCredentials()` từ adapter |

### Bài tập nhỏ để tự chỉnh sửa
1. Thêm hiển thị tên Facebook Page trong danh sách tài khoản.
2. Thêm nút "Làm mới token" gọi `refreshCredentials()` từ adapter.
3. Thêm hiển thị insights (like, comment, share) cho từng bài đăng đã xuất bản.
4. Thêm phân biệt giữa User Access Token và Page Access Token trong form kết nối.
5. Thêm validation kiểm tra image URL trước khi publish lên Instagram.

### Câu hỏi kiểm tra đọc hiểu
1. Tại sao Instagram yêu cầu image bắt buộc khi đăng bài, nhưng Facebook không?
2. Facebook Page Access Token khác User Access Token như thế nào?
3. Adapter Pattern giúp ích gì khi thêm nền tảng mới (ví dụ: TikTok, LinkedIn)?
4. Tại sao Instagram cần 2 bước để đăng ảnh (tạo media container rồi publish)?
5. Access Token được mã hóa như thế nào trước khi lưu vào database?