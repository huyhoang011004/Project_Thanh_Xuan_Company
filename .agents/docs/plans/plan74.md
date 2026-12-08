# Plan 74: Đồng Bộ & Hoàn Thiện Cổng Quản Trị `fe-react-thanhxuan-admin` và Ngưng Sử Dụng `/admin` tại `fe-nextjs-thanhxuan-laundry`

> Status: Done | Created: 2026-12-08 | Hệ thống: `fe-react-thanhxuan-admin` (`/root/services/thanhxuan/fe-react-thanhxuan-admin`) & `fe-nextjs-thanhxuan-laundry` (`/root/services/thanhxuan/thanhxuan-laundry`)

---

## 1. Overview & Affected Files

### 1.1. Mục Tiêu & Phạm Vi
- **Mục tiêu:** Thống nhất sử dụng duy nhất cổng quản trị tập trung `fe-react-thanhxuan-admin` (`quantri.thanhxuanlaundry.com`) bằng cách:
  1. **Track A (`fe-react-thanhxuan-admin`) — Vá lỗi, đồng bộ parity & nâng cấp UI điều hướng:**
     - **Sửa Upload ảnh Settings:** Chuyển 10 component trong `src/features/settings/components/` đang gọi `fetch("/api/upload")` (vốn là Next.js Route Handler) sang helper dùng `apiClient` gọi trực tiếp Backend `/upload/image`.
     - **Khôi phục trình soạn thảo `articles` đầy đủ:** Đưa lại `RichTextEditorComponent` (Tiptap), UI **SEO Meta** (`title`, `description`, `keywords`), **Trợ lý AI** (sửa lỗi double `/api/api/...`), **Auto-save**, chọn danh mục phân cấp `/categories/tree` cho đủ 3 loại (`SERVICE`, `POST`, `ABOUT`), gửi `sortFilter` lên API và chuẩn hóa endpoint xóa/khôi phục/xóa hàng loạt khớp với Backend.
     - **Sửa lỗi `contacts`, `users`, `dashboard`:**
       - Fix bug nút **"Xóa vĩnh viễn"** trong `ContactTrashModal.tsx` (`handleDelete(contact._id, true)`) và chuẩn hóa endpoint `contacts`.
       - Fix `AccountManagerPage.tsx` không gửi `password: ""` khi cập nhật tài khoản để trống mật khẩu.
       - Kiểm tra & đồng bộ `DashboardPage.tsx` với endpoint Backend thực tế (`/dashboard/stats` vs `/dashboard/overview`), bổ sung bảng Liên hệ mới nhất.
     - **Header (`Header.tsx`):** Thêm nút **Đăng xuất nhanh** ngay cạnh icon/avatar tài khoản.
     - **Sidebar (`Sidebar.tsx` + `TenantContext.tsx`):** Gắn link chuyển sang **trang khách hàng** (mở tab mới, tự động theo tenant đang chọn: `thanhxuanlaundry.com` hoặc `chuyennhatietkiem.vn`) khi nhấn vào icon `TX` hoặc chữ thương hiệu (`Thanh Xuân` / `Chuyển Nhà`) ở đầu Sidebar.
  2. **Track B (`fe-nextjs-thanhxuan-laundry`) — Tạm cất (Archive) `/admin` & Redirect sang `fe-react-thanhxuan-admin`:**
     - **Không xóa vội code `/admin` cũ:** Di chuyển toàn bộ `src/app/(admin)/`, `src/features/admin/`, `src/components/layout/admin/` sang thư mục lưu trữ ngoài `src/` là `_archive_admin/` (tại `/root/services/thanhxuan/thanhxuan-laundry/_archive_admin/`) để Next.js hoàn toàn không route, không compile, nhưng vẫn còn nguyên mã nguồn đối chiếu khi cần.
     - Tách `IArticle` sang `src/features/public/articles/` và cập nhật 7 file public đang import từ `@/features/admin/articles`.
     - Cập nhật `src/middleware.ts` để mọi truy cập `/admin`, `/admin/*` hoặc subdomain `quantri.*` đều **redirect sang `https://quantri.thanhxuanlaundry.com`** (cấu hình qua biến môi trường `NEXT_PUBLIC_ADMIN_URL`).
- **Out of scope:**
  - Chưa xóa vĩnh viễn thư mục `_archive_admin/` trong đợt này (chỉ xóa ở plan dọn dẹp sau khi vận hành ổn định trên `fe-react-thanhxuan-admin`).
  - Không thay đổi cấu trúc MongoDB schema.

### 1.2. Assumptions & Open Questions
- **Assumptions:**
  - `fe-react-thanhxuan-admin` nằm tại `/root/services/thanhxuan/fe-react-thanhxuan-admin`, chạy trên port `3003` (`quantri.thanhxuanlaundry.com` & `quantri.chuyennhatietkiem.vn`).
  - Backend `be-nestjs-thanhxuan` cung cấp endpoint `/upload/image` (nhận `multipart/form-data` + Bearer token).
  - Biến môi trường cấu hình URL trang khách bên `fe-react-thanhxuan-admin`: `VITE_LAUNDRY_PUBLIC_URL` (fallback `https://thanhxuanlaundry.com`) và `VITE_MOVING_PUBLIC_URL` (fallback `https://chuyennhatietkiem.vn`).
  - Biến môi trường cấu hình URL trang quản trị bên `fe-nextjs-thanhxuan-laundry`: `NEXT_PUBLIC_ADMIN_URL` (fallback `https://quantri.thanhxuanlaundry.com`).
- **Open Questions:**
  - **Cài đặt `@tiptap/*` cho `fe-react-thanhxuan-admin`:** Hiện `package.json` của `fe-react-thanhxuan-admin` chưa có `@tiptap/react` và các extension. Khi thực thi `/act`, cần xác nhận cài đặt bộ `@tiptap/react`, `@tiptap/starter-kit`, `@tiptap/extension-*` (giống phiên bản ở `thanhxuan-laundry/package.json`) để khôi phục `RichTextEditorComponent`.
  - **Endpoint Dashboard & Articles/Contacts trên Backend:** Trước khi sửa `useAdminArticles.ts`, `useAdminContacts.ts`, `DashboardPage.tsx`, `/act` cần đối chiếu nhanh với Controller thực tế trong `be-nestjs-thanhxuan` để đảm bảo 100% khớp route Backend.

### 1.3. Bảng File Ảnh Hưởng

#### Track A — `fe-react-thanhxuan-admin` (`/root/services/thanhxuan/fe-react-thanhxuan-admin`)
| Path | Action | Lý do |
| :--- | :---: | :--- |
| `src/app/TenantContext.tsx` | Edit | Bổ sung `publicUrl` vào `TENANT_CONFIGS` cho `laundry` và `moving` |
| `src/components/layout/Header.tsx` | Edit | Thêm nút **Đăng xuất nhanh** (`LogOut`) cạnh cụm User Profile |
| `src/components/layout/Sidebar.tsx` | Edit | Bọc icon `TX` + chữ `{brandTitle}` bằng thẻ `<a href={config.publicUrl} target="_blank" rel="noopener noreferrer">` để chuyển sang trang khách |
| `src/lib/upload.ts` (hoặc `src/services/upload.service.ts`) | Add | Helper upload ảnh dùng `apiClient.post("/upload/image", ...)` thay thế `fetch("/api/upload")` |
| `src/features/settings/components/**` (10 file gọi `/api/upload`) | Edit | Thay `fetch("/api/upload")` bằng helper upload qua `apiClient` |
| `package.json` | Edit | Bổ sung `@tiptap/*` cho `RichTextEditorComponent` (nếu dùng lại Tiptap giống Next.js) |
| `src/features/articles/**` (`ArticleEditorPage.tsx`, `ArticleEditorBasicComponent.tsx`, `ArticleEditorAiAssistantComponent.tsx`, `useAdminArticles.ts`, ...) | Edit | Khôi phục RichTextEditor, SEO Meta, AI Assistant (fix double `/api/api`), 3 loại danh mục `/categories/tree`, `sortFilter` & endpoints chuẩn Backend |
| `src/features/contacts/modals/ContactTrashModal.tsx` & `useAdminContacts.ts` | Edit | Fix truyền `permanent = true` khi xóa vĩnh viễn và đồng bộ endpoints |
| `src/features/users/AccountManagerPage.tsx` | Edit | Lược bỏ `password` khỏi payload nếu để trống khi cập nhật |
| `src/features/dashboard/DashboardPage.tsx` | Edit | Đối chiếu & đồng bộ endpoint stats thực tế từ Backend, bổ sung bảng Liên hệ mới nhất |

#### Track B — `fe-nextjs-thanhxuan-laundry` (`/root/services/thanhxuan/thanhxuan-laundry`)
| Path | Action | Lý do |
| :--- | :---: | :--- |
| `src/features/public/articles/public-articles.types.ts` (hoặc `index.ts`) | Add/Edit | Export interface `IArticle` độc lập với `admin` |
| 7 file `src/features/public/**` & `src/app/(public)/tin-tuc/[...slug]/page.tsx` | Edit | Đổi `import { IArticle } from "@/features/admin/articles"` sang `@/features/public/articles` |
| `src/app/(admin)/`, `src/features/admin/`, `src/components/layout/admin/` | Move | Di chuyển sang `_archive_admin/` ở gốc `thanhxuan-laundry` để lưu trữ đối chiếu, không compile/route |
| `src/middleware.ts` | Edit | Redirect mọi truy cập `/admin`, `/admin/*` hoặc `quantri.*` về `NEXT_PUBLIC_ADMIN_URL` (`https://quantri.thanhxuanlaundry.com`) |
| `src/components/pwa/PwaInstallPromptComponent.tsx` | Edit | Dọn bỏ check `pathname.startsWith("/admin")` nếu không còn route `/admin` |

#### Tài liệu hệ thống (`/root/Project_Thanh_Xuan_Company/.agents/docs/`)
| Path | Action | Lý do |
| :--- | :---: | :--- |
| `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md`, `srs_sdd_fe_admin.md`, `SRS_SDD.md`, `CHANGELOG.md` | Edit | Đồng bộ kiến trúc 1 cổng Admin tập trung & ghi nhật ký Plan 74 |

---

## 2. Technical Approach

### 2.1. Track A — `fe-react-thanhxuan-admin`
1. **Header — Nút Đăng xuất nhanh (`src/components/layout/Header.tsx:81-98`):**
   - Lấy `logout` từ `useAuth()` và `navigate` từ `useNavigate()`.
   - Ngay bên phải khối `User Profile Clickable Avatar`, thêm `<button type="button" onClick={handleLogout} title="Đăng xuất nhanh" aria-label="Đăng xuất nhanh">` với icon `<LogOut className="w-4 h-4 md:w-5 md:h-5" />` (và text `Đăng xuất` ẩn trên mobile `hidden xl:inline`), style đỏ nhẹ khi hover (`hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 dark:hover:text-red-400`).
2. **Sidebar — Chuyển sang trang khách (`src/components/layout/Sidebar.tsx:87-102` + `TenantContext.tsx:9-41`):**
   - Bổ sung `publicUrl` vào `TenantConfig`:
     - `laundry`: `import.meta.env.VITE_LAUNDRY_PUBLIC_URL || 'https://thanhxuanlaundry.com'`
     - `moving`: `import.meta.env.VITE_MOVING_PUBLIC_URL || 'https://chuyennhatietkiem.vn'`
   - Thay `<div className="flex items-center gap-3 ...">` ở đầu Sidebar thành `<a href={config.publicUrl} target="_blank" rel="noopener noreferrer" title={\`Xem trang khách (\${config.brandName})\`} className="flex items-center gap-3 group ...">` kèm icon `<ExternalLink className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity text-blue-500" />` cạnh `{brandTitle}` (khi sidebar không collapse).
3. **Upload Ảnh Settings qua `apiClient`:**
   - Tạo `uploadImageFile(file: File): Promise<string>` dùng `apiClient.post("/upload/image", formData, { headers: { "Content-Type": "multipart/form-data" } })`, tự động đính kèm Bearer token & `x-tenant-id` từ interceptor của `apiClient`.
   - Thay toàn bộ 10 chỗ gọi `fetch("/api/upload")` trong `src/features/settings/components/` bằng helper dùng chung này (không lặp logic).
4. **Articles, Contacts, Users, Dashboard Parity:**
   - Đối chiếu endpoint thực tế ở `be-nestjs-thanhxuan` trước khi sửa `useAdminArticles.ts`, `useAdminContacts.ts`, `DashboardPage.tsx`.
   - Khôi phục `ArticleEditorModal` / `ArticleEditorPage` đủ RichTextEditor, tab SEO Meta, AI Assistant (sửa path `/ai/models`, `/ai/generate-content` không lặp `/api`), Auto-save và cây danh mục 3 loại (`SERVICE`, `POST`, `ABOUT`).
   - Sửa `ContactTrashModal.tsx:55` truyền `true` vào `handleDelete(contact._id, true)` khi xóa vĩnh viễn.
   - Sửa `AccountManagerPage.tsx:39-45` chỉ gửi `password` khi `data.password?.trim()` khác rỗng.

### 2.2. Track B — `fe-nextjs-thanhxuan-laundry`
1. **Tách `IArticle` sang Public:**
   - Tạo/chuyển interface `IArticle` sang `src/features/public/articles/public-articles.types.ts` và re-export tại `src/features/public/articles/index.ts`.
   - Cập nhật 7 file đang import `IArticle` từ `@/features/admin/articles`.
2. **Tạm cất (Archive) phần Admin vào `_archive_admin/`:**
   - Di chuyển:
     - `src/app/(admin)/` -> `_archive_admin/app_admin/`
     - `src/features/admin/` -> `_archive_admin/features_admin/`
     - `src/components/layout/admin/` -> `_archive_admin/layout_admin/`
   - Kiểm tra `ProfileModal.tsx` (chỉ được dùng bởi `AdminHeaderComponent.tsx` cũ -> nếu không dùng ở public thì chuyển cùng vào `_archive_admin/` hoặc giữ sạch không import `@/features/admin/`).
   - Kiểm tra `tsconfig.json` đảm bảo `_archive_admin` nằm ngoài `src/` hoặc trong `exclude` để `tsc --noEmit` và `next build` không quét vào.
3. **Redirect `/admin*` sang `fe-react-thanhxuan-admin` (`src/middleware.ts`):**
   - Ở `src/middleware.ts`: nếu `isQuantriSubdomain` hoặc `pathname === '/admin'` hoặc `pathname.startsWith('/admin/')`, trả về `NextResponse.redirect(new URL(targetPath, adminBaseUrl))` với `adminBaseUrl = process.env.NEXT_PUBLIC_ADMIN_URL || 'https://quantri.thanhxuanlaundry.com'` (map `/admin/articles` -> `/articles`, `/admin/login` -> `/login`, `/admin` -> `/dashboard`).

---

## 3. Implementation Tasks (Checklist)

### Track A — `fe-react-thanhxuan-admin`
- [x] T1: `src/app/TenantContext.tsx` & `src/components/layout/Sidebar.tsx` - Thêm `publicUrl` theo tenant và gắn link mở trang khách hàng khi nhấn vào icon `TX` hoặc chữ `{brandTitle}` trên Sidebar - Depends on: none
- [x] T2: `src/components/layout/Header.tsx` - Thêm nút Đăng xuất nhanh cạnh icon tài khoản, gọi `logout()` và điều hướng `/login` - Depends on: none
- [x] T3: `src/services/upload.service.ts` & 10 file trong `src/features/settings/components/` - Tạo helper upload ảnh qua `apiClient` (`/upload/image`) và thay thế toàn bộ `fetch("/api/upload")` - Depends on: none
- [x] T4: `src/features/contacts/modals/ContactTrashModal.tsx`, `useAdminContacts.ts`, `src/features/users/AccountManagerPage.tsx` - Fix xóa vĩnh viễn contact (`permanent = true`), kiểm tra & đồng bộ endpoint contacts, lược bỏ `password` rỗng khi sửa user - Depends on: none
- [x] T5: `src/features/articles/**` & `package.json` - Khôi phục RichTextEditor (Tiptap), SEO Meta UI, AI Assistant (fix double `/api/api`), 3 loại danh mục `/categories/tree`, `sortFilter`, chuẩn hóa endpoints xóa/khôi phục khớp Backend - Depends on: T3
- [x] T6: `src/features/dashboard/DashboardPage.tsx` - Đối chiếu Backend controller và đồng bộ API stats + bảng Liên hệ mới nhất (bỏ mock fallback sai lệch) - Depends on: none

### Track B — `fe-nextjs-thanhxuan-laundry`
- [x] T7: `src/features/public/articles/**` & 7 file public - Tách `IArticle` sang `public/articles` và cập nhật toàn bộ import - Depends on: none
- [x] T8: `_archive_admin/` & `tsconfig.json` - Di chuyển `src/app/(admin)`, `src/features/admin`, `src/components/layout/admin` (và `ProfileModal.tsx` nếu chỉ phục vụ admin) sang `_archive_admin/` để lưu trữ đối chiếu; đảm bảo `tsc` và `next build` loại trừ `_archive_admin` - Depends on: T7
- [x] T9: `src/middleware.ts` & `src/components/pwa/PwaInstallPromptComponent.tsx` - Chuyển toàn bộ `/admin*` và `quantri.*` sang redirect về `NEXT_PUBLIC_ADMIN_URL` (`https://quantri.thanhxuanlaundry.com`) - Depends on: T8

### Đồng Bộ Tài Liệu
- [x] T10: `/root/Project_Thanh_Xuan_Company/.agents/docs/*` - Cập nhật `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md`, `srs_sdd_fe_admin.md`, `SRS_SDD.md`, `CHANGELOG.md` - Depends on: T1..T9

---

## 4. Verification & Testing

### 4.1. Lệnh Kiểm Thử
- **Tại `/root/services/thanhxuan/fe-react-thanhxuan-admin`:**
  - `pnpm exec tsc --noEmit` (hoặc `pnpm build` vì `package.json` chạy `tsc -b && vite build`)
- **Tại `/root/services/thanhxuan/thanhxuan-laundry`:**
  - `pnpm lint`
  - `pnpm exec tsc --noEmit`
  - `pnpm build`

### 4.2. Kịch Bản Kiểm Chứng
1. **`fe-react-thanhxuan-admin`:**
   - Nhấn nút Đăng xuất nhanh cạnh icon tài khoản trên Header -> clear token và chuyển về `/login`.
   - Nhấn vào icon `TX` hoặc chữ `Thanh Xuân` / `Chuyển Nhà` trên Sidebar -> mở tab mới tới đúng trang khách theo tenant đang chọn.
   - Vào `Cài đặt` -> thử upload ảnh -> gọi đúng `/upload/image` kèm Bearer token, không còn gọi `/api/upload`.
   - Vào `Bài viết` -> tạo/sửa bài viết có RichTextEditor, SEO Meta, AI Assistant và chọn được cả danh mục `SERVICE`, `POST`, `ABOUT`.
   - Vào `Liên hệ` -> Thùng rác -> bấm "Xóa vĩnh viễn" -> xóa hẳn khỏi DB.
2. **`fe-nextjs-thanhxuan-laundry`:**
   - Truy cập các trang public (`/`, `/dich-vu`, `/vesinh`, `/tin-tuc`, `/gioi-thieu`, `/lien-he`) hoạt động bình thường, build không lỗi import `IArticle`.
   - Truy cập `/admin` hoặc `/admin/articles` -> redirect thẳng sang `https://quantri.thanhxuanlaundry.com/dashboard` hoặc `/articles`.
   - Mã nguồn admin cũ vẫn còn nguyên trong `_archive_admin/` để đối chiếu.

### 4.3. Definition of Done
- Build & Typecheck pass trên cả `fe-react-thanhxuan-admin` và `fe-nextjs-thanhxuan-laundry`.
- Đồng bộ đầy đủ tài liệu trong `.agents/docs/`.
- Commit và push lên nhánh `dev`.

---

## 5. Risks & Rollback

- **Rủi ro:**
  1. Một số endpoint giữa bản Next.js Admin cũ và React Admin mới có thể gọi khác route ở Backend NestJS (`articles`, `contacts`, `dashboard`).
     - *Giảm thiểu:* Bắt buộc kiểm tra Controller thực tế trong `be-nestjs-thanhxuan` trước khi sửa service bên `fe-react-thanhxuan-admin`.
  2. Chuyển `src/app/(admin)` sang `_archive_admin/` có thể làm gãy build nếu còn file public hoặc `tsconfig.json` trỏ nhầm vào.
     - *Giảm thiểu:* Kiểm tra kỹ bằng `grep` toàn repo và chạy `pnpm exec tsc --noEmit && pnpm build` ngay sau khi di chuyển.
- **Rollback:**
  - Vì phần admin cũ được cất nguyên vẹn trong `_archive_admin/` (chưa xóa), có thể `mv` ngược lại `src/` và `git checkout src/middleware.ts` bất kỳ lúc nào nếu cần khôi phục tức thì.

---

## Changelog

- 2026-12-08: Khởi tạo plan.

## Execution Log

- **2026-12-08:** Hoàn tất T1..T10. Đã xử lý toàn bộ 5 blockers & 2 warnings từ Independent Review Gate (đồng bộ `bulk-delete` cho xóa vĩnh viễn/dọn thùng rác, đọc `categoryIds` & `seoMeta` từ Backend, chuẩn hóa role `admin`/`staff` trong `AccountEditorModal.tsx`, map route `/admin/*` trong `middleware.ts`). Build & Typecheck pass 100% trên cả `fe-react-thanhxuan-admin` và `fe-nextjs-thanhxuan-laundry`.
- **2026-12-08 (Khắc phục Review 74 — R1..R6):**
  - `R1` (`be-nestjs-thanhxuan`): Cập nhật `AiController` thành `@Controller(['ai', 'api/ai'])` để tương thích cả proxy Nginx (`/api/` -> `/`) lẫn gọi trực tiếp `/api/ai`; bổ sung unit test trong `ai.controller.spec.ts`.
  - `R2` (`fe-react-thanhxuan-admin`): Cập nhật `api.service.ts` forward `opts` (bỏ `cache`), bỏ query param `apiKey` và truyền `x-ai-api-key` qua header kèm debounce ở `ArticleEditorAiAssistantComponent.tsx` & `useArticleAiAssistant.ts`.
  - `R4` (`be-nestjs-thanhxuan` & `fe-react-thanhxuan-admin`): Bổ sung `GET /v1/moving/articles/detail/:id` (validate `Types.ObjectId.isValid` + unit test `moving-articles.service.spec.ts`); đồng bộ `articles.service.ts`, `useAdminArticles.ts`, `ArticleEditorPage.tsx`, `ArticleEditorModal.tsx`, `ArticleEditorSettingsComponent.tsx` cho cả tenant `laundry` và `moving`.
  - `R5`–`R6` (`fe-react-thanhxuan-admin`): Kiểm tra `!formData.content.trim()` trong `handleAutoSave`, dọn 3 file dead code (`ArticlesListPage.tsx`, `useArticles.ts`, `articles.types.ts`), tách `RichTextColorPickers.tsx` & `useArticleAiAssistant.ts` giữ file gọn `< 250–300` dòng, thay inline SVG bằng `Search` ở `AccountManagerPage.tsx`.
  - `R3` (`.agents/docs/`): Đồng bộ `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md`, `srs_sdd_fe_admin.md`, `CHANGELOG.md`.
