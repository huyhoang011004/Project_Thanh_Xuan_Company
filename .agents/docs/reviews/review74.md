# Review 74: Đồng Bộ & Hoàn Thiện Cổng Quản Trị `fe-react-thanhxuan-admin` và Ngưng Sử Dụng `/admin` tại `fe-nextjs-thanhxuan-laundry`

> Plan: .agents/docs/plans/plan74.md | Reviewed: 2026-12-08 | Base: `f2bf1d0` (`fe-react-thanhxuan-admin`), `6dc9fab` (`fe-nextjs-thanhxuan-laundry`), `26bd854` (Docs) | Verdict: Request changes

## 1. Tóm tắt

Plan 74 đã triển khai khá đầy đủ cả hai track: khôi phục trình soạn thảo Tiptap + SEO Meta + upload qua `apiClient` (`uploadImageFile`) + đồng bộ endpoint `contacts`/`articles`/`dashboard`/`users` + nút Đăng xuất nhanh và link trang khách trên `fe-react-thanhxuan-admin`, đồng thời cô lập `/admin` cũ của `fe-nextjs-thanhxuan-laundry` sang `_archive_admin/` và redirect `/admin*` / `quantri.*` về cổng quản trị tập trung. Tuy nhiên, quá trình review phát hiện **1 Blocker** (AI Assistant sẽ bị 404 trên production do `AiController` dùng `@Controller('api/ai')` trong khi Nginx cắt bỏ tiền tố `/api/`), **3 Major** (truyền AI API key sai kênh qua query param; thiếu cập nhật 3/5 trụ cột tài liệu; đứt gãy luồng multi-tenant `moving` ở `ArticleEditorModal` & `useAdminArticles`), và **2 Minor**.

## 2. Đối chiếu với Plan

| Task | Trạng thái | Ghi chú |
| :--- | :---: | :--- |
| T1 (`TenantContext.tsx`, `Sidebar.tsx` — link trang khách theo tenant) | Đạt | Đã bổ sung `publicUrl` (`VITE_LAUNDRY_PUBLIC_URL`, `VITE_MOVING_PUBLIC_URL`) và thẻ `<a target="_blank" rel="noopener noreferrer">` trên logo/tên thương hiệu ở `Sidebar.tsx:89-109`. |
| T2 (`Header.tsx` — nút Đăng xuất nhanh) | Đạt | Đã thêm nút `LogOut` gọi `logout()` và điều hướng `/login` (`Header.tsx:22-25,106-115`). |
| T3 (`upload.service.ts` & 10 file `settings/components/`) | Đạt | Đã tạo `uploadImageFile` (`upload.service.ts:7-26`) dùng `apiClient.post('/upload/image')` và thay thế toàn bộ 10 chỗ gọi `/api/upload` (đã grep xác nhận không còn `api/upload` trong `src/`). |
| T4 (`ContactTrashModal.tsx`, `useAdminContacts.ts`, `AccountManagerPage.tsx`, `AccountEditorModal.tsx`) | Đạt | Đã truyền `permanent = true` tại `ContactTrashModal.tsx:55`, đồng bộ `bulk-delete`/`bulk-trash`/`bulk-restore`/`restore`/`patch status`, lược bỏ `password` rỗng (`AccountManagerPage.tsx:43-45`) và chuẩn hóa role `admin`/`staff` (`AccountEditorModal.tsx:53`). |
| T5 (`src/features/articles/**` & `package.json`) | Thiếu | Đã cài `@tiptap/*` (`3.35.2`), khôi phục `RichTextEditorComponent`, SEO Meta, 3 loại danh mục `/categories/tree`, `sortFilter`, endpoints xóa/khôi phục. Nhưng AI Assistant bị lệch route `/api/ai` vs Nginx (`/ai` -> 404), gửi `apiKey` qua query param thay vì header `x-ai-api-key`, và `ArticleEditorModal`/`useAdminArticles` bỏ qua tenant `moving`. |
| T6 (`DashboardPage.tsx`) | Đạt | Đã đồng bộ `GET /dashboard/stats` (`DashboardController`), bỏ mock fallback và bổ sung danh sách Liên hệ mới nhất (`DashboardPage.tsx:40-51,181-236`). |
| T7 (`public-articles.types.ts` & 7 file public) | Đạt | Đã tách `IArticle` sang `src/features/public/articles/public-articles.types.ts` và cập nhật toàn bộ import trong `src/` (không còn import `@/features/admin`). |
| T8 (`_archive_admin/`, `tsconfig.json`, `eslint.config.mjs`) | Đạt | Đã chuyển `src/app/(admin)`, `src/features/admin`, `src/components/layout/admin`, `ProfileModal.tsx` sang `_archive_admin/`; `tsconfig.json` và `eslint.config.mjs` đã loại trừ `_archive_admin`. |
| T9 (`src/middleware.ts`, `PwaInstallPromptComponent.tsx`) | Đạt | Đã redirect `/admin`, `/admin/*` và `quantri.*` về `NEXT_PUBLIC_ADMIN_URL` kèm map route `/admin/articles/create`, `/admin/articles/:id`, `/admin/accounts`, `/admin/settings/:tab`; đã bỏ `pathname.startsWith("/admin")` khỏi `PwaInstallPromptComponent.tsx`. |
| T10 (Đồng bộ 5 trụ cột tài liệu) | Thiếu | Commit `26bd854` chỉ cập nhật `SRS_SDD.md`, `CHANGELOG.md` và `plan74.md`; chưa cập nhật `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md` và `srs_sdd_fe_admin.md`. |

- **File ngoài phạm vi plan:** Không phát hiện thay đổi ngoài phạm vi bất thường (việc bổ sung `AccountEditorModal.tsx` chuẩn hóa role và `pnpm-lock.yaml` cho `@tiptap/*` là hợp lý).

## 3. Phát hiện

| ID | Mức độ | Vị trí (path:line) | Vấn đề | Hướng xử lý |
| :--- | :---: | :--- | :--- | :--- |
| R1 | Blocker | `fe-react-thanhxuan-admin/src/features/articles/components/ArticleEditorAiAssistantComponent.tsx:65-67`, `ArticleEditorModal.tsx:167,194`, `lib/api-client.ts:14` & `be-nestjs-thanhxuan/src/modules/core/ai/ai.controller.ts:106` | `AiController` khai báo `@Controller('api/ai')` (NestJS `main.ts` không đặt global prefix `api`). Trên production (`VITE_API_URL=''`), `apiClient` gọi `/api/ai/models`, `/api/ai/outline`, `/api/ai/generate-content`; Nginx tại `/etc/nginx/sites-available/quantri.thanhxuanlaundry.com:54-55` dùng `location /api/ { proxy_pass http://127.0.0.1:5001/; }` nên cắt bỏ tiền tố `/api/` và chuyển tiếp thành `/ai/...` tới NestJS $\rightarrow$ **404 Not Found** cho toàn bộ tính năng AI Assistant. | Đổi `@Controller('api/ai')` thành `@Controller('ai')` ở `AiController` để đồng bộ với các controller root (`articles`, `upload`, `contacts`, `dashboard`) và cấu hình `proxy_pass` của Nginx (hoặc giữ tương thích nếu nơi khác đang gọi `/api/ai` trực tiếp). |
| R2 | Major | `fe-react-thanhxuan-admin/src/features/articles/components/ArticleEditorAiAssistantComponent.tsx:5,63-67`, `src/services/api.service.ts:4` & `be-nestjs-thanhxuan/src/modules/core/ai/ai.controller.ts:124-131` | `AiController.getModels` đọc custom API key từ header `@Headers('x-ai-api-key')`, nhưng FE lại nối `queryParams.append("apiKey", aiApiKey)` lên URL (vừa không có tác dụng khi user nhập key riêng, vừa làm lộ key trên URL). Đồng thời `src/services/api.service.ts:4` bỏ qua tham số `_opts` khi gọi `rawClient.get(url)`. | Bỏ `apiKey` khỏi URL query string ở `ArticleEditorAiAssistantComponent.tsx`, truyền key qua header `x-ai-api-key` (và cập nhật `api.service.ts` truyền `config` xuống `rawClient` hoặc dùng trực tiếp `apiClient` từ `@/lib/api-client`). |
| R3 | Major | `.agents/docs/CODEBASE_ATLAS.md:176,191-215,253-267`, `.agents/docs/srs_sdd/srs_sdd_fe_laundry.md:22-24,47-59,89-103`, `.agents/docs/srs_sdd/srs_sdd_fe_admin.md:3,22-75` | Thiếu đồng bộ 3/5 trụ cột tài liệu theo DoD và T10: `CODEBASE_ATLAS.md` và `srs_sdd_fe_laundry.md` vẫn mô tả phân hệ `/admin` trong `fe-nextjs-thanhxuan-laundry` và cơ chế rewrite `quantri.*` sang `/admin`; `srs_sdd_fe_admin.md` và `CODEBASE_ATLAS.md` chưa phản ánh `upload.service.ts`, `rich-text-editor/`, `ArticleEditorModal.tsx`, endpoint `/dashboard/stats`, tên page mới (`ArticleManagerPage`, `ContactManagerPage`, `AccountManagerPage`), nút Đăng xuất Header và link `publicUrl` Sidebar. | Chạy `/docs-sync` (hoặc cập nhật trong `/act`) để đồng bộ đầy đủ `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md` và `srs_sdd_fe_admin.md`. |
| R4 | Major | `fe-react-thanhxuan-admin/src/features/articles/ArticleEditorPage.tsx:26`, `modals/ArticleEditorModal.tsx:64,102,106,145,148`, `useAdminArticles.ts:28,42-45` | `ArticleEditorPage.tsx` đọc bài viết qua `articlesService.getById(id)` (có nhánh `tenant === 'moving'` gọi `/v1/moving/articles/${id}`, dù `MovingArticlesController` thực tế chỉ có `@Get(':slug')`), nhưng khi lưu trong `ArticleEditorModal.tsx` và tải danh sách/danh mục trong `useAdminArticles.ts` lại gọi thẳng `/articles` & `/categories/tree` (chỉ thuộc Laundry) và `queryKey` không chứa `tenant`. Nếu dùng ở tenant `moving`, lưu bài viết sẽ ghi nhầm sang DB Laundry hoặc hiển thị cache sai tenant. | Thống nhất luồng multi-tenant cho `articles` (`queryKey` có `tenant`, điều phối qua `articlesService` hoặc tách rõ hành vi khi `tenant === 'moving'`). |
| R5 | Minor | `fe-react-thanhxuan-admin/src/features/articles/modals/ArticleEditorModal.tsx:85-97`, `articles.types.ts` & `admin-articles.types.ts` | `handleAutoSave` chỉ kiểm tra `!formData.title \|\| !formData.slug \|\| !formData.categoryId` mà không kiểm tra `formData.content?.trim()`, trong khi `CreateArticleDto` (`create-article.dto.ts:38-40`) bắt buộc `@IsNotEmpty() content`; sau 5 phút nếu chưa có nội dung sẽ bị request lỗi 400 lặp mỗi 30 giây. Ngoài ra tồn tại song song 2 file types `articles.types.ts` và `admin-articles.types.ts`. | Bổ sung check `!formData.content?.trim()` vào `handleAutoSave` và hợp nhất 2 file types trong `src/features/articles/`. |
| R6 | Minor | `fe-react-thanhxuan-admin/src/components/ui/rich-text-editor/components/RichTextFormattingButtons.tsx` (401 dòng), `AccountManagerPage.tsx` (305 dòng), `ArticleEditorModal.tsx` (304 dòng), `ArticleEditorSettingsComponent.tsx:162` | Một số file vượt ngưỡng `< 250–300` dòng (đặc biệt `RichTextFormattingButtons.tsx` dài 401 dòng); `ArticleEditorSettingsComponent.tsx:162` còn comment `{/* eslint-disable-next-line @next/next/no-img-element */}` từ Next.js; `fe-react-thanhxuan-admin/package.json` chưa có script `lint`. | Tách nhỏ `RichTextFormattingButtons.tsx`, bỏ comment ESLint đặc thù của Next.js ở app Vite và cân nhắc thêm script `lint` vào `package.json`. |

## 4. Kết quả Verification

| Lệnh | Kết quả | Khớp với báo cáo của Executor? |
| :--- | :--- | :--- |
| `fe-react-thanhxuan-admin`: `pnpm exec tsc --noEmit` | Pass (exit 0) | Khớp |
| `fe-react-thanhxuan-admin`: `pnpm build` (`tsc -b && vite build`) | Pass (exit 0, built in 23.40s; cảnh báo chunk > 500 kB và Zod v4 `@__PURE__` comment) | Khớp |
| `fe-react-thanhxuan-admin`: `pnpm lint` | Không có script `lint` trong `package.json` (chạy trực tiếp `eslint` pass exit 0) | Executor không báo cáo chạy `lint` |
| `thanhxuan-laundry`: `pnpm exec tsc --noEmit` | Pass (exit 0) | Khớp |
| `thanhxuan-laundry`: `pnpm build` (`next build`) | Pass (exit 0, không còn bất kỳ route `/admin*` nào trong output build) | Khớp |
| `thanhxuan-laundry`: `pnpm lint` (toàn repo & targeted files) | Fail (exit 1 — toàn repo 41 errors, 7 warnings sẵn có; targeted file `PwaInstallPromptComponent.tsx:33` có 1 lỗi sẵn có `react-hooks/set-state-in-effect`) | Executor không báo cáo chạy `lint` |

## 5. Kiểm tra tài liệu (5 Trụ cột)

- `SRS_SDD.md`: **Đã cập nhật** (thêm dòng Document History cho Plan 74 tại commit `26bd854`).
- `CHANGELOG.md`: **Đã cập nhật** (ghi nhận chi tiết Track A & Track B của Plan 74 tại commit `26bd854`).
- `DATABASE_DICTIONARY.md`: **Không cần cập nhật** (Plan 74 không thay đổi MongoDB schema/collection).
- `CODEBASE_ATLAS.md`: **Chưa cập nhật** (xem R3).
- `srs_sdd/srs_sdd_fe_laundry.md` & `srs_sdd/srs_sdd_fe_admin.md`: **Chưa cập nhật** (xem R3).

## 6. Open Questions

1. Trong thực tế vận hành `fe-react-thanhxuan-admin` cho tenant `moving` (`quantri.chuyennhatietkiem.vn`), các endpoint `Dashboard` (`/dashboard/stats`), `Categories` (`/categories/tree`), `Contacts` (`/contacts`) và `Articles` (`/articles` vs `/v1/moving/articles`) dự kiến phục vụ cả 2 tenant qua header `x-tenant-id` hay chỉ áp dụng cho `laundry` còn `moving` đi theo prefix `/v1/moving/*`?
2. Các Route Handler cũ tại `thanhxuan-laundry/src/app/api/upload/route.ts` và `src/app/api/manifest/admin/route.ts` có giữ lại tạm cùng `_archive_admin/` hay xóa luôn?

## 7. Verdict & bước tiếp theo

- **Verdict:** **Request changes** (1 Blocker, 3 Major, 2 Minor).
- **Bước tiếp theo:** Chạy `/act` để xử lý `R1` (đồng bộ route `/ai` giữa `AiController` và Nginx proxy), `R2` (gửi `x-ai-api-key` qua header thay vì query param), `R3` (đồng bộ 3 tài liệu `CODEBASE_ATLAS.md`, `srs_sdd_fe_laundry.md`, `srs_sdd_fe_admin.md`), `R4` (đồng bộ luồng tenant `moving` trong `articles`) và các điểm `R5`–`R6`.

---

## Round 2 - 2026-12-08

> Reviewed: 2026-12-08 | Base: `4291341` (`fe-react-thanhxuan-admin`), `5eb898e` (`be-nestjs-thanhxuan`), `6dc9fab` (`fe-nextjs-thanhxuan-laundry`), `46e83c1` (Docs) | Verdict: Approve

### 1. Trạng thái các Finding từ Round 1

| ID | Mức độ | Trạng thái | Đối chiếu khắc phục |
| :--- | :---: | :---: | :--- |
| R1 | Blocker | Đã xử lý | `be-nestjs-thanhxuan/src/modules/core/ai/ai.controller.ts:106` đổi thành `@Controller(['ai', 'api/ai'])` tương thích cả Nginx proxy (`/api/` -> `/`) lẫn gọi trực tiếp `/api/ai`; có unit test `PATH_METADATA` tại `ai.controller.spec.ts:33-36`. |
| R2 | Major | Đã xử lý | `fe-react-thanhxuan-admin/src/services/api.service.ts:4-34` forward `AxiosRequestConfig` (loại `cache`); `ArticleEditorAiAssistantComponent.tsx:56-96` và `useArticleAiAssistant.ts:28-29,47,75` bỏ `apiKey` khỏi query string, gửi qua header `x-ai-api-key` kèm debounce 400ms; `ai.controller.spec.ts:38-45` verify forward header. |
| R3 | Major | Đã xử lý | Commit `46e83c1` đã đồng bộ `.agents/docs/CODEBASE_ATLAS.md` (v2.3), `.agents/docs/srs_sdd/srs_sdd_fe_laundry.md` (v2.5), `.agents/docs/srs_sdd/srs_sdd_fe_admin.md` (v1.1.0) và `.agents/docs/CHANGELOG.md`. |
| R4 | Major | Đã xử lý | `be-nestjs-thanhxuan/src/modules/moving/articles/moving-articles.controller.ts:34-38` & `moving-articles.service.ts:31-40` bổ sung `GET detail/:id` (đặt trước `:slug`, validate `Types.ObjectId.isValid`, 3 unit test pass trong `moving-articles.service.spec.ts`). FE `articles.service.ts:20-166`, `useAdminArticles.ts:18-231`, `ArticleEditorPage.tsx:13-99`, `ArticleEditorModal.tsx:36-222`, `ArticleEditorSettingsComponent.tsx:71-122` đã đồng bộ đầy đủ 2 tenant `laundry` và `moving` (`queryKey` có `tenant`, reset modal theo `key`, map DTO moving và ẩn control chỉ dành cho laundry). |
| R5 | Minor | Đã xử lý | `ArticleEditorModal.tsx:101-107` bổ sung kiểm tra `!formData.content.trim()` trong `handleAutoSave`; đã xóa 3 file dead code (`articles.types.ts`, `ArticlesListPage.tsx`, `useArticles.ts`), thống nhất dùng `admin-articles.types.ts`. |
| R6 | Minor | Đã xử lý (phần lớn) | Đã tách `RichTextColorPickers.tsx` (212 dòng) khỏi `RichTextFormattingButtons.tsx` (182 dòng), tách `useArticleAiAssistant.ts` (109 dòng) khỏi `ArticleEditorModal.tsx` (248 dòng), thay inline SVG ở `AccountManagerPage.tsx` (291 dòng) và xóa comment `@next/next/no-img-element` (`grep` sạch). Riêng `fe-react-thanhxuan-admin/package.json` vẫn chưa có script `lint` (chấp nhận được ở mức Minor). |

### 2. Phát hiện mới (Round 2)

| ID | Mức độ | Vị trí (path:line) | Vấn đề | Hướng xử lý |
| :--- | :---: | :--- | :--- | :--- |
| R7 | Minor | `fe-react-thanhxuan-admin/src/features/articles/components/ArticleManagerToolbarComponent.tsx:70-98,124-130` | Khi `tenant === 'moving'`, toolbar vẫn hiển thị dropdown lọc danh mục (`Tất cả danh mục`) và nút `Thùng rác` dù `moving` không có danh mục và thùng rác riêng (`useAdminArticles.ts:33-40,228-231` trả mảng rỗng và hiện toast thông báo). | Có thể ẩn bộ lọc danh mục và nút `Thùng rác` khi `tenant === 'moving'` ở đợt tinh chỉnh UI sau để giao diện gọn hơn. |
| R8 | Minor | `fe-react-thanhxuan-admin/package.json:7-11` | Chưa có script `lint` (kế thừa từ R6) và thiếu cấu hình `eslint` cục bộ để chạy `pnpm lint` chuẩn DoD. | Bổ sung `eslint` + script `"lint": "eslint src"` ở task bảo trì cấu hình repo. |

### 3. Kết quả Verification (Round 2)

| Lệnh | Kết quả | Ghi chú |
| :--- | :--- | :--- |
| `fe-react-thanhxuan-admin`: `pnpm exec tsc --noEmit` | Pass (exit 0) | Xác minh sau commit `4291341`. |
| `fe-react-thanhxuan-admin`: `pnpm build` (`tsc -b && vite build`) | Pass (exit 0) | Built in 31.46s, sinh đủ `dist/sw.js` và `dist/manifest.webmanifest`. |
| `fe-react-thanhxuan-admin`: `pnpm exec eslint src/` | Không chạy được | Package `eslint` chưa cài trong `fe-react-thanhxuan-admin`. |
| `be-nestjs-thanhxuan`: `pnpm exec tsc --noEmit` | Pass (exit 0) | Xác minh sau commit `5eb898e`. |
| `be-nestjs-thanhxuan`: `pnpm test -- ai.controller.spec moving-articles.service.spec` | Pass (exit 0) | 2 test suites, 6/6 tests pass. |
| `be-nestjs-thanhxuan`: `pnpm build` (`nest build`) | Pass (exit 0) | Compile NestJS thành công. |
| `be-nestjs-thanhxuan`: `pnpm exec eslint <5 files đã sửa>` | Exit 1 (chỉ 2 lỗi sẵn có) | 2 lỗi `@typescript-eslint/require-await` sẵn có tại `ai.controller.ts:115,140` (ngoài dòng sửa của Plan 74); các file `moving-articles.*` không có lỗi mới. |
| `thanhxuan-laundry`: `pnpm exec tsc --noEmit` | Pass (exit 0) | Giữ nguyên trạng thái đạt từ Round 1 (`6dc9fab`). |

### 4. Verdict & bước tiếp theo (Round 2)

- **Verdict:** **Approve** (0 Blocker, 0 Major, 2 Minor tồn đọng nhẹ `R7`–`R8`).
- **Bước tiếp theo:** Toàn bộ R1–R6 từ Round 1 đã được khắc phục đầy đủ, build/typecheck/unit test đều pass và 5 trụ cột tài liệu đã đồng bộ. Có thể chốt hoàn tất Plan 74 (và xử lý `R7`–`R8` nếu muốn tinh chỉnh thêm ở lượt bảo trì sau).
