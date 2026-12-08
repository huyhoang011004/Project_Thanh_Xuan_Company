# ĐẶC TẢ YÊU CẦU & THIẾT KẾ HỆ THỐNG WEB GIẶT LÀ & CMS (SRS & SDD)

## PHÂN HỆ WEB KHÁCH HÀNG & QUẢN TRỊ MARKETING (fe-nextjs-thanhxuan-laundry)

> **Tài liệu tham chiếu cấp cao:** [SRS_SDD.md (Kiến Trúc Tổng Quan)](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/SRS_SDD.md)
> **Phiên bản:** 2.4 | **Môi trường:** Next.js 14+ (App Router), React 18/19, TailwindCSS, shadcn/ui, Port 3000
> **Phạm vi mã nguồn:** `fe-nextjs-thanhxuan-laundry/src/**`
> **Quy chuẩn kỹ thuật:** Server Components mặc định, Feature-based Colocation, Metadata SEO & JSON-LD, React Hook Form + Zod
> **Database Backend kết nối:** MongoDB `laundry_express` qua Backend NestJS (Port 5001)

---

## 1. YÊU CẦU NGHIỆP VỤ (SRS)

### 1.1. Mục Tiêu & Đối Tượng Sử Dụng

Phân hệ đảm nhiệm 2 vai trò cốt lõi trong mảng dịch vụ giặt là của Thanh Xuân Company:

1. **Cổng Thông Tin Tiếp Thị & Dịch Vụ Khách Hàng (Public Facing - `thanhxuanlaundry.com`)**:
   - Đối tượng: Khách hàng doanh nghiệp B2B (Nhà hàng, khách sạn, spa) và khách hàng cá nhân có nhu cầu giặt sấy cao cấp.
   - Mục tiêu: Tiếp thị thương hiệu, tối ưu hóa công cụ tìm kiếm (SEO Top Google), cung cấp thông tin bảng giá minh bạch, thu thập leads liên hệ và yêu cầu báo giá chuyển đổi.
2. **Hệ Thống Quản Trị Nội Dung & Tiếp Thị (CMS Admin - `/admin`)**:
   - Đối tượng: Quản trị viên marketing (`ADMIN`, `MARKETER`, `CONTENT_CREATOR`).
   - Mục tiêu: Quản lý bài viết SEO, biên tập danh mục dịch vụ, theo dõi khách hàng liên hệ (CRM Leads), quản lý đơn đặt lịch giặt và triển khai chiến dịch tiếp thị qua Zalo OA / Email.

---

### 1.2. Danh Sách Tính Năng Theo Nhóm (Functional Requirements)

#### FE-LAUNDRY-FR-01: Phân Hệ Web Khách Hàng Công Khai (`(public)`)

- **Trang chủ (`/`):** Hero Section chia chéo (Diagonal Split) video reel xưởng giặt công nghiệp + ảnh thành phẩm cao cấp & floating badges, giới thiệu năng lực xưởng giặt là công nghiệp, quy trình giặt sấy tiêu chuẩn, danh sách đối tác lớn, bảng giá tóm tắt và Pre-Footer CTA (cam kết tặng 01 tuần giặt mẫu, giao nhận 24/7, bồi thường 100% kèm form thu thập lead chuyển đổi).
- **Trang Đích Dịch Vụ Vệ Sinh B2B (`/vesinh` & Subdomain `vesinh.thanhxuanlaundry.com`):**
  - Trang đích chuyên biệt cho Dịch Vụ Vệ Sinh Doanh Nghiệp & Vệ Sinh Công Nghiệp Hà Nội (văn phòng, tòa nhà, nhà hàng, ký túc xá, giặt thảm văn phòng, ghế sofa, tổng vệ sinh sau xây dựng).
  - Tích hợp Server Components RSC, Hero banner, giới thiệu máy móc công nghệ cao (máy chà sàn liên hợp, hút bụi 3 motor, phun hút hơi nước nóng 140°C), lưới 6 dịch vụ trọng điểm, quy trình 5 bước khảo sát 0đ, cam kết pháp nhân hóa đơn VAT, bảng FAQ và form nhận báo giá nhanh trong 15 phút.
  - Tự động kích hoạt cơ chế URL rewrite ngầm trong Next.js `middleware.ts` khi khách hàng truy cập tên miền phụ `https://vesinh.thanhxuanlaundry.com/`.
- **Giới thiệu (`/gioi-thieu`):** Lịch sử phát triển công ty, quy mô máy móc công nghệ, cam kết chất lượng dịch vụ.
- **Dịch vụ giặt là (`/dich-vu`, `/dich-vu/[slug]`):**
  - Danh mục dịch vụ chuyên sâu: Giặt ủi nhà hàng, giặt chăn ga khách sạn, giặt đồ spa, giặt sấy công nghiệp, giặt hấp đồ hiệu.
  - Tự động tích hợp Form nhận báo giá / CTA chuyển đổi ở cuối mỗi bài viết dịch vụ.
- **Tin tức & Cẩm nang SEO (`/tin-tuc`, `/tin-tuc/[slug]`):**
  - Hệ thống bài viết tư vấn giặt ủi, chia sẻ kinh nghiệm xử lý vết bẩn, hướng dẫn đối tác bảo quản vải vóc.
  - Tự động liên kết bài viết liên quan và form liên hệ cuối bài.
- **Liên hệ báo giá (`/lien-he`):** Form thu thập thông tin khách hàng (Tên, SĐT, Email, Nhu cầu, Số lượng ước tính, Ghi chú), tích hợp Google Maps vị trí xưởng và thông tin hotline.
- **Lead Capture & Context Tracking:** Mọi form gửi thông tin liên hệ đều tự động đính kèm ngữ cảnh (`sourceUrl`, `category`, `slug`) để đo lường hiệu quả từng bài viết marketing.

#### FE-LAUNDRY-FR-02: Phân Hệ Quản Trị Nội Dung CMS (`(admin)/admin`)

- **Xác thực Quản trị viên (`/admin/login`):** Đăng nhập bảo mật bằng tài khoản Admin Backend, lưu JWT token an toàn trong httpOnly Cookie (`admin_access_token`, `admin_refresh_token`, cờ `secure: true` trên production, `sameSite: 'lax'`) và quản lý phiên tự động qua Next.js Middleware. Route Handler `/api/upload` được bảo vệ nghiêm ngặt bằng cookie xác thực trước khi cho phép tải hoặc xóa file.
- **Tổng quan Bảng điều khiển (`/admin/dashboard`):** Thống kê số lượng leads mới, đơn hàng chờ xử lý, số bài viết đã xuất bản và biểu đồ tương tác khách hàng.
- **Quản lý Bài viết & Danh mục (`/admin/articles`, `/admin/categories`):**
  - Thêm, sửa, xóa, xuất bản bài viết chuẩn SEO.
  - Soạn thảo rich-text hoặc markdown, cấu hình ảnh đại diện Thumbnail (tải lên Cloudinary).
  - Tùy biến Meta Title, Meta Description, Open Graph Image và Slug URL thân thiện SEO.
- **Quản lý Khách hàng & Leads (`/admin/contacts`, `/admin/crm`):** Tiếp nhận danh sách khách hàng gửi yêu cầu tư vấn, cập nhật trạng thái xử lý (Mới, Đang tư vấn, Đã chốt, Không thành công).
- **Quản lý Đơn hàng Giặt Sấy (`/admin/orders`):** Quản lý các đơn đặt lịch dịch vụ của khách hàng cá nhân và doanh nghiệp.
- **Chiến dịch Tiếp thị (`/admin/email-marketing`, `/admin/zalo-marketing`):** Soạn thảo kịch bản chăm sóc khách hàng và gửi thông báo qua Zalo OA và Email tự động.
- **Cấu hình Hệ thống (`/admin/settings`, `/admin/accounts`):** Thông tin công ty, hotline, email liên hệ, banner quảng cáo. Hỗ trợ tùy biến chuyên biệt trang chủ (`/admin/settings/home`) và trang dịch vụ vệ sinh (`/admin/settings/vesinh` - Hero banner, tiêu đề, hotline riêng, giới thiệu, lý do chọn chúng tôi, FAQs).

---

### 1.3. Yêu Cầu Phi Chức Năng & SEO

- **Tối ưu hóa SEO 100%:**
  - 100% các trang `(public)` sử dụng **React Server Components (RSC)** để HTML được render hoàn toàn tại server (SSR/SSG), tối đa hóa điểm Google Core Web Vitals.
  - Cung cấp Metadata động (`generateMetadata`) cho từng bài viết và dịch vụ (Title, Description, Canonical URL, OpenGraph, Twitter Card) chuẩn hóa từ khóa hạt nhân có search volume cao (`dịch vụ giặt là`, `giặt sấy công nghiệp`, `dịch vụ vệ sinh công nghiệp hà nội`, `vệ sinh văn phòng`).
  - Tự động phát sinh `sitemap.xml` qua `src/app/sitemap.ts` với priority cao (0.85 - 0.9) cho các trang dịch vụ và `robots.txt` qua `src/app/robots.ts`.
  - Nhúng dữ liệu có cấu trúc Schema.org JSON-LD đa thực thể (`DryCleaningOrLaundry`, `LaundryService`, `CleaningService`, `FAQPage` Rich Snippets và `BreadcrumbList`).
  - Vận hành mô hình cụm chủ đề (Topic Cluster) liên kết nội bộ theo ngữ cảnh từ các bài viết cẩm nang (`/tin-tuc/*`) trỏ sức mạnh về 2 trang trụ cột dịch vụ (`/` & `/vesinh`).
- **Tối ưu hình ảnh:** Dùng `next/image` kết hợp Cloudinary Loader hoặc Next.js Image Optimization, định dạng WebP/AVIF, lazy loading ảnh ngoài màn hình.

---

## 2. THIẾT KẾ KIẾN TRÚC & HỆ THỐNG (SDD)

### 2.1. Cấu Trúc Thư Mục Dự Án

```Markdown
fe-nextjs-thanhxuan-laundry/src/
├── app/
│   ├── (public)/                        # Route Group: Web Khách Hàng (Server Components)
│   │   ├── page.tsx                     # Trang chủ (Server Component render HomePage)
│   │   ├── layout.tsx                   # Header, Footer, Zalo Widget chung cho public
│   │   ├── dich-vu/                     # Danh sách và chi tiết dịch vụ ([...slug]/page.tsx -> ServiceDetailPage)
│   │   ├── tin-tuc/                     # Cẩm nang & bài viết SEO (page.tsx -> ArticleListPage)
│   │   ├── gioi-thieu/                  # Giới thiệu công ty
│   │   └── lien-he/                     # Form liên hệ & bản đồ (page.tsx -> ContactPage)
│   │
│   ├── (admin)/admin/                   # Route Group: CMS Quản Trị
│   │   ├── layout.tsx                   # AdminShellComponent (Sidebar & Topbar CMS)
│   │   ├── login/                       # Trang đăng nhập Admin (LoginFormComponent)
│   │   ├── dashboard/                   # Bảng điều khiển tổng hợp (DashboardPage)
│   │   ├── articles/                    # Quản lý bài viết SEO (ArticleManagerPage)
│   │   ├── categories/                  # Quản lý danh mục bài viết / dịch vụ (CategoryManagerPage)
│   │   ├── contacts/                    # Quản lý khách hàng liên hệ (ContactManagerPage)
│   │   ├── crm/                         # Pipeline chăm sóc khách hàng (CrmManagerPage)
│   │   ├── orders/                      # Quản trị đơn giặt sấy (OrdersManagerPage)
│   │   ├── zalo-marketing/              # Quản lý chiến dịch Zalo OA (ZaloMarketingPage)
│   │   ├── email-marketing/             # Quản lý chiến dịch Email (EmailMarketingPage)
│   │   ├── accounts/                    # Quản lý tài khoản Admin (AccountManagerPage)
│   │   └── settings/                    # Cấu hình website (SettingEditor*Component)
│   │
│   ├── api/                             # Route Handlers nội bộ (proxy, upload)
│   ├── globals.css                      # Tailwind tokens & CSS Variables
│   ├── layout.tsx                       # Root Layout (Font Inter, Metadata chung)
│   ├── robots.ts                        # Trả về robots.txt tự động
│   └── sitemap.ts                       # Sinh sitemap.xml động từ Backend API
│
├── components/                          # UI & Shared Components dùng chung
│   ├── common/                          # Tiện ích chung (ConfirmAlertDialogComponent, ProfileModal, ThemeToggleComponent, ThemeProvider)
│   ├── layout/                          # Layout shells & navigation
│   │   ├── admin/                       # AdminShellComponent, AdminHeaderComponent, AdminSidebarComponent
│   │   └── public/                      # PublicHeaderComponent, PublicFooterComponent, DraggableFloatingContactComponent
│   └── ui/                              # shadcn/ui primitives (Button, Input, Dialog, Table, Form...)
│
├── features/                            # Feature-based Flat Colocation
│   ├── admin/                           # 11 Modules Quản Trị CMS
│   │   ├── articles/                    # ArticleManagerPage.tsx, modals/ (ArticleEditorModal, ArticleTrashModal), components/
│   │   ├── categories/                  # CategoryManagerPage.tsx, modals/ (CategoryEditorModal), admin-categories.service.ts
│   │   ├── contacts/                    # ContactManagerPage.tsx, modals/ (ContactTrashModal), components/
│   │   ├── crm/                         # CrmManagerPage.tsx, components/ (CrmManagerTable, CrmManagerToolbar)
│   │   ├── dashboard/                   # DashboardPage.tsx
│   │   ├── email-marketing/             # EmailMarketingPage.tsx, modals/, components/
│   │   ├── orders/                      # OrdersManagerPage.tsx, modals/, components/
│   │   ├── settings/                    # SettingsPage.tsx, components/ (SettingEditor*Component, SettingEditorVesinhComponent, sections/vesinh/*), hooks/useAdminSettingsVesinhHandlers
│   │   ├── users/                       # AccountManagerPage.tsx, modals/ (AccountEditorModal)
│   │   ├── auth/                        # LoginFormComponent.tsx, admin-auth.service.ts
│   │   ├── zalo/                        # ZaloMarketingPage.tsx, admin-zalo.service.ts
│   │   └── index.ts                     # Barrel export 11 feature quản trị
│   │
│   └── public/                          # 7 Modules Web Khách Hàng B2B & Public
│       ├── home/                        # HomePage.tsx, components/ (HeroSection, IntroSection, ServicesGrid, WhyChooseUs, FaqSection, PreFooterCta)
│       ├── vesinh/                      # Trang đích SEO Vệ sinh Doanh nghiệp (/vesinh & subdomain vesinh.): VesinhHomePage.tsx, components/ (Hero, Intro, ServicesGrid, Process, WhyChooseUs, Faq, PreFooterCta)
│       ├── articles/                    # ArticleListPage.tsx, components/ (ArticleList, ArticleSortFilter)
│       ├── contacts/                    # ContactPage.tsx, public-contacts.service.ts, public-contacts.action.ts
│       ├── services/                    # ServiceDetailPage.tsx, public-services.service.ts
│       ├── settings/                    # public-settings.service.ts
│       ├── seo/                         # Cấu hình Metadata & Schema.org JSON-LD
│       └── index.ts                     # Barrel export các feature public
│
├── services/                            # Tầng kết nối API Backend tập trung (api.service.ts)
├── types/                               # TypeScript Interfaces & DTOs
└── middleware.ts                        # Bảo vệ route /admin/*, kiểm tra JWT Cookie
```

---

### 2.2. Luồng Xử Lý & Tích Hợp API Backend

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Khách Hàng
    participant Web as Next.js Server (RSC)
    participant ClientComp as Next.js Client Form
    participant BE as Backend NestJS
    participant DB as MongoDB (laundry_express)

    Customer->>Web: Truy cập /dich-vu/giat-ui-nha-hang
    Web->>BE: GET /api/v1/articles/giat-ui-nha-hang
    BE->>DB: Query Article lean()
    DB-->>BE: Article Data
    BE-->>Web: JSON Response
    Web-->>Customer: Render Server HTML (Đầy đủ SEO Metadata & Content)

    Customer->>ClientComp: Điền Form Báo Giá & Nhấn Gửi
    ClientComp->>BE: POST /contacts (Tên, SĐT, sourceUrl)
    BE->>DB: Lưu vào Collection contacts & crm
    BE-->>ClientComp: 201 Created
    ClientComp-->>Customer: Hiển thị thông báo "Gửi yêu cầu thành công!"
```

---

### 2.3. Quy Chuẩn Kỹ Thuật Bắt Buộc

1. **Server Components:** Mọi trang đọc dữ liệu hiển thị trong thư mục `(public)` bắt buộc là Server Component. Chỉ thêm `"use client"` cho các component tương tác ở lá (Leaf Components) như form, slider, dynamic UI.
2. **Form Validation:** Sử dụng `react-hook-form` kết hợp `zod` schema để validate dữ liệu form phía client trước khi gửi lên API Backend.
3. **Quản lý Media:** Hình ảnh tải lên bài viết được gửi qua Backend để lưu trữ trực tiếp trên Cloudinary, không lưu trữ file tĩnh trên server Next.js.
4. **Quy Chuẩn Cấu Trúc & Đặt Tên File Frontend (Đồng bộ theo AGENTS.md Mục 5.3):**
   - File màn hình chính cấp cao nhất: `[Tên]Page.tsx` đặt trực tiếp tại root của feature (VD: `ArticleManagerPage.tsx`, `HomePage.tsx`).
   - Thư mục `modals/`: Chứa các modal nghiệp vụ `[Tên]Modal.tsx` kèm `modals/index.ts`.
   - Thư mục `components/`: Chứa các subcomponent hiển thị `[Tên]Component.tsx` kèm `components/index.ts`.
   - Shared components: Phân tách rõ ràng `components/layout/` (`admin/`, `public/`), `components/common/`, `components/ui/`.
   - Giới hạn kích thước file 250 - 300 dòng; bóc tách modal và subcomponents kịp thời, không dồn hàng nghìn dòng vào 1 file.

---

### 2.4. Kiến Trúc PWA (Progressive Web App) & Soạn Thảo Visual Phong Cách Canva

1. **Chuẩn PWA Native (Next.js 16 + React 19):**
   - **Web App Manifest (`src/app/manifest.ts`):** Khai báo Metadata Route tự động sinh `/manifest.webmanifest`. Đầy đủ cấu hình `standalone`, `theme_color: #1e40af`, bộ icons chuẩn PWA (192, 512, maskable, apple-touch-icon) và App Shortcuts điều hướng nhanh tới Bảng giá Giặt Sấy (`/dich-vu`), Dịch vụ Vệ Sinh (`/vesinh`), và Liên hệ Báo giá (`/lien-he`).
   - **Vanilla Service Worker (`public/sw.js`):** Xử lý vòng đời caching:
     - **Network-First cho Navigation HTML:** Đảm bảo khách hàng luôn xem được thông tin giá và bài viết cập nhật tức thì; tự động fallback về trang ngoại tuyến [`/offline`](file:///root/Project_Thanh_Xuan_Company/fe-nextjs-thanhxuan-laundry/src/app/offline/page.tsx) khi mất kết nối mạng.
     - **Stale-While-Revalidate / Cache-First:** Caching static assets (icons, images, fonts, css, js).
     - **Dynamic API Bypass:** Tuyệt đối không cache `/api/*` và CMS admin để đảm bảo an toàn dữ liệu.
   - **PWA Prompt Engine:** Component lá [`PwaRegisterComponent.tsx`](file:///root/Project_Thanh_Xuan_Company/fe-nextjs-thanhxuan-laundry/src/components/pwa/PwaRegisterComponent.tsx) đăng ký Service Worker và [`PwaInstallPromptComponent.tsx`](file:///root/Project_Thanh_Xuan_Company/fe-nextjs-thanhxuan-laundry/src/components/pwa/PwaInstallPromptComponent.tsx) hiển thị banner cài đặt thông minh cho Chromium và hướng dẫn thêm vào màn hình chính cho iOS Safari (tự động ẩn khi ở chế độ Standalone).
2. **Tối Ưu Hóa Giao Diện Mobile (Mobile Polish):**
   - **iOS Safe Area Inset:** Utility classes `@supports (padding-bottom: env(safe-area-inset-bottom))` bảo vệ thanh điều hướng đáy [`PublicMobileBottomNavComponent`](file:///root/Project_Thanh_Xuan_Company/fe-nextjs-thanhxuan-laundry/src/components/layout/public/header/PublicMobileBottomNavComponent.tsx) khỏi bị che bởi Home Bar iPhone.
   - **Chống Auto-Zoom:** Chuẩn hóa `text-base md:text-sm` trên `<Input />` để ngăn iOS Safari phóng to màn hình khi nhập liệu.
   - **Đệm Đáy:** Bổ sung `pb-16 md:pb-0` cho `<main>` tránh nội dung chân trang bị thanh Bottom Nav đè lên.
   - **Vị Trí Speed Dial:** Điều chỉnh vị trí nổi [`DraggableFloatingContactComponent`](file:///root/Project_Thanh_Xuan_Company/fe-nextjs-thanhxuan-laundry/src/components/layout/public/DraggableFloatingContactComponent.tsx) thành `bottom-20 md:bottom-8` gọn gàng.
3. **Trình Soạn Thảo Rich Text Phong Cách Canva Cho Các Trang SEO:**
   - **Canva Font Family Selector:** Bộ font Google Fonts tiếng Việt hiện đại (`Inter`, `Be Vietnam Pro`, `Montserrat`, `Roboto`, `Plus Jakarta Sans`, `Playfair Display`, `Merriweather`, `Lora`, `Oswald`) có Visual Preview trực quan trong dropdown.
   - **Canva Font Size Presets:** Danh sách chọn nhanh từ 12px đến 48px Hero.
   - **Canva Curated Color Palette & Highlight:** Popover bảng màu chọn sẵn chuẩn thương hiệu và pastel highlight, kèm HEX color picker tùy biến.
   - **Line & Letter Spacing:** Tùy biến khoảng cách dòng (1.2 -> 2.0) và độ giãn chữ (-0.02em -> 0.1em).
   - **Canva Callout Cards & CTA Builder:** Nút chèn khối điểm nhấn SEO (thông tin, lưu ý, cam kết) và nút kêu gọi hành động CTA (gọi hotline, nhận báo giá) trực quan vào nội dung bài viết.

---

### 2.5. Tên Miền Phụ Quản Trị (quantri.thanhxuanlaundry.com) & Native Mobile Back Handler

1. **Subdomain quantri.thanhxuanlaundry.com:**
   - Ánh xạ trực tiếp vào phân hệ Quản trị CMS (`/admin`), tách biệt hoàn toàn môi trường PWA của Ban Quản trị khỏi Web Khách Hàng.
   - **Next.js Middleware Routing:** Tự động nhận diện hostname `quantri.`:
     - Truy cập gốc `/` rewrite nội bộ sang `/admin` (tự động điều hướng `/login` hoặc `/dashboard` theo trạng thái đăng nhập).
     - Truy cập các đường dẫn chức năng CMS (`/dashboard`, `/posts`, `/customers`, `/login`...) rewrite nội bộ sang `/admin/...`, duy trì URL sạch đẹp trên thanh địa chỉ.
     - Yêu cầu Web App Manifest `/manifest.webmanifest` được rewrite về Route Handler riêng `/api/manifest/admin`.
   - **Quản Trị Web App Manifest (`/api/manifest/admin`):** Khai báo tên app chính thức **"Quản trị Thanh Xuân"** (short_name: **"Quản trị Thanh Xuân"**), `start_url: "/"`, `display: "standalone"`, cho phép cài đặt app độc lập lên điện thoại.
   - **Chủ Động Nhắc Cài Đặt PWA (`PwaInstallPromptComponent`):** Phát hiện thiết bị di động chưa cài app, tự động hiển thị banner "Cài Đặt App Quản trị Thanh Xuân" sau 2.5s với nút "Cài đặt ngay" (hỗ trợ native prompt Chromium và modal hướng dẫn Safari iOS qua `IosInstallGuideModal`).
2. **Xử Lý Nút Back Mobile Cho Popup / Modal (Native App Back Button):**
   - Tích hợp bộ xử lý History Popstate vào component cốt lõi `Dialog` ([dialog.tsx](file:///root/Project_Thanh_Xuan_Company/fe-nextjs-thanhxuan-laundry/src/components/ui/dialog.tsx)): Khi mở bất kỳ Dialog/Modal nào, đẩy state ảo vào `history.pushState({ modalOpen: true }, '')`.
   - Khi người dùng bấm nút Back vật lý hoặc vuốt cạnh mép màn hình điện thoại, sự kiện `popstate` kích hoạt đóng modal mà không làm thoát trang hay nhảy về màn hình chính.
   - Khi đóng modal bằng nút X hoặc backdrop, tự động rút lui state ảo qua `history.back()`, giữ history stack luôn đồng bộ.

---

### 2.6. Tối Ưu Hóa Core Web Vitals (95-100), Triệt Tiêu Render-Blocking & Đột Phá SEO Local (Plan 67)

1. **Triệt Tiêu Render-Blocking & Tối Ưu Font (`next/font/google`):**
   - Loại bỏ hoàn toàn `@import` 10 fonts khỏi `globals.css` để xóa sạch cảnh báo CSS optimization và triệt tiêu render-blocking resource.
   - Sử dụng `Be_Vietnam_Pro` qua `next/font/google` tự động self-host nhúng thẳng `@font-face` vào HTML đầu trang, loại bỏ 100% round-trip latency tới máy chủ Google Fonts bên ngoài, đưa CLS = 0 và FCP < 0.8s.
2. **Tinh Giản PWA Trên Web Khách Hàng (Zero Interstitial):**
   - Gỡ bỏ hoàn toàn popup nhắc cài app PWA (`PwaInstallPromptComponent`) và Service Worker registration khỏi web khách hàng để bảo vệ trải nghiệm người dùng B2B, loại bỏ nguy cơ bị Google xử phạt Mobile Interstitials.
   - Giữ lại Web App Manifest (`manifest.webmanifest`) và icons W3C để bot tìm kiếm Google hiển thị Favicon/Logo thương hiệu uy tín trên kết quả tìm kiếm (Google SERP).
3. **Bộ Nhớ Đệm Tĩnh Gia Số ISR (Incremental Static Regeneration):**
   - Thiết lập `export const revalidate = 3600;` cho toàn bộ các trang công khai: `/`, `/vesinh`, `/dich-vu`, `/dich-vu/[...slug]`, `/tin-tuc`, `/tin-tuc/[...slug]`.
   - Trang web phản hồi tức thì từ bộ nhớ đệm RAM với TTFB < 50ms, giúp điểm Google PageSpeed đạt 95 - 100 điểm.
4. **Đột Phá SEO Local Schema.org & FAQ Rich Snippets:**
   - Nâng cấp Schema JSON-LD đa thực thể `["DryCleaningOrLaundry", "LocalBusiness"]` tại `src/app/layout.tsx` với địa bàn phục vụ 12 quận huyện nội thành Hà Nội, Hotline 24/7, chính sách thanh toán và bảng dịch vụ `hasOfferCatalog`.
   - Nhúng `FAQPage` Schema vào trang chủ và trang dịch vụ vệ sinh để hiển thị Rich Snippets câu hỏi thường gặp dạng accordion nổi bật trên Google Search di động.
5. **Tối Ưu Chuyển Đổi (CRO) Mobile Contact Bar:**
   - Chuẩn hóa fallback Hotline `0769 270 676` và link Zalo OA trong `DraggableFloatingContactComponent.tsx`, đảm bảo khách hàng liên hệ 1 chạm tức thì.

---

### 2.7. Hệ Thống Chuyển Động Điện Ảnh Sống Động (Cinematic Living Motion) & Tinh Gọn Mobile Header (Plan 68)

1. **Chuẩn Hóa Single-Row Mobile Header (54px):**
   - Ẩn dải TopBar đen khuyết marquee trên mobile (`hidden md:flex`), tiết kiệm 35px không gian hiển thị trên màn hình điện thoại.
   - Thay thế `flex-wrap` bằng thanh Header 1 hàng duy nhất: Logo thương hiệu bên trái, cụm 3 nút Quick-Action tinh gọn bên phải gồm Nút gọi hotline 1-chạm (📞), Nút bật/tắt thanh tìm kiếm trượt xuống (🔍), và Nút ThemeToggle (☀️/🌙).
2. **Cinematic Ambient Motion (Ken Burns & Vi Hạt Bọt Khí Nano):**
   - Áp dụng hiệu ứng máy quay điện ảnh Ken Burns Slow-Motion 25s loop mượt mà cho ảnh nền máy giặt công nghiệp ở Hero Banner (`animate-kenBurns`), triệt tiêu cảm giác brochure ảnh tĩnh.
   - Nhúng `FloatingCleanParticlesComponent` tạo luồng bọt khí nano và hơi nước lơ lửng trong suốt, truyền tải cảm giác vô trùng, tươi mới của xưởng giặt hiện đại.
3. **Dải Băng Chuyền Năng Lực Vô Tận 24/7 (`InfiniteProductionMarqueeComponent`):**
   - Tích hợp dải băng tải vô tận trôi ngang liên tục 60 FPS dưới chân Hero, hiển thị công suất 5+ tấn/ngày, 100% hóa chất Ecolab, đội xe 12 quận, cam kết đền bù 100% và hóa đơn VAT.
4. **Dây Chuyền Vận Hành Sản Xuất Tự Động Hóa 5 Bước (`AutomatedConveyorWorkflowComponent`):**
   - Mô hình hóa dây chuyền khép kín từ tiếp nhận xe tải $\rightarrow$ giặt khử khuẩn $\rightarrow$ sấy lồng $\rightarrow$ là hơi & gấp $\rightarrow$ đóng gói niêm phong.
   - Tích hợp tia sáng laser quang học (`shimmerLaser`) chạy liên tục giữa các trạm máy móc.
5. **Bộ Đếm Số Nhảy Tự Động (`AnimatedCounterComponent`) & Video Modal 4K:**
   - Sử dụng `requestAnimationFrame` kết hợp `IntersectionObserver` kích hoạt đếm số mượt mà khi cuộn tới các khối năng lực (5+ Tấn/ngày, 500+ Doanh nghiệp, 99.8% Sạch chuẩn, 24/7 Giao nhận). Kích hoạt lại nhịp nhàng mỗi lần lướt qua.
   - Nút xem video xưởng thực tế với hiệu ứng sóng âm (Radar Ripple) mở popup video 4K sắc nét (`HeroVideoModalComponent`).

---

### 2.8. Cập Nhật Nhận Diện Logo Web, TopBar Trắng Navy & Header Xanh Dương `#1181c0` (Plan 72)

1. **Bộ Logo Web & PWA Icons:**
   - Thay thế `public/logo.jpg`, `public/logo.webp`, `public/icon.svg`, `src/app/icon.svg` và tái tạo bộ PNG icons (`public/icons/*`) theo logo mới `THANH XUÂN` (xanh dương `#1181c0`, dấu `^` chữ `Â` cách điệu lá xanh lá `#2e9e4b`).
2. **TopBar Nền Trắng Chữ Xanh Navy (`PublicTopBarComponent.tsx`):**
   - Đổi nền từ `bg-slate-800` sang `bg-white` (`border-b border-slate-200`), chữ xanh navy (`text-blue-950`) và cập nhật nội dung marquee mặc định giới thiệu giải pháp vệ sinh công nghiệp và giặt ủi công nghiệp.
3. **Header Chính Nền Xanh Dương `#1181c0` Chữ Trắng (`PublicMainNavBarComponent.tsx`):**
   - Tích hợp font `Barlow_Condensed` (`--font-logo`) trong `src/app/layout.tsx` cho chữ `THANH XUÂN` màu trắng bên trái (bỏ dòng phụ `LAUNDRY & CLEANING`).
   - Đổi nền header chính sang `#1181c0` với chữ và icon trắng; bỏ mục menu `Trang chủ` trên desktop `<nav>` và giữ `<Link href="/">` gắn trực tiếp vào logo bên trái.





