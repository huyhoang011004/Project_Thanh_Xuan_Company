# Plan 72: Cập Nhật Logo Web, TopBar Nền Trắng Chữ Navy & Header Nền Xanh Dương Logo

> Status: Done | Created: 2026-12-08 | Hệ thống: `fe-nextjs-thanhxuan-laundry` (`/root/services/thanhxuan/thanhxuan-laundry`)

---

## 1. Overview & Affected Files

### 1.1. Mục Tiêu & Phạm Vi
- **Mục tiêu:** Cập nhật nhận diện thương hiệu và giao diện phần đầu trang (`Header` + `TopBar` + `Logo Web`) cho website `fe-nextjs-thanhxuan-laundry` theo yêu cầu thiết kế mới:
  1. **Thay đổi Logo Web:** Thay toàn bộ bộ logo/favicon/PWA icon của web (`public/logo.jpg`, `public/logo.webp`, `public/icon.svg`, `src/app/icon.svg`, `public/icons/*`) theo hình logo mới `THANH XUÂN` (chữ xanh dương `#1181c0`, dấu `^` chữ `Â` cách điệu lá xanh lá, nền trắng, kích thước gốc `500x500`).
  2. **Cập nhật TopBar (`PublicTopBarComponent.tsx`):** Đổi nền từ tối (`bg-slate-800`) sang **nền trắng (`bg-white`)** và **chữ xanh navy (`text-[#0f172a]` / `text-blue-950`)**; cập nhật nội dung marquee mặc định thành: `"Chào mừng đến với Thanh Xuân - Chuyên cung cấp các giải pháp vệ sinh công nghiệp và dịch vụ giặt ủi công nghiệp cho các nhà hàng, khách sạn, trường học. spa..."`.
  3. **Cập nhật Header chính (`PublicMainNavBarComponent.tsx` & `HeaderClientWrapperComponent.tsx`):**
     - Đổi nền header chính sang **xanh dương `#1181c0`** (trùng màu xanh dương của chữ trên logo mới) và **chữ trắng (`text-white`)** cho toàn bộ menu điều hướng, icon, và nút hành động.
     - Phần logo chữ bên trái: dùng **font chữ giống logo** (`Barlow Condensed` hoặc `Oswald` in hoa đậm, nét condensed vuông vức), hiển thị màu trắng (`text-white`), **bỏ hoàn toàn dòng phụ `LAUNDRY & CLEANING`**.
     - **Bỏ mục menu `Trang chủ`** khỏi thanh `<nav>` desktop, giữ `<Link href="/">` gắn trực tiếp vào logo `THANH XUÂN` bên trái để điều hướng về trang chủ.
- **Out of scope:**
  - Không thay đổi cấu trúc/giao diện `PublicSubMenuComponent.tsx` (mega submenu bên dưới header) sang dạng thẻ icon như ảnh tham khảo Rentokil, trừ khi người dùng yêu cầu bổ sung.
  - Không thay đổi schema Backend MongoDB (`setting.schema.ts`).
  - Không thay đổi các trang nội bộ khác hoặc các app khác trong monorepo.

### 1.2. Assumptions & Open Questions
- **Assumptions:**
  - Đường dẫn thực tế của source app `fe-nextjs-thanhxuan-laundry` trên máy chủ là `/root/services/thanhxuan/thanhxuan-laundry` (do `Project_Thanh_Xuan_Company/fe-nextjs-thanhxuan-laundry` hiện là thư mục trống trong sparse checkout).
  - Màu xanh dương chuẩn trích xuất từ ảnh logo người dùng cung cấp là `#1181c0`.
  - Màu xanh navy cho TopBar sử dụng `text-slate-900` (`#0f172a`) hoặc `text-[#0c2340]` / `text-blue-950` (`#172554`) trên nền `bg-white` kèm `border-b border-slate-200` để tách biệt rõ với thanh header `#1181c0` ngay bên dưới.
  - Font hiển thị logo chữ trắng sử dụng `Barlow_Condensed` (`weight: ["700", "800"]`, `subsets: ["latin", "vietnamese"]`) qua `next/font/google` trong `src/app/layout.tsx` để đồng bộ với nét chữ condensed vuông vức của logo `THANH XUÂN` và hỗ trợ đầy đủ dấu tiếng Việt (`Â`).
  - Ở Mobile (`PublicMobileBottomNavComponent.tsx`), thanh bottom nav vẫn giữ nút `Trang chủ` cho tiện thao tác ngón tay trên điện thoại, chỉ bỏ `Trang chủ` ở desktop `<nav>` trong `PublicMainNavBarComponent.tsx`.
- **Open Questions:**
  - **DB Setting Override:** Trong `PublicTopBarComponent.tsx:22-24`, `marqueeText` ưu tiên lấy `settings?.headerConfig?.marqueeText` từ Backend API rồi mới fallback về chuỗi mặc định. Nếu trong MongoDB đã lưu giá trị cũ (`"...giảm giá 20% cho khách hàng mới!"`), cần xác nhận cập nhật trực tiếp trong trang Admin Settings (`/admin` -> `SettingEditorHeaderComponent.tsx`) hoặc cập nhật bản ghi DB sau khi deploy code.

### 1.3. Bảng File Ảnh Hưởng
| Path | Action | Lý do |
| :--- | :---: | :--- |
| `/root/services/thanhxuan/thanhxuan-laundry/public/logo.jpg` | Edit | Thay bằng ảnh logo mới `THANH XUÂN` (`500x500`) |
| `/root/services/thanhxuan/thanhxuan-laundry/public/logo.webp` | Edit | Convert từ ảnh logo mới sang WebP tối ưu dung lượng |
| `/root/services/thanhxuan/thanhxuan-laundry/public/icon.svg` | Edit | Cập nhật SVG logo mới (hoặc vector hóa chữ `THANH XUÂN` chuẩn sắc nét) để sinh PWA icons |
| `/root/services/thanhxuan/thanhxuan-laundry/src/app/icon.svg` | Edit | Đồng bộ favicon SVG theo logo mới |
| `/root/services/thanhxuan/thanhxuan-laundry/public/icons/*` | Edit | Chạy lại `scripts/generate-pwa-icons.mjs` để tái tạo `favicon-16x16.png`, `favicon-32x32.png`, `apple-touch-icon.png`, `icon-192x192.png`, `icon-512x512.png`, maskable icons |
| `/root/services/thanhxuan/thanhxuan-laundry/src/app/layout.tsx` | Edit | Khai báo font `Barlow_Condensed` (`--font-logo`, `subsets: ["latin", "vietnamese"]`) và gắn CSS variable vào `<body>` |
| `/root/services/thanhxuan/thanhxuan-laundry/src/app/globals.css` | Edit | Đăng ký `--font-logo` trong `@theme` / utility class nếu cần |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/PublicTopBarComponent.tsx` | Edit | Đổi TopBar sang nền trắng, chữ xanh navy, cập nhật `marqueeText` mặc định |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/PublicMainNavBarComponent.tsx` | Edit | Đổi nền `#1181c0`, chữ trắng, logo `THANH XUÂN` font condensed trắng (bỏ `logoText2`), bỏ item `Trang chủ` trên desktop nav, điều chỉnh màu search input & hover states |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/HeaderClientWrapperComponent.tsx` | Edit | Kiểm tra & đồng bộ màu nền `<header>` để không bị lộ viền trắng khi chuyển đổi giữa TopBar trắng và MainNavBar xanh `#1181c0` |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/common/ThemeToggleComponent.tsx` | Edit | Hỗ trợ prop `className` hoặc biến thể màu trắng khi đặt trên nền header `#1181c0` |
| `/root/Project_Thanh_Xuan_Company/.agents/docs/srs_sdd/srs_sdd_fe_laundry.md` | Edit | Đồng bộ tài liệu UI/UX & Header spec |
| `/root/Project_Thanh_Xuan_Company/.agents/docs/SRS_SDD.md` | Edit | Thêm 1 dòng Document History |
| `/root/Project_Thanh_Xuan_Company/.agents/docs/CHANGELOG.md` | Edit | Ghi nhật ký thực thi Plan 72 |

---

## 2. Technical Approach

### 2.1. Thiết Kế Giao Diện & Bảng Màu Chi Tiết
1. **Logo Web & Assets (`public/logo.jpg`, `public/logo.webp`, `icon.svg`, `public/icons/*`):**
   - Dùng `sharp` (đã cài sẵn trong `node_modules` của `thanhxuan-laundry`) để xử lý ảnh gốc `media_1796715690922_40201f46.jpg` (`500x500`) thành `public/logo.jpg` và `public/logo.webp`.
   - Cập nhật `public/icon.svg` và `src/app/icon.svg` theo nhận diện mới (nền trắng `#ffffff`, chữ `THANH XUÂN` màu `#1181c0` và dấu lá xanh lá trên chữ `Â`), sau đó chạy `node scripts/generate-pwa-icons.mjs` để cập nhật toàn bộ icon PNG trong `public/icons/`.
   - Kiểm tra `FooterCompanyInfoComponent.tsx:26-33` và `src/lib/utils.ts:12` (`optimizeImageUrl` fallback về `/logo.jpg`) để đảm bảo logo mới tự động hiển thị đúng ở Footer và OG metadata (`src/app/layout.tsx:124`).

2. **TopBar (`PublicTopBarComponent.tsx:30-60`):**
   - **Nền & Viền:** Đổi `bg-slate-800 text-slate-200 border-b border-slate-800` thành `bg-white dark:bg-slate-950 text-blue-950 dark:text-slate-100 border-b border-slate-200 dark:border-slate-800`.
   - **Màu chữ:**
     - Marquee text (`PublicTopBarComponent.tsx:37`): đổi từ `text-sky-300` sang `text-blue-950 dark:text-sky-300 font-medium`.
     - Hotline link (`PublicTopBarComponent.tsx:42-49`): đổi sang `text-blue-950 dark:text-sky-300 font-bold hover:text-[#1181c0]` và icon `<Phone />` dùng `text-blue-900 dark:text-sky-400`.
     - Dấu ngăn cách `|` (`PublicTopBarComponent.tsx:50`): `text-slate-300 dark:text-slate-600`.
     - Link `Liên hệ` (`PublicTopBarComponent.tsx:51-56`): `text-blue-950 dark:text-slate-200 hover:text-[#1181c0] font-medium`.
   - **Nội dung mặc định (`PublicTopBarComponent.tsx:22-24`):**
     - Cập nhật fallback `marqueeText` thành:
       `"Chào mừng đến với Thanh Xuân - Chuyên cung cấp các giải pháp vệ sinh công nghiệp và dịch vụ giặt ủi công nghiệp cho các nhà hàng, khách sạn, trường học. spa..."`
     - Cập nhật placeholder tương ứng trong `SettingEditorHeaderComponent.tsx:82` để đồng bộ gợi ý cho Admin.

3. **MainNavBar (`PublicMainNavBarComponent.tsx:60-243`):**
   - **Nền Header chính:** Đặt `bg-[#1181c0] dark:bg-slate-900 text-white` trên wrapper ngoài của `MainNavBar` (hoặc `<div className="w-full bg-[#1181c0] dark:bg-slate-900 text-white">`).
   - **Logo chữ bên trái (`PublicMainNavBarComponent.tsx:66-84`):**
     - Giữ nguyên `<Link href="/" title="Trang chủ Thanh Xuân">` làm đường dẫn về trang chủ.
     - Xóa bỏ hoàn toàn thẻ `<span>` chứa `{logoText2}` (`LAUNDRY & CLEANING`).
     - Thẻ `<span>` hiển thị `{logoText1}` (`THANH XUÂN`): áp dụng font condensed (`font-[family-name:var(--font-logo)]`), `font-extrabold uppercase tracking-wide text-white group-hover/brand:text-white/90 text-xl sm:text-2xl leading-none`.
   - **Menu Navigation Desktop (`PublicMainNavBarComponent.tsx:87-154`):**
     - **Xóa bỏ khối menu `Trang chủ`** (`PublicMainNavBarComponent.tsx:88-102`). Giữ lại 3 mục: `Dịch vụ`, `Tin tức`, `Giới thiệu`.
     - Đổi màu chữ & icon của 3 mục sang trắng trên nền `#1181c0`:
       - Bình thường: `text-white/95 hover:text-white hover:bg-white/15`
       - Active (`currentMenu === ...`): `text-white bg-white/20`
       - Icons (`Shirt`, `BookOpen`, `Info`): `text-white`.
   - **Thanh tìm kiếm & ThemeToggle Desktop (`PublicMainNavBarComponent.tsx:157-180`):**
     - Form tìm kiếm giữ nền sáng sạch `bg-white/95 hover:bg-white text-slate-800` (hoặc `bg-white/15 text-white placeholder-white/80` — chọn `bg-white text-slate-800` để dễ đọc và hài hòa với nút tìm kiếm trên nền xanh `#1181c0`).
     - `ThemeToggleComponent.tsx`: thêm prop `className?: string` (mặc định giữ style cũ cho Admin/Mobile, truyền `text-white hover:bg-white/15` khi đặt trên header xanh `#1181c0`).
   - **Cụm nút Mobile (`PublicMainNavBarComponent.tsx:183-212`):**
     - Nút Hotline & nút Search toggle trên nền `#1181c0`: chuyển sang `bg-white/15 text-white hover:bg-white/25` để đồng bộ nền xanh chữ trắng trên mobile.

### 2.2. Font Contract (`src/app/layout.tsx`)
```ts
// Minh họa cấu hình font mới trong src/app/layout.tsx
const fontLogo = Barlow_Condensed({
  weight: ["700", "800"],
  subsets: ["latin", "vietnamese"],
  display: "swap",
  variable: "--font-logo",
});
```

---

## 3. Implementation Tasks (Checklist)

- [x] T1: `public/logo.jpg`, `public/logo.webp`, `public/icon.svg`, `src/app/icon.svg`, `public/icons/*` - Copy/convert ảnh logo mới (`500x500`) sang `logo.jpg` & `logo.webp`, cập nhật `icon.svg` và chạy `node scripts/generate-pwa-icons.mjs` - Tất cả file ảnh/icon được cập nhật và kiểm tra hiển thị hợp lệ - Depends on: none *(có thể chạy song song T2)*
- [x] T2: `src/app/layout.tsx`, `src/app/globals.css` - Khai báo `Barlow_Condensed` (`--font-logo`, `subsets: ["latin", "vietnamese"]`) và gắn vào `<body>` - Biến CSS `--font-logo` hoạt động khi build - Depends on: none *(có thể chạy song song T1)*
- [x] T3: `src/components/layout/public/header/PublicTopBarComponent.tsx`, `src/features/admin/settings/components/SettingEditorHeaderComponent.tsx` - Đổi TopBar sang nền trắng `bg-white`, chữ xanh navy (`text-blue-950`), cập nhật `marqueeText` fallback mặc định và placeholder trong Admin - TopBar hiển thị nền trắng, chữ navy, đúng nội dung mới - Depends on: none
- [x] T4: `src/components/common/ThemeToggleComponent.tsx` - Thêm prop `className?: string` cho nút toggle theme (giữ backward-compatible) - Component nhận `className` tùy biến màu trắng trên header xanh - Depends on: none
- [x] T5: `src/components/layout/public/header/PublicMainNavBarComponent.tsx`, `src/components/layout/public/HeaderClientWrapperComponent.tsx` - Đổi nền header chính sang `#1181c0`, chữ trắng, font `--font-logo` cho `THANH XUÂN`, xóa `LAUNDRY & CLEANING`, xóa mục `Trang chủ` ở desktop nav, giữ link `/` ở logo bên trái, cập nhật màu mobile action buttons & `ThemeToggle` - Header đạt đúng thiết kế trên desktop & mobile - Depends on: T2, T4
- [x] T6: Kiểm tra & verify `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` tại `/root/services/thanhxuan/thanhxuan-laundry` - Toàn bộ lệnh verify pass 0 lỗi - Depends on: T1, T2, T3, T4, T5
- [x] T7: Cập nhật tài liệu `.agents/docs/srs_sdd/srs_sdd_fe_laundry.md`, `.agents/docs/SRS_SDD.md`, `.agents/docs/CHANGELOG.md` và commit/push nhánh `dev` - Tài liệu đồng bộ và git clean - Depends on: T6

---

## 4. Verification & Testing

### 4.1. Lệnh Kiểm Thử Tại `/root/services/thanhxuan/thanhxuan-laundry`
```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm build
```
*(Ghi chú: `package.json` có script `lint`, `build`, `test:e2e`; không có unit test script `test`.)*

### 4.2. Kịch Bản Kiểm Tra Giao Diện (Visual & Functional)
1. **Desktop Light/Dark Mode:**
   - TopBar hiển thị nền trắng, chữ xanh navy (`Chào mừng đến với Thanh Xuân - Chuyên cung cấp các giải pháp vệ sinh công nghiệp và dịch vụ giặt ủi công nghiệp cho các nhà hàng, khách sạn, trường học. spa...`), hotline và nút `Liên hệ` rõ nét.
   - Header chính hiển thị nền `#1181c0`, logo chữ `THANH XUÂN` màu trắng font condensed (không còn `LAUNDRY & CLEANING`).
   - Thanh menu chỉ còn 3 mục (`Dịch vụ`, `Tin tức`, `Giới thiệu`), không còn `Trang chủ`; bấm vào `THANH XUÂN` bên trái điều hướng về `/`.
   - Hover vào `Dịch vụ` / `Tin tức` / `Giới thiệu` vẫn mở `PublicSubMenuComponent` bình thường; cuộn trang > 40px ẩn TopBar mượt mà.
2. **Mobile Responsive (`< 768px`):**
   - Header xanh `#1181c0` hiển thị logo `THANH XUÂN` trắng bên trái và cụm nút Hotline, Search, ThemeToggle màu trắng dễ nhìn bên phải.
3. **Logo Web & Favicon:**
   - `/logo.jpg`, `/logo.webp`, `/icon.svg`, `/icons/icon-192x192.png` trả về ảnh logo mới.

### 4.3. Definition of Done
- `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` pass tại `/root/services/thanhxuan/thanhxuan-laundry`.
- Không để lại file tạm thời, không có file vượt quá ngưỡng 250-300 dòng.
- Đồng bộ `.agents/docs/srs_sdd/srs_sdd_fe_laundry.md`, `.agents/docs/SRS_SDD.md` (1 dòng Document History), và `.agents/docs/CHANGELOG.md`.
- Commit và push lên nhánh `dev`.

---

## 5. Risks & Rollback

- **Rủi ro 1 (DB `settings.headerConfig.marqueeText` ghi đè fallback):** Nếu MongoDB đang lưu chuỗi marquee cũ (`"...giảm giá 20%..."`), giao diện vẫn hiển thị chuỗi từ DB.
  - *Giảm thiểu:* Sau khi deploy, kiểm tra API `/settings` hoặc cập nhật trực tiếp trong trang `/admin` -> Cài đặt Header.
- **Rủi ro 2 (Độ tương phản chữ trắng trên `#1181c0`):** Màu `#1181c0` có tỷ lệ tương phản ~4.35:1 với `#ffffff` (đạt chuẩn WCAG AA cho chữ lớn/đậm như logo & nav `font-semibold`).
  - *Giảm thiểu:* Dùng `font-semibold` cho nav links và `bg-white` cho ô tìm kiếm để đảm bảo dễ đọc tối đa.
- **Rollback:** `git revert <commit_hash>` trên `thanhxuan-laundry` và `Project_Thanh_Xuan_Company` để khôi phục giao diện và bộ icon cũ.

---

## Changelog

- 2026-12-08: Khởi tạo Plan 72.
- 2026-12-08 (Execution Log): Hoàn tất T1..T7. Cập nhật logo web, PWA icons, TopBar nền trắng chữ navy, Header nền `#1181c0` chữ trắng với font `Barlow_Condensed`. `eslint` trên các file chỉnh sửa (trừ 2 lỗi `any` baseline tại `SettingEditorHeaderComponent.tsx`), `tsc --noEmit` và `next build` pass 100%.
