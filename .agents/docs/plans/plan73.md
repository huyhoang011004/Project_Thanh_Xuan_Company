# Plan 73: Thiết Kế Lại Header & Mega Menu Kiểu Rentokil cho Web Thanh Xuân

> Status: Done | Created: 2026-12-08 | Prerequisite: Hoàn thành [Plan 74](file:///root/Project_Thanh_Xuan_Company/.agents/docs/plans/plan74.md) trước khi triển khai | Hệ thống: `fe-nextjs-thanhxuan-laundry` (`/root/services/thanhxuan/thanhxuan-laundry`)

---

## 1. Overview & Affected Files

### 1.1. Mục Tiêu & Phạm Vi
- **Mục tiêu:** Nâng cấp thanh điều hướng chính (`MainNavBar`) và bảng Mega Menu thả xuống (`SubMenu`) của website `fe-nextjs-thanhxuan-laundry` theo cấu trúc trực quan kiểu **Rentokil** (dựa trên 4 ảnh mẫu tham khảo) kết hợp bộ nhận diện đã triển khai ở Plan 72:
  1. **Giữ vững nhận diện Header Plan 72:**
     - Thanh `PublicMainNavBarComponent.tsx` giữ nền xanh dương `#1181c0`, toàn bộ chữ & icon màu trắng (`text-white`), logo `THANH XUÂN` font `Barlow_Condensed` màu trắng (đã bỏ `LAUNDRY & CLEANING`), bỏ nút `Trang chủ` trên desktop và gắn `<Link href="/">` vào logo bên trái.
     - Thanh `PublicTopBarComponent.tsx` giữ nền trắng chữ xanh navy (`text-blue-950`).
  2. **Cập nhật 3 mục Menu chính trên Desktop (`PublicMainNavBarComponent.tsx`):**
     - Thay 3 mục cũ (`Dịch vụ`, `Tin tức`, `Giới thiệu`) bằng 3 mục theo đúng cấu trúc Rentokil:
       1. **`Liên hệ chúng tôi`** (`key: "contact"`) -> mặc định click dẫn về `/lien-he`
       2. **`Dịch vụ và giải pháp của Thanh Xuân`** (`key: "services"`) -> mặc định click dẫn về `/dich-vu`
       3. **`Giới thiệu Thanh Xuân`** (`key: "about"`) -> mặc định click dẫn về `/gioi-thieu`
     - Khi hover hoặc đang active ở trang thuộc nhóm đó, tab hiển thị **gạch chân nổi bật ở cạnh dưới** (tương tự gạch chân đỏ của Rentokil, sử dụng `border-b-[3px] border-white` hoặc thanh indicator trắng trên nền `#1181c0` để tương phản rõ ràng).
  3. **Nâng cấp `PublicSubMenuComponent.tsx` thành Mega Menu Card + Line-Art Icon kiểu Rentokil:**
     - Bung dạng overlay (`absolute left-0 right-0 top-full`) nền trắng (`bg-white dark:bg-slate-900`) có bóng đổ và viền trên/dưới rõ nét, **không làm giật/đẩy nội dung trang** khi hover mở menu và **chỉ hiển thị khi hover/mở** (thay vì luôn mở thanh `h-12` cố định như trước).
     - Bên trong là hàng các **ô Card nằm ngang**, có đường kẻ phân cách dọc mảnh (`divide-x divide-slate-200 dark:divide-slate-800`), mỗi ô gồm:
       - **Icon line-art kích thước lớn** (`w-10 h-10` / `strokeWidth={1.35}`) màu xám xanh (`text-slate-500`) phía trên.
       - **Label văn bản** căn giữa phía dưới.
       - Khi hover card: đổi màu icon & text sang `#1181c0`, nền `bg-slate-50/80` và xuất hiện đường gạch chân `border-b-[3px] border-[#1181c0]` ở cạnh đáy card.
     - **Danh sách đầy đủ 3 nhóm Mega Menu:**
       - **Nhóm 1 — `Liên hệ chúng tôi` (3 ô):**
         1. `Thông tin công ty`
         2. `Dịch vụ vệ sinh công nghiệp toàn diện`
         3. `Liên hệ chúng tôi`
       - **Nhóm 2 — `Dịch vụ và giải pháp của Thanh Xuân` (4 ô):**
         1. `Dịch vụ giặt sấy công nghiệp`
         2. `Dịch vụ vệ sinh công nghiệp toàn diện`
         3. `Dịch vụ giặt đệm/sofa/rèm`
         4. `Các dịch vụ bổ sung`
       - **Nhóm 3 — `Giới thiệu Thanh Xuân` (6 ô):**
         1. `Giới thiệu Thanh Xuân`
         2. `Bền vững`
         3. `Vì sao chọn Thanh Xuân`
         4. `Thông tin công ty`
         5. `Tin tức`
         6. `Cơ hội nghề nghiệp`
- **Out of scope:**
  - Không tạo file page tĩnh riêng lẻ cho từng mục con; sử dụng luôn hệ thống danh mục động từ `/admin/categories` (`[...slug]/page.tsx`).
  - Không thay đổi cấu trúc MongoDB schema (`categories` collection đã có sẵn).

### 1.2. Assumptions & Open Questions
- **Assumptions:**
  - **Thứ tự triển khai:** Thực hiện **sau khi hoàn tất Plan 74** (đã thống nhất 1 cổng quản trị tại `fe-react-thanhxuan-admin` — `quantri.thanhxuanlaundry.com/categories`, và `/admin*` bên `thanhxuan-laundry` redirect sang cổng này).
  - Đường dẫn mã nguồn thực tế của `fe-nextjs-thanhxuan-laundry` là `/root/services/thanhxuan/thanhxuan-laundry` (theo `plan72.md`).
  - Các route hiện đang tồn tại trong `src/app/(public)/`: `/`, `/dich-vu`, `/dich-vu/[...slug]`, `/vesinh`, `/tin-tuc`, `/tin-tuc/[...slug]`, `/gioi-thieu`, `/gioi-thieu/[...slug]`, `/lien-he`.
  - Ô tìm kiếm nhanh (`search`) trên `PublicMainNavBarComponent.tsx` được giữ lại ở bên phải thanh nav desktop (thu gọn `max-w` hợp lý trên `md`/`lg` để 3 nhãn menu mới dài hơn không bị xuống dòng).
  - Trên mobile (`< md`), giữ `PublicMobileBottomNavComponent.tsx` cho thao tác ngón tay nhanh, có thể bổ sung link `/lien-he` hoặc giữ 4 tab hiện tại (`Trang chủ`, `Dịch vụ`, `Tin tức`, `Giới thiệu`) và bổ sung menu xổ nhanh nếu cần.
- **Open Questions:**
  - Không còn câu hỏi mở chặn triển khai; mọi slug mới sẽ được tạo sẵn vào collection `categories` (DB `laundry_express`) theo kiểu idempotent (chỉ thêm nếu chưa có slug) để hiển thị ngay trên `/admin/categories` và các trang `/gioi-thieu/<slug>`, `/dich-vu/<slug>`, đồng thời có fallback an toàn nếu danh mục bị ẩn/xóa.

### 1.3. Bảng File Ảnh Hưởng
| Path | Action | Lý do |
| :--- | :---: | :--- |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/headerMenuConfig.ts` | Add | Tách cấu hình 3 nhóm Mega Menu Rentokil (`contact`, `services`, `about`), icon Lucide, `targetSlug`, fallback `href`, và helper `resolveMegaMenuHref` tự kiểm tra slug từ cây danh mục DB |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/PublicMainNavBarComponent.tsx` | Edit | Cập nhật 3 tab menu (`Liên hệ chúng tôi`, `Dịch vụ và giải pháp của Thanh Xuân`, `Giới thiệu Thanh Xuân`), hiệu ứng gạch chân đáy tab khi hover/active, cân chỉnh responsive cho 3 label dài |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/PublicSubMenuComponent.tsx` | Edit | Thiết kế lại Mega Menu overlay nền trắng với card ngang, icon line-art to, divider dọc, hover indicator `#1181c0`, dùng `resolveMegaMenuHref` để trỏ vào `/gioi-thieu/<slug>` hoặc `/dich-vu/<slug>` khi DB có slug, fallback về trang cha khi chưa có |
| `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/HeaderClientWrapperComponent.tsx` | Edit | Phân tách rõ `hoveredMenu` (điều khiển mở Mega Menu) và `activeRouteMenu` (chỉ highlight tab đang đứng theo `pathname`, không tự bung Mega Menu che nội dung); truyền `serviceCategories`, `postCategories`, `aboutCategories` với type chuẩn; hỗ trợ đóng bằng `Escape` |
| MongoDB `laundry_express.categories` (qua script idempotent hoặc Backend API `/categories`) | Seed | Khởi tạo 7 danh mục chuẩn (`ABOUT`: `ben-vung`, `vi-sao-chon-thanh-xuan`, `thong-tin-cong-ty`, `co-hoi-nghe-nghiep`; `SERVICE`: `giat-say-cong-nghiep`, `giat-dem-sofa-rem`, `cac-dich-vu-bo-sung`) để quản trị được tại `/admin/categories` |
| `/root/Project_Thanh_Xuan_Company/.agents/docs/CODEBASE_ATLAS.md` | Edit | Bổ sung `headerMenuConfig.ts` vào mục Layout Public của `fe-nextjs-thanhxuan-laundry` |
| `/root/Project_Thanh_Xuan_Company/.agents/docs/srs_sdd/srs_sdd_fe_laundry.md` | Edit | Cập nhật đặc tả Navigation, Mega Menu kiểu Rentokil & cơ chế resolve slug chống 404 |
| `/root/Project_Thanh_Xuan_Company/.agents/docs/SRS_SDD.md` | Edit | Thêm 1 dòng Document History |
| `/root/Project_Thanh_Xuan_Company/.agents/docs/CHANGELOG.md` | Edit | Ghi nhật ký thực thi Plan 73 |

---

## 2. Technical Approach

### 2.1. Kiến Trúc & Hành Vi Tương Tác
1. **Tách State `hoveredMenu` vs `activeRouteMenu` (`HeaderClientWrapperComponent.tsx:43-51`):**
   - Trước đây `currentMenu = hoveredMenu || routeMenu` khiến `PublicSubMenuComponent` luôn mở cố định khi người dùng vào `/dich-vu`, `/tin-tuc`, `/gioi-thieu`.
   - Với Mega Menu kiểu Rentokil có chiều cao ~`150px`, nếu luôn mở sẽ che mất phần đầu trang. Do đó:
     - `activeRouteMenu`: xác định dựa trên `pathname` (`"contact"` cho `/lien-he`; `"services"` cho `/dich-vu`, `/vesinh`; `"about"` cho `/gioi-thieu`, `/tin-tuc`) -> dùng để **highlight / gạch chân tab tương ứng trên `PublicMainNavBarComponent`**.
     - `hoveredMenu`: chỉ set khi di chuột vào 1 trong 3 tab (`onMouseEnter`) hoặc click toggle trên thiết bị cảm ứng; reset về `null` khi `onMouseLeave` khỏi `<header>`, khi nhấn `Escape`, hoặc khi click chọn 1 link trong Mega Menu -> dùng để **đóng/mở `PublicSubMenuComponent`**.

2. **Thiết Kế Thanh Điều Hướng Chính (`PublicMainNavBarComponent.tsx`):**
   - Giữ nguyên màu nền `bg-[#1181c0] dark:bg-slate-900 text-white`, logo `THANH XUÂN` font `var(--font-logo)` trắng link về `/`, bỏ `LAUNDRY & CLEANING`, bỏ `Trang chủ`.
   - Khu vực `<nav>` desktop gồm 3 tab đặt sát đáy thanh header (`h-full flex items-stretch`):
     - `Liên hệ chúng tôi` (`contact`, href `/lien-he`)
     - `Dịch vụ và giải pháp của Thanh Xuân` (`services`, href `/dich-vu`)
     - `Giới thiệu Thanh Xuân` (`about`, href `/gioi-thieu`)
   - Indicator gạch chân đáy tab: sử dụng pseudo/border-bottom `border-b-[3px]` màu trắng (`border-white`) khi `hoveredMenu === tab.key || activeRouteMenu === tab.key` (hoặc `border-transparent` khi không active) để không làm nhảy chiều cao header.
   - Tối ưu không gian ngang (`md` / `lg` / `xl`): vì 3 tên tab mới khá dài (~75 ký tự tổng cộng), dùng `text-[13px] lg:text-sm xl:text-[15px] whitespace-nowrap` và đặt ô tìm kiếm ở bên phải với `w-44 lg:w-56 xl:w-72` (thay vì `xl:max-w-[550px]`) để thanh header luôn gọn trên 1 hàng từ `md` (`768px`) trở lên.

3. **Cấu Hình, Cơ Chế Tự Kiểm Tra Slug Chống 404 & Giao Diện Mega Menu (`headerMenuConfig.ts` + `PublicSubMenuComponent.tsx`):**
   - Tạo `headerMenuConfig.ts` định nghĩa type-safe cấu trúc 3 nhóm menu (không dùng `any`):
     ```ts
     export type HeaderMenuKey = "contact" | "services" | "about";
     export type CategoryType = "SERVICE" | "POST" | "ABOUT";

     export interface MegaMenuItem {
       id: string;
       label: string;
       href: string; // Fallback an toàn nếu DB chưa có slug
       categoryType?: CategoryType;
       targetSlug?: string; // Slug kỳ vọng trong /admin/categories
       iconKey:
         | "phone" | "building" | "sparkles" | "shirt" | "sofa"
         | "plusSquare" | "info" | "leaf" | "award" | "newspaper" | "briefcase";
     }
     ```
   - **Cơ chế `resolveMegaMenuHref` chống lỗi 404:**
     - `PublicHeaderComponent.tsx` hiện đã fetch sẵn `serviceCategories`, `postCategories`, `aboutCategories` từ Backend API và truyền xuống `HeaderClientWrapperComponent`.
     - Hàm `hasCategorySlug(nodes, slug)` duyệt đệ quy cả `children` trong cây danh mục tương ứng (`node.slug === targetSlug && node.is_active !== false`).
     - Nếu tìm thấy `targetSlug` trong DB -> trả về `/${prefix}/${targetSlug}` (`/gioi-thieu/${targetSlug}` với `ABOUT`, `/dich-vu/${targetSlug}` với `SERVICE`, `/tin-tuc/${targetSlug}` với `POST`).
     - Nếu chưa tồn tại hoặc đã bị Admin ẩn/xóa -> tự động fallback về `item.href` (trang cha hợp lệ `/gioi-thieu`, `/dich-vu`, `/vesinh`, `/lien-he`), đảm bảo **không bao giờ phát sinh link 404**.
   - **Mapping các mục, `targetSlug` & `href` fallback:**
     - **`contact` (`Liên hệ chúng tôi` - 3 ô):**
       - `Thông tin công ty` (`building`, `ABOUT` / `thong-tin-cong-ty`, fallback `/gioi-thieu`)
       - `Dịch vụ vệ sinh công nghiệp toàn diện` (`sparkles`, link trực tiếp `/vesinh`)
       - `Liên hệ chúng tôi` (`phone`, link trực tiếp `/lien-he`)
     - **`services` (`Dịch vụ và giải pháp của Thanh Xuân` - 4 ô):**
       - `Dịch vụ giặt sấy công nghiệp` (`shirt`, `SERVICE` / `giat-say-cong-nghiep`, fallback `/dich-vu`)
       - `Dịch vụ vệ sinh công nghiệp toàn diện` (`sparkles`, link trực tiếp `/vesinh`)
       - `Dịch vụ giặt đệm/sofa/rèm` (`sofa`, `SERVICE` / `giat-dem-sofa-rem`, fallback `/vesinh`)
       - `Các dịch vụ bổ sung` (`plusSquare`, `SERVICE` / `cac-dich-vu-bo-sung`, fallback `/dich-vu`)
     - **`about` (`Giới thiệu Thanh Xuân` - 6 ô):**
       - `Giới thiệu Thanh Xuân` (`info`, link trực tiếp `/gioi-thieu`)
       - `Bền vững` (`leaf`, `ABOUT` / `ben-vung`, fallback `/gioi-thieu`)
       - `Vì sao chọn Thanh Xuân` (`award`, `ABOUT` / `vi-sao-chon-thanh-xuan`, fallback `/gioi-thieu`)
       - `Thông tin công ty` (`building`, `ABOUT` / `thong-tin-cong-ty`, fallback `/gioi-thieu`)
       - `Tin tức` (`newspaper`, link trực tiếp `/tin-tuc`)
       - `Cơ hội nghề nghiệp` (`briefcase`, `ABOUT` / `co-hoi-nghe-nghiep`, fallback `/lien-he`)
   - **Khởi tạo 7 danh mục trong DB (`laundry_express.categories`):**
     - Khi thực thi `/act`, chạy 1 lần thao tác idempotent (kiểm tra theo `slug`, chưa có mới insert với `is_active: true`, không ghi đè nếu Admin đã chỉnh sửa) để tạo 7 danh mục:
       - `ABOUT`: `ben-vung` ("Bền vững"), `vi-sao-chon-thanh-xuan` ("Vì sao chọn Thanh Xuân"), `thong-tin-cong-ty` ("Thông tin công ty"), `co-hoi-nghe-nghiep` ("Cơ hội nghề nghiệp").
       - `SERVICE`: `giat-say-cong-nghiep` ("Dịch vụ giặt sấy công nghiệp"), `giat-dem-sofa-rem` ("Dịch vụ giặt đệm/sofa/rèm"), `cac-dich-vu-bo-sung` ("Các dịch vụ bổ sung").
     - Nhờ vậy, khi mở `/admin/categories` chị sẽ thấy sẵn 7 danh mục này để chỉnh mô tả, SEO meta hoặc gán bài viết; đồng thời nếu lỡ xóa/ẩn danh mục thì header tự fallback an toàn.
   - **Layout `PublicSubMenuComponent.tsx`:**
     - Đặt `hidden md:block absolute left-0 right-0 top-full w-full bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shadow-xl z-40`.
     - Bên trong `container mx-auto px-4`: dùng `grid` hoặc `flex justify-center` với `divide-x divide-slate-200 dark:divide-slate-800`:
       - Nhóm 3 ô: `max-w-3xl mx-auto grid grid-cols-3`
       - Nhóm 4 ô: `max-w-4xl mx-auto grid grid-cols-4`
       - Nhóm 6 ô: `max-w-6xl mx-auto grid grid-cols-6`
     - Mỗi ô là `<Link>` có `min-h-[144px] px-4 py-6 flex flex-col items-center justify-center gap-3 text-center group border-b-[3px] border-transparent hover:border-[#1181c0] hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-all`:
       - Icon ở trên (`w-10 h-10 text-slate-500 dark:text-slate-400 group-hover:text-[#1181c0] transition-colors`, `strokeWidth={1.35}`).
       - Label ở dưới (`text-xs lg:text-sm font-medium text-slate-700 dark:text-slate-200 group-hover:text-[#1181c0] leading-snug`).
     - Có thể giữ tùy chọn hiển thị thêm dải danh mục con động từ API (`serviceCategories`, `postCategories`, `aboutCategories`) hoặc giữ sạch đúng 3/4/6 ô như ảnh Rentokil để đảm bảo thẩm mỹ tối đa (khuyến nghị giữ sạch đúng số ô như ảnh Rentokil, tránh rườm rà).

---

## 3. Implementation Tasks (Checklist)

- [x] T1: `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/headerMenuConfig.ts` - Tạo file cấu hình `HEADER_MAIN_TABS`, `MEGA_MENU_ITEMS` (3 + 4 + 6 mục con kèm `categoryType`, `targetSlug`, fallback `href`) và hàm `resolveMegaMenuHref` duyệt đệ quy cây danh mục chống 404 (không dùng `any`) - Depends on: none
- [x] T2: `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/HeaderClientWrapperComponent.tsx` - Tách `hoveredMenu` và `activeRouteMenu`, thêm handler đóng Mega Menu khi nhấn `Escape` hoặc đổi route, truyền props + danh mục xuống `MainNavBar` và `SubMenu` - Depends on: T1
- [x] T3: `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/PublicMainNavBarComponent.tsx` - Cập nhật 3 tab menu Rentokil (`Liên hệ chúng tôi`, `Dịch vụ và giải pháp của Thanh Xuân`, `Giới thiệu Thanh Xuân`), gạch chân trắng cạnh đáy tab khi active/hover, giữ nguyên nền `#1181c0` + chữ trắng + logo `THANH XUÂN` font condensed trắng link `/` + bỏ `LAUNDRY & CLEANING` + bỏ `Trang chủ`, tinh chỉnh responsive ô search để không vỡ layout ở `md`/`lg` - Depends on: T1, T2
- [x] T4: `/root/services/thanhxuan/thanhxuan-laundry/src/components/layout/public/header/PublicSubMenuComponent.tsx` - Thiết kế lại Mega Menu overlay nền trắng với card ngang, icon line-art Lucide `strokeWidth={1.35}` ở trên, label ở dưới, divider dọc, hover border-bottom `#1181c0`, dùng `resolveMegaMenuHref` để tự kiểm tra slug từ DB; giữ file `< 200` dòng - Depends on: T1, T2
- [x] T5: DB `laundry_express.categories` - Chạy thao tác idempotent (kiểm tra tồn tại theo `slug` trước khi insert) để khởi tạo 7 danh mục chuẩn (`ben-vung`, `vi-sao-chon-thanh-xuan`, `thong-tin-cong-ty`, `co-hoi-nghe-nghiep`, `giat-say-cong-nghiep`, `giat-dem-sofa-rem`, `cac-dich-vu-bo-sung`) và kiểm tra hiển thị trên cổng quản trị `fe-react-thanhxuan-admin` (`/categories`, sau Plan 74) + không 404 khi truy cập URL danh mục - Depends on: Plan 74
- [x] T6: `/root/Project_Thanh_Xuan_Company/.agents/docs/*` - Đồng bộ `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md`, `SRS_SDD.md`, `CHANGELOG.md` sau khi kiểm thử thành công - Depends on: T3, T4, T5

---

## 4. Verification & Testing

### 4.1. Lệnh Kiểm Thử (chạy tại `/root/services/thanhxuan/thanhxuan-laundry`)
- Lint: `pnpm lint`
- Typecheck: `pnpm exec tsc --noEmit`
- Build: `pnpm build`
- UI / E2E check (nếu chạy dev server): kiểm tra bằng Playwright (`pnpm test:e2e` hoặc script kiểm tra visual desktop `1280px`/`1024px` và mobile `375px`).

### 4.2. Kịch Bản Kiểm Chứng
1. **Desktop (`1280px` & `1024px`):**
   - Header hiển thị nền xanh `#1181c0`, chữ trắng, logo `THANH XUÂN` trắng (không có `LAUNDRY & CLEANING`, không có `Trang chủ`), click logo điều hướng về `/`.
   - 3 mục menu `Liên hệ chúng tôi`, `Dịch vụ và giải pháp của Thanh Xuân`, `Giới thiệu Thanh Xuân` nằm gọn trên 1 hàng, không xuống dòng, không tràn vào ô tìm kiếm.
   - Hover lần lượt vào từng mục:
     - `Liên hệ chúng tôi` -> hiện đúng 3 card ngang (`Thông tin công ty`, `Dịch vụ vệ sinh công nghiệp toàn diện`, `Liên hệ chúng tôi`).
     - `Dịch vụ và giải pháp của Thanh Xuân` -> hiện đúng 4 card ngang (`Dịch vụ giặt sấy công nghiệp`, `Dịch vụ vệ sinh công nghiệp toàn diện`, `Dịch vụ giặt đệm/sofa/rèm`, `Các dịch vụ bổ sung`).
     - `Giới thiệu Thanh Xuân` -> hiện đúng 6 card ngang (`Giới thiệu Thanh Xuân`, `Bền vững`, `Vì sao chọn Thanh Xuân`, `Thông tin công ty`, `Tin tức`, `Cơ hội nghề nghiệp`).
   - Rời chuột khỏi `<header>` hoặc nhấn `Escape` hoặc click 1 card -> Mega Menu đóng lại, không che nội dung trang.
2. **Dark Mode & Mobile (`375px`):**
   - Mega Menu hỗ trợ `dark:bg-slate-900` và chữ sáng rõ khi bật Dark Mode.
   - Mobile không hiển thị Mega Menu desktop, thanh `PublicMobileBottomNavComponent` và nút Hotline/Search/ThemeToggle hoạt động bình thường.

### 4.3. Definition of Done
- `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build` pass tại `/root/services/thanhxuan/thanhxuan-laundry`.
- Không còn `any` trong các file vừa sửa, không file nào vượt 250 dòng.
- Đồng bộ đầy đủ `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md`, `SRS_SDD.md`, `CHANGELOG.md`.
- Commit và push lên nhánh `dev`.

---

## 5. Risks & Rollback

- **Rủi ro:**
  1. Tên 3 mục menu mới dài hơn đáng kể so với cũ (`Dịch vụ / Tin tức / Giới thiệu`), dễ gây chật hoặc rớt dòng ở breakpoint `md` (`768px - 1023px`).
     - *Giảm thiểu:* Dùng `whitespace-nowrap`, kích thước chữ linh hoạt (`text-xs lg:text-sm xl:text-[15px]`) và thu gọn độ rộng ô tìm kiếm ở `md`/`lg` (hoặc chuyển ô search thành nút icon mở rộng ở `md` nếu cần).
  2. Các đường dẫn anchor (`#ben-vung`, `#vi-sao-chon`, ...) chưa có id tương ứng trên trang đích sẽ chỉ mở đầu trang `/gioi-thieu` hoặc `/vesinh`.
     - *Giảm thiểu:* Đảm bảo route gốc (`/gioi-thieu`, `/vesinh`, `/dich-vu`, `/lien-he`, `/tin-tuc`) luôn hợp lệ, không 404; tập trung config trong `headerMenuConfig.ts` để cập nhật dễ dàng khi có trang/section riêng.
- **Rollback:**
  - Khôi phục 3 file header (`PublicMainNavBarComponent.tsx`, `PublicSubMenuComponent.tsx`, `HeaderClientWrapperComponent.tsx`) và xóa `headerMenuConfig.ts` qua `git checkout` nếu cần quay lại phiên bản cũ.

---

## Changelog

- 2026-12-08: Khởi tạo plan.
- 2026-12-08: Bổ sung cơ chế `resolveMegaMenuHref` tự kiểm tra slug từ `/admin/categories` (fallback an toàn chống 404) và task khởi tạo 7 danh mục chuẩn (`ABOUT` & `SERVICE`) vào MongoDB `laundry_express.categories`.
- 2026-12-08: Đánh dấu điều kiện tiên quyết thực hiện sau khi hoàn thành `plan74.md` (thống nhất quản trị `/categories` tại `fe-react-thanhxuan-admin`).

## Execution Log

- **2026-12-08:** Hoàn tất T1..T6.
  - Tạo `headerMenuConfig.ts` (206 dòng), cập nhật `HeaderClientWrapperComponent.tsx` (131 dòng), `PublicMainNavBarComponent.tsx` (191 dòng), `PublicSubMenuComponent.tsx` (110 dòng).
  - Seed idempotent 7 danh mục vào `laundry_express.categories` (5 inserted, 2 skipped do đã tồn tại).
  - Verify: `eslint` (4 file header), `tsc --noEmit`, `next build` pass; 7 route danh mục trả về HTTP 200.
  - Fix Review 73 (`R1–R5`): Thu gọn ô tìm kiếm thành icon toggle dưới `lg` và tinh chỉnh spacing `md`/`lg` chống tràn ngang; bổ sung `onFocus`/`onBlur`, `aria-haspopup`/`aria-expanded` và chạm lần 1 mở Mega Menu cho `touch`; bỏ `relative` thừa trên `<header>`, dọn props dư ở `PublicMobileBottomNavComponent` và `logoText2`, chỉnh lưới nhóm `about` sang `grid-cols-3 lg:grid-cols-6`. Verify lại `tsc --noEmit`, `eslint` (5 file header), `pnpm build` (`next build`) và SSR/7 route trên `next start` đều pass (Chromium Playwright chưa chạy được do máy chủ chưa cài binary Chromium).
  - Deviation: Không có.
