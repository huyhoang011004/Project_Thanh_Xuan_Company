# Review 73: Thiết Kế Lại Header & Mega Menu Kiểu Rentokil cho Web Thanh Xuân

> Plan: .agents/docs/plans/plan73.md | Reviewed: 2026-12-08 | Base: `0c97905` (`fe-nextjs-thanhxuan-laundry`), `e2e171b` (Docs) | Verdict: Request changes

## 1. Tóm tắt

Plan 73 đã hoàn thành cấu trúc dữ liệu, cấu hình Mega Menu kiểu Rentokil (3 nhóm 3/4/6 ô), cơ chế `resolveMegaMenuHref` chống 404, phân tách state `hoveredMenu` vs `activeRouteMenu` (kèm đóng bằng `Escape`/đổi route), seed 7 danh mục vào `laundry_express.categories` và đồng bộ đầy đủ 5 trụ cột tài liệu. Tuy nhiên, quá trình review phát hiện **2 Major** (thanh điều hướng bị tràn/chèn ép chiều ngang ở breakpoint `md` `768px` và nguy cơ tràn ở `lg` `1024px` do 3 nhãn tab dài đi kèm ô tìm kiếm cố định; thiếu hỗ trợ mở Mega Menu cho bàn phím/`touch` trên thiết bị `md`–`lg` như đã nêu ở Plan 73 mục 2.1.1) cùng **3 Minor** về CSS/props dư thừa và lưới 6 cột ở `md`.

## 2. Đối chiếu với Plan

| Task | Trạng thái | Ghi chú |
| :--- | :---: | :--- |
| T1 (`headerMenuConfig.ts`) | Đạt | Đã tách `HEADER_MAIN_TABS`, `MEGA_MENU_ITEMS` (3/4/6 ô), `hasCategorySlug` và `resolveMegaMenuHref` với đầy đủ type, không dùng `any`, dài 206 dòng (`headerMenuConfig.ts:1-206`). |
| T2 (`HeaderClientWrapperComponent.tsx`) | Đạt | Đã tách `hoveredMenu` và `activeRouteMenu` (`HeaderClientWrapperComponent.tsx:35-73`), đóng theo `pathname` đổi/rời `<header>`/phím `Escape` (`85-98`), truyền `serviceCategories`, `postCategories`, `aboutCategories` chuẩn type, dài 131 dòng. |
| T3 (`PublicMainNavBarComponent.tsx`) | Thiếu | Đã cập nhật 3 tab Rentokil, gạch chân trắng cạnh đáy, giữ nền `#1181c0` và logo `THANH XUÂN` trắng link `/` (`PublicMainNavBarComponent.tsx:57-103`, 191 dòng). Tuy nhiên, layout ngang bị tràn tại `md` (`768px`) và chật/tràn tại `lg` (`1024px`), đồng thời thiếu handler `onFocus`/toggle cảm ứng. |
| T4 (`PublicSubMenuComponent.tsx`) | Đạt | Đã chuyển thành Mega Menu overlay nền trắng `top-full`, card ngang icon Lucide `strokeWidth={1.35}`, divider dọc, hover `#1181c0`, dùng `resolveMegaMenuHref` (`PublicSubMenuComponent.tsx:51-110`, 110 dòng < 200). |
| T5 (Seed 7 danh mục `laundry_express.categories`) | Đạt (chưa kiểm chứng UI Admin) | API `GET /categories/tree?type=ABOUT` và `type=SERVICE` trả về đủ 7 slug với `is_active: true`; 7 URL `/gioi-thieu/...` và `/dich-vu/...` trên `127.0.0.1:3000` đều trả HTTP 200. Phần kiểm tra trực quan trên UI `fe-react-thanhxuan-admin/categories` chưa kiểm chứng trực tiếp. |
| T6 (Đồng bộ tài liệu `.agents/docs/*`) | Đạt | Đã cập nhật `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md`, `SRS_SDD.md`, `CHANGELOG.md` tại commit `e2e171b`. |

- **File ngoài phạm vi plan:** Không có (commit `0c97905` chỉ chạm đúng 4 file code nêu trong bảng Affected Files; commit `e2e171b` chỉ chạm `plan73.md` và 4 file docs).
- **Deviations đã báo:** Executor báo không có deviation. Tuy nhiên, thực tế mới chạy `eslint` trên 4 file header thay vì toàn repo `pnpm lint` (toàn repo còn lỗi sẵn ở các file khác) và chưa thấy bằng chứng kiểm chứng UI thực tế tại `1024px`/`1280px` bằng Playwright như mục 4.1–4.2 của plan.

## 3. Phát hiện

| ID | Mức độ | Vị trí (path:line) | Vấn đề | Hướng xử lý |
| :--- | :---: | :--- | :--- | :--- |
| R1 | Major | `thanhxuan-laundry/src/components/layout/public/header/PublicMainNavBarComponent.tsx:58-129` | Tràn/chèn ép layout ngang ở `md` (`768px`) và nguy cơ tràn ở `lg` (`1024px`). Tại `768px`, `.container` (`736px` khả dụng sau `px-4`) chứa logo `sm:text-3xl` (`shrink-0`, ~120px) + ô search `w-40` (`160px`) & `ThemeToggle` (`shrink-0`, tổng ~204px) + `gap-2` (`16px`) $\rightarrow$ `<nav>` chỉ còn ~396px (~324px cho text sau `px-2`/`gap-1`), trong khi 3 nhãn tab `whitespace-nowrap` dài tổng cộng 74 ký tự cần ~460px ở `text-xs`. Do `<nav>` dùng `min-w-0` không có `overflow-hidden`, dải tab tràn ra ngoài `<nav>` vào cụm tìm kiếm/logo. Tương tự tại `1024px` (`992px` khả dụng) với `lg:w-52` (`208px`), `lg:text-sm`, `lg:px-3`, `lg:gap-4`, text chỉ còn ~452px (ước tính cần ~533px), vi phạm kịch bản kiểm chứng `1024px` ở Plan 73 mục 4.2 và chưa áp dụng phương án giảm thiểu ở mục 5 (*thu gọn ô search thành icon mở rộng ở `md`/`lg`*). | Thu gọn ô tìm kiếm ở `md` (hoặc `md`–`lg`) thành nút icon mở thanh search tương tự mobile (chỉ hiện input dài từ `xl`), hoặc nới gọn `padding`/`gap` và dùng Playwright đo `scrollWidth <= clientWidth` + không chồng lấn bounding-box ở `768px`, `1024px`, `1280px`. |
| R2 | Major | `thanhxuan-laundry/src/components/layout/public/header/PublicMainNavBarComponent.tsx:83-99`, `HeaderClientWrapperComponent.tsx:66-93` | Thiếu mở Mega Menu bằng bàn phím (`onFocus`) và thiết bị cảm ứng (`md`–`lg`). Hiện tại `hoveredMenu` chỉ được set qua `onMouseEnter` trên `<div>` bọc tab, còn `onClick` trên `<Link>` lại set `hoveredMenu(null)` để điều hướng ngay. Người dùng bàn phím (`Tab`) không thể mở Mega Menu (dù `HeaderClientWrapperComponent.tsx:85-93` đã cài phím `Escape` để đóng), và người dùng tablet (`768px`–`1024px`) chạm vào tab sẽ chuyển trang ngay mà không truy cập được 13 mục con trong Mega Menu — lệch Plan 73 mục 2.1.1 (*"hoặc click toggle trên thiết bị cảm ứng"*). | Bổ sung `onFocus={() => setHoveredMenu(tab.key)}` (kèm đóng khi focus ra ngoài `<header>` qua `onBlur` kiểm tra `relatedTarget`), thêm nút toggle nhỏ hoặc xử lý chạm lần 1 mở Mega Menu trên màn hình không hover, và gắn `aria-expanded` / `aria-haspopup`. |
| R3 | Minor | `thanhxuan-laundry/src/components/layout/public/HeaderClientWrapperComponent.tsx:97` | `<header>` đặt đồng thời `sticky` và `relative` (`sticky top-0 z-50 transition-all relative`). Hai utility cùng đặt thuộc tính CSS `position`: trong build hiện tại `.relative` đứng trước `.sticky` nên `position: sticky` vẫn thắng, nhưng đây là xung đột thừa (bản thân `position: sticky` đã là containing block cho `PublicSubMenuComponent` dùng `absolute top-full`). | Xóa class `relative` thừa ở `<header>`. |
| R4 | Minor | `thanhxuan-laundry/src/components/layout/public/HeaderClientWrapperComponent.tsx:23,122-128`, `header/PublicMobileBottomNavComponent.tsx:9-18`, `header/PublicMainNavBarComponent.tsx:14` | Còn sót prop và field type dư thừa từ trước Plan 73: `HeaderClientWrapperComponent.tsx:123-127` vẫn truyền `currentMenu={activeRouteMenu}` (không được destructure/dùng trong `PublicMobileBottomNavComponent`), `setActiveParentCategory={() => {}}` (no-op dư thừa) và ép kiểu `as HeaderMenuKey \| null`; `logoText2?: string` vẫn tồn tại trong `PublicHeaderSettings` và `HeaderSettings` dù dòng phụ đã bị bỏ. | Gỡ bỏ `setActiveParentCategory` và prop không dùng ở `PublicMobileBottomNavComponent`, đồng thời dọn `logoText2` nếu không còn dùng. |
| R5 | Minor | `thanhxuan-laundry/src/components/layout/public/header/PublicSubMenuComponent.tsx:54` | Nhóm `about` dùng `grid-cols-6` cố định từ `md` (`768px`) trở lên. Tại `768px` (`736px` khả dụng), mỗi card chỉ rộng ~122px (~90px cho text sau `px-4`), khiến các nhãn dài như *"Dịch vụ vệ sinh công nghiệp toàn diện"* hoặc *"Vì sao chọn Thanh Xuân"* bị ngắt nhiều dòng chật chội. | Đổi nhóm `about` sang `md:grid-cols-3 lg:grid-cols-6` (hoặc `md:grid-cols-3 xl:grid-cols-6`) để giữ cân đối ở `768px` và vẫn đủ 6 cột ngang trên desktop chuẩn. |

## 4. Kết quả Verification

| Lệnh | Kết quả | Khớp với báo cáo của Executor? |
| :--- | :--- | :--- |
| `pnpm exec tsc --noEmit` | Pass (exit 0) | Khớp |
| `pnpm exec eslint` (4 file header Plan 73) | Pass (exit 0, 0 error, 0 warning) | Khớp |
| `pnpm lint` (toàn repo `thanhxuan-laundry`) | Fail (exit 1 — 36 errors, 5 warnings ở các file có sẵn ngoài phạm vi Plan 73 như `chinh-sach-bao-mat/page.tsx`, `dich-vu/page.tsx`, `gioi-thieu/page.tsx`, `PublicFooterComponent.tsx`, ...) | Lệch nhẹ với Plan 73 mục 4.1/4.3 (ghi `pnpm lint` pass), nhưng khớp với Execution Log của Executor (chỉ báo `eslint` 4 file header) |
| `pnpm build` (`next build`) | Pass (exit 0, compiled & TypeScript pass, 18/18 static pages + dynamic routes) | Khớp |
| `grep` kiểm tra `any`, `TODO`, `FIXME`, `console.log` trên 4 file header | Clean (không có vi phạm) | Khớp |
| `curl` 7 route danh mục trên `127.0.0.1:3000` & API `127.0.0.1:5001/categories/tree` | 7 URL đều HTTP 200; API trả về đủ 7 slug với `is_active: true` | Khớp |
| `curl -s http://127.0.0.1:3000/` kiểm tra HTML header đang chạy | Chưa thấy 3 nhãn mới (`Liên hệ chúng tôi`, `Dịch vụ và giải pháp của Thanh Xuân`, `Giới thiệu Thanh Xuân`) — server port 3000 vẫn đang phục vụ bản build cũ trước commit `0c97905` | Chưa deploy/restart service sau build |

## 5. Kiểm tra tài liệu (5 Trụ cột)

- `srs_sdd/srs_sdd_fe_laundry.md`: **Đã cập nhật** (`srs_sdd_fe_laundry.md:233-238`, bổ sung đặc tả 3 tab Rentokil, `PublicSubMenuComponent` overlay 3/4/6 ô và `resolveMegaMenuHref` chống 404).
- `DATABASE_DICTIONARY.md`: **Không cần cập nhật** (Plan 73 chỉ seed dữ liệu vào collection `categories` sẵn có, không đổi schema/field/index).
- `CODEBASE_ATLAS.md`: **Đã cập nhật** (`CODEBASE_ATLAS.md:197`, bổ sung `HeaderClientWrapperComponent.tsx`, `header/headerMenuConfig.ts`, `header/PublicMainNavBarComponent.tsx`, `header/PublicSubMenuComponent.tsx`, `header/PublicTopBarComponent.tsx`).
- `SRS_SDD.md`: **Đã cập nhật** (`SRS_SDD.md:230`, bổ sung dòng Document History cho Plan 73).
- `CHANGELOG.md`: **Đã cập nhật** (`CHANGELOG.md:14-21`, ghi nhận chi tiết Plan 73).

## 6. Open Questions

1. Tiến trình đang chạy `fe-nextjs-thanhxuan-laundry` ở port `3000` hiện vẫn phục vụ bản build cũ (Plan 72) chưa phản ánh commit `0c97905`: người dùng có cần restart/redeploy sau khi xử lý xong các finding của review này không?
2. 7 danh mục mới đã kiểm chứng có trong API `categories/tree`, nhưng trên giao diện `fe-react-thanhxuan-admin` (`/categories`) và kết quả chạy Playwright thực tế ở `768px` / `1024px` / `1280px` chưa được xác minh trực tiếp trong phiên review (do quy tắc không tự khởi động server).

## 7. Verdict & bước tiếp theo

- **Verdict:** **Request changes** (do còn **2 Major**: R1 tràn layout ngang ở `md`/`lg` và R2 thiếu hỗ trợ bàn phím/`touch` mở Mega Menu).
- **Bước tiếp theo:** Chạy `/act` để xử lý các finding `R1`, `R2` (và dọn luôn `R3`–`R5`), sau đó chạy kiểm thử Playwright thực tế ở `768px`, `1024px`, `1280px` và `375px` để xác nhận không tràn layout trước khi review Round 2.

---

## Round 2 - 2026-12-08

> Reviewed: 2026-12-08 | Base: `4830ba2` (`fe-nextjs-thanhxuan-laundry`), `e1e6241` (Docs) | Verdict: Approve

### 1. Trạng thái các Finding từ Round 1

| ID | Mức độ | Trạng thái | Đối chiếu khắc phục |
| :--- | :---: | :---: | :--- |
| R1 | Major | Đã xử lý | `PublicMainNavBarComponent.tsx:58-77,120,135-173,207-233` đổi logo sang `text-2xl xl:text-3xl`, ẩn ô search dài ở `md` (`hidden lg:flex`) thay bằng nút icon toggle drawer tìm kiếm (`flex lg:hidden w-9 h-9`), đồng thời thu gọn khoảng cách và kích thước `lg` (`lg:gap-3`, `lg:px-2`, `lg:text-[13px]`, `lg:w-40`) giúp 3 tab nằm gọn 1 hàng ở `md` (`768px`) và `lg` (`1024px`). (Lưu ý: mới kiểm chứng bằng tính toán layout & `next build`, chưa chạy đo bounding-box trên Chromium do máy chủ chưa có binary Chromium). |
| R2 | Major | Đã xử lý | `PublicMainNavBarComponent.tsx:36,86-119` dùng `onPointerEnter` (bỏ qua `e.pointerType === "touch"`), `onPointerDown` + `lastPointerTypeRef`, `onFocus` mở Mega Menu cho bàn phím, `onKeyDown` reset `lastPointerTypeRef` khi nhấn `Tab`/`Enter`, `onClick` chạm lần 1 mở Mega Menu trên `touch`, và bổ sung `aria-haspopup="true"` / `aria-expanded={isOpen}`; `HeaderClientWrapperComponent.tsx:98-102` thêm `onBlur` đóng Mega Menu khi focus rời `<header>`. |
| R3 | Minor | Đã xử lý | `HeaderClientWrapperComponent.tsx:96` đã bỏ class `relative` thừa trên `<header>`, chỉ giữ `sticky top-0 z-50 transition-all`. |
| R4 | Minor | Đã xử lý | `HeaderClientWrapperComponent.tsx:15-25,126`, `PublicMainNavBarComponent.tsx:10-16` và `PublicMobileBottomNavComponent.tsx:9-54` đã xóa `logoText2`, `MobileBottomNavProps`, `currentMenu`, `setActiveParentCategory={() => {}}` và `handleLinkClick` dư thừa. |
| R5 | Minor | Đã xử lý | `PublicSubMenuComponent.tsx:54-55,95` chuyển nhóm `about` sang `grid-cols-3 lg:grid-cols-6` kèm rule xử lý viền hàng 2 tại `md` (`[&>*:nth-child(4)]:border-l-0`, `border-t`) và `min-h-[120px] lg:min-h-[144px]`. |

### 2. Phát hiện mới (Round 2)

| ID | Mức độ | Vị trí (path:line) | Vấn đề | Hướng xử lý |
| :--- | :---: | :--- | :--- | :--- |
| R6 | Minor | `thanhxuan-laundry/src/components/layout/public/HeaderClientWrapperComponent.tsx:94-103` | Chưa có listener `pointerdown` ngoài `<header>` khi `hoveredMenu !== null`. Trên tablet cảm ứng (như iPadOS không tự focus `<Link>` khi chạm), nếu chạm mở Mega Menu rồi chạm vào vùng nội dung trống ngoài `<header>`, cả `onMouseLeave` lẫn `onBlur` đều có thể không kích hoạt. | Gắn `ref` cho `<header>` và đăng ký `pointerdown` trên `document` khi `hoveredMenu !== null` để đóng Mega Menu nếu `!headerRef.current?.contains(event.target as Node)`. |
| R7 | Minor | `thanhxuan-laundry/src/components/layout/public/header/PublicMainNavBarComponent.tsx:99-108`, `HeaderClientWrapperComponent.tsx:109-124`, `PublicSubMenuComponent.tsx:95` | (1) Do `<PublicMainNavBarComponent />` đứng trước `<PublicSubMenuComponent />` trong DOM, khi nhấn `Tab` từ tab 1 (`contact`) focus chuyển sang tab 2 (`services`) và `onFocus` ghi đè `hoveredMenu`, nên người dùng chỉ dùng `Tab` chưa vào được các link con của tab 1 & 2; ngoài ra `onKeyDown` reset `lastPointerTypeRef` chỉ gắn trên tab `<Link>` nên chạm tab rồi quay lại `Tab` từ logo thì tab 1 vẫn thấy `"touch"`. (2) Ở `PublicSubMenuComponent.tsx:95`, `hover:border-[#1181c0]` đổi màu cả 4 cạnh viền (gồm đường phân cách dọc `divide-x` và `border-t` hàng 2 ở `md`) thay vì chỉ cạnh đáy. | Có thể bổ sung điều hướng bàn phím (hoặc nút toggle riêng / phím `ArrowDown` chuyển focus vào Mega Menu) và đổi `hover:border-[#1181c0]` thành `hover:border-b-[#1181c0]` ở đợt tinh chỉnh UI sau. |

### 3. Kết quả Verification (Round 2)

| Lệnh | Kết quả | Khớp với báo cáo của Executor? |
| :--- | :--- | :--- |
| `pnpm exec tsc --noEmit` (`thanhxuan-laundry`) | Pass (exit 0) | Khớp |
| `pnpm exec eslint` (5 file header Plan 73) | Pass (exit 0) | Khớp |
| `pnpm build` (`next build`, `thanhxuan-laundry`) | Pass (exit 0 — compiled, TypeScript pass, 18/18 static pages + dynamic routes) | Khớp |
| `grep` kiểm tra `any`, `TODO`, `FIXME`, `console.log`, `@ts-ignore` trên 5 file header | Clean (không có vi phạm) | Khớp |
| Kiểm tra tài liệu 5 trụ cột (commit `e1e6241` & `e2e171b`) | Đã đồng bộ `srs_sdd_fe_laundry.md:236-238`, `CHANGELOG.md:7-14`, `CODEBASE_ATLAS.md:197`, `SRS_SDD.md:230` (`DATABASE_DICTIONARY.md` không cần đổi) | Khớp |
| `curl -s http://127.0.0.1:3000/` | HTTP 200, vẫn đang chạy bản build cũ trước Plan 73 | Cần restart service port 3000 khi triển khai |
| Playwright E2E (`768px`, `1024px`, `1280px`, `375px`) | Chưa chạy trong phiên review (máy chủ chưa cài Chromium binary) | Khớp với `plan73.md:211` |

### 4. Verdict & bước tiếp theo (Round 2)

- **Verdict:** **Approve** (0 Blocker, 0 Major, 2 Minor tồn đọng nhẹ `R6`–`R7`).
- **Bước tiếp theo:** Toàn bộ `R1`–`R5` từ Round 1 đã được xử lý, `tsc --noEmit`, `eslint` (5 file header), `pnpm build` và 5 trụ cột tài liệu đều đạt. Có thể đóng Plan 73 và restart service `fe-nextjs-thanhxuan-laundry` (port 3000) khi triển khai; `R6`–`R7` có thể gộp tinh chỉnh ở đợt bảo trì UI/accessibility sau (hoặc test trực quan thêm trên trình duyệt ở `768px`/`1024px`/`1280px`).
