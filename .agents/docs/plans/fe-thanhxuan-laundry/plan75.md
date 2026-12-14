# Plan 75: Tối Ưu Toàn Diện Website Giới Thiệu Dịch Vụ & Luồng Form Liên Hệ (`fe-nextjs-thanhxuan-laundry` & `be-nestjs-thanhxuan`)

> Status: Done | Created: 2026-12-15 | Completed: 2026-12-15 | Hệ thống: `fe-nextjs-thanhxuan-laundry` & `be-nestjs-thanhxuan`

---

## 1. Overview & Affected Files

- **Mục tiêu:** Khắc phục các lỗi thực tế ảnh hưởng uy tín thương hiệu, tối ưu trải nghiệm trang giới thiệu dịch vụ (SEO, hình ảnh, video, layout) và chuẩn hóa luồng nhận form liên hệ end-to-end (UX điền form, validation SĐT, chống spam, xử lý lỗi an toàn, email thông báo).
- **Phạm vi:**
  - `fe-nextjs-thanhxuan-laundry`: Hero video modal, trang chủ, trang `/dich-vu`, `/gioi-thieu`, floating contact, module `features/public/contacts` (refactor tách file dưới ngưỡng `< 250–300` dòng).
  - `be-nestjs-thanhxuan`: `contacts` DTO/Controller (chuẩn hóa & validate SĐT, rate limit riêng, honeypot) và `MailService` (đồng bộ tên `Thanh Xuân Laundry`, escape HTML email).
- **Out of scope:** Thay đổi schema MongoDB `Contact`, thêm dịch vụ bên thứ 3 (reCAPTCHA/Turnstile), sửa UI cổng quản trị `fe-react-thanhxuan-admin` hoặc `fe-nextjs-chuyennhatietkiem`.
- **Assumptions:**
  1. Ở form liên hệ (`ContactPage.tsx`), chuyển `email` và `address` thành **tùy chọn (optional)** để giảm ma sát cho khách B2B/B2C cần để lại nhanh `Tên` + `SĐT` (khớp với `CreateContactDto` phía Backend vốn chỉ bắt buộc `fullName` và `phoneNumber`).
  2. Mục *"Tại sao chọn Thanh Xuân"* ở trang chủ ưu tiên hiển thị ảnh `/images/why-choose-us.webp` (hoặc `whyChooseUsImage` từ settings) thay vì phát trùng video Hero; chỉ phát video nếu có cấu hình riêng `whyChooseUsVideoUrl`.
  3. Đặt tên plan mới là `plan75.md` (hiện có 9 plan ngoài `archive/`: `plan66..plan74`, tổng sau khi thêm là 10 `<= 10`).

### Bảng file ảnh hưởng

| Track | Path | Action | Lý do |
| :--- | :--- | :--- | :--- |
| **BE** | `be-nestjs-thanhxuan/src/modules/laundry/contacts/dto/create-contact.dto.ts` | edit | Chuẩn hóa SĐT (`+84`, khoảng trắng, dấu gạch), regex neo `^...$` hỗ trợ di động & máy bàn, thêm trường honeypot `website` |
| **BE** | `be-nestjs-thanhxuan/src/modules/laundry/contacts/contacts.controller.ts` | edit | Thêm `@Throttle` riêng cho `POST /contacts` và xử lý honeypot chống bot spam |
| **BE** | `be-nestjs-thanhxuan/src/mail/mail.service.ts` | edit | Đổi `Laundry Express Thanh Xuân` -> `Thanh Xuân Laundry` trong template `contact.created` và escape HTML input người dùng |
| **BE** | `be-nestjs-thanhxuan/src/modules/laundry/contacts/specs/contacts.controller.spec.ts` | edit | Bổ sung `[Spec-locked Test]` test honeypot & `create` controller |
| **BE** | `be-nestjs-thanhxuan/src/modules/laundry/contacts/specs/create-contact.dto.spec.ts` | add | Bổ sung `[Spec-locked Test]` test chuẩn hóa & validate SĐT Việt Nam (di động, máy bàn, khoảng trắng, chuỗi rác) |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/components/common/motion/HeroVideoModalComponent.tsx` | edit | Thay fallback Rickroll YouTube (`dQw4w9WgXcQ`) bằng `/videos/thanhxuan.mp4` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/home/components/HeroSectionComponent.tsx` | edit | Truyền `videoUrl={videoSrc}` vào `<HeroVideoModalComponent />` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/home/HomePage.tsx` | edit | Bỏ truyền trùng `homepageConfig?.heroVideoUrl` xuống `WhyChooseUsSectionComponent` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/home/components/ServicesGridComponent.tsx` | edit | Bỏ hardcode ghi đè tên/mô tả ở `index === 1`, dùng đúng dữ liệu `category` từ DB |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/app/(public)/gioi-thieu/page.tsx` | edit | Thay banner fallback Unsplash bằng `/images/services-hero.webp`; bỏ `max-w-3xl` bóp hẹp `<Contact />` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/app/(public)/dich-vu/page.tsx` | edit | Bỏ `max-w-3xl` bóp hẹp `<Contact />` để đồng nhất bố cục 2 cột |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/services/components/ServiceCategoryDetail.tsx` | edit | Thay `<img>` thuần bằng `next/image` (`<Image />`) |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/contacts/contact-form.schema.ts` | add | Tách Zod schema, hàm `normalizeVietnamesePhone`, type `ContactFormValues` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/contacts/components/ContactTrustSidebar.tsx` | add | Tách cột sidebar bên phải (Google Maps 5.0, hỗ trợ 24/7, cam kết) khỏi `ContactPage.tsx` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/contacts/components/index.ts` | edit | Export `ContactTrustSidebar` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/contacts/ContactPage.tsx` | edit | Giảm xuống `< 260` dòng; thêm `placeholder`, `autoComplete`, honeypot ẩn, tối ưu `email`/`address` optional, cải thiện UX thông báo gửi thành công |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/contacts/public-contacts.action.ts` | edit | Parse lỗi an toàn (`res.text()` -> JSON fallback), truyền honeypot `website`, xử lý 429 thân thiện |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/contacts/usePublicContacts.ts` | delete | Xóa hook dead code mock `http://localhost:5001/lien-he` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/features/public/contacts/index.ts` | edit | Bỏ export `usePublicContacts` |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/components/layout/public/DraggableFloatingContactComponent.tsx` | edit | Nhận `initialSettings` từ Server Layout để tránh fetch trùng `/settings` ở client |
| **FE** | `fe-nextjs-thanhxuan-laundry/src/app/(public)/layout.tsx` | edit | Truyền `settings` vào `DraggableFloatingContactComponent` (từ `PublicSettingsService.getSettings()`) |
| **Docs** | `.agents/docs/CHANGELOG.md` & `.agents/docs/CODEBASE_ATLAS.md` | edit | Cập nhật thay đổi sau khi hoàn tất `/act` |

---

## 2. Technical Approach

### 2.1. Luồng Form Liên Hệ End-to-End (FE -> Server Action -> BE -> Mail)

```
[ContactPage] --(Zod + normalize phone + honeypot)--> [submitContactAction]
      |                                                       |
      | (initialSettings/categories từ server hoặc fallback)  v
      |                                              POST /contacts (NestJS)
      |                                                       |
      |                                        [ThrottlerGuard (5/phút) + DTO Transform]
      |                                                       |
      |                                        Honeypot check -> Save MongoDB -> emit('contact.created')
      |                                                                              |
      |<-- { success, error? } (safe text/JSON parse) <------------------------------+
                                                                                     v
                                                                        [MailService (@OnEvent)]
                                                                   (escapeHtml + Thanh Xuân Laundry)
```

### 2.2. Contract & Kiến Trúc Tối Giản

- **Chuẩn hóa số điện thoại (đồng nhất FE & BE):**
  ```ts
  // Loại bỏ khoảng trắng/dấu chấm/gạch ngang, đổi +84 đầu thành 0
  // Hợp lệ: di động (03/05/07/08/09 + 8 số), máy bàn VN (02 + 8-9 số), hoặc 84 + 9 số
  const PHONE_REGEX = /^(0[35789]\d{8}|02\d{8,9}|84[35789]\d{8})$/;
  ```
- **Contract `CreateContactDto` (bổ sung honeypot, giữ tương thích ngược):**
  ```ts
  export class CreateContactDto {
    fullName: string;        // required
    phoneNumber: string;     // required, transformed + @Matches(PHONE_REGEX)
    email?: string;          // optional
    notes?: string;          // optional (chứa địa chỉ/đối tượng/lý do nếu có)
    serviceCategory: string; // required
    sourceUrl: string;       // required
    articleSlug?: string;    // optional
    website?: string;        // optional honeypot (nếu non-empty => bot)
  }
  ```
- **Tách cấu trúc `features/public/contacts/` (giữ mỗi file `< 250–300` dòng):**
  - `contact-form.schema.ts`: schema Zod + helper chuẩn hóa SĐT.
  - `components/ContactTrustSidebar.tsx`: sidebar bên phải (Google review badge + 24/7 + Why Choose Us).
  - `ContactPage.tsx`: form chính, state submit, banner phản hồi `aria-live="polite"`.

### 2.3. Quyết Định Thiết Kế Chính

1. **Tách 2 Track độc lập BE & FE:** Không sửa chung file, có thể chạy song song rồi tích hợp kiểm chứng hợp đồng payload `POST /contacts`.
2. **Honeypot im lặng cho bot:** Khi `website` có giá trị, controller trả `{ message: 'Contact created successfully', data: null }` mà không lưu DB và không gửi mail để tránh lộ tín hiệu cho bot, đồng thời không làm gãy contract response của `TransformInterceptor`.
3. **Không xóa hoàn toàn fallback fetch của `DraggableFloatingContactComponent` & `ContactPage`:** Ưu tiên nhận props từ server để triệt tiêu request thừa ở runtime, nhưng giữ fallback an toàn khi component được render độc lập.

---

## 3. Implementation Tasks (Checklist)

### Track A: Backend (`be-nestjs-thanhxuan`)

- [x] T1: `be-nestjs-thanhxuan/src/modules/laundry/contacts/specs/create-contact.dto.spec.ts` & `contacts.controller.spec.ts` - `[Spec-locked Test]` Viết test kiểm chứng chuẩn hóa SĐT (`0769 270 676`, `+84769270676`, `02438551234`, từ chối `"abc0912345678"`) và hành vi honeypot không gọi `contactService.create` - Depends on: none
- [x] T2: `be-nestjs-thanhxuan/src/modules/laundry/contacts/dto/create-contact.dto.ts` - Thêm `@Transform` chuẩn hóa `phoneNumber`, cập nhật `@Matches` với `PHONE_REGEX` neo `^...$`, thêm trường optional `website?: string` - Depends on: T1
- [x] T3: `be-nestjs-thanhxuan/src/modules/laundry/contacts/contacts.controller.ts` - Thêm `@Throttle({ default: { limit: 5, ttl: 60000 } })` trên `@Post() create` và bỏ qua lưu/emit khi `createContactDto.website` có dữ liệu - Depends on: T2
- [x] T4: `be-nestjs-thanhxuan/src/mail/mail.service.ts` - Đổi `Laundry Express Thanh Xuân` thành `Thanh Xuân Laundry` trong template `contact.created` và bổ sung `escapeHtml` cho toàn bộ trường payload chèn vào HTML - Depends on: none

### Track B: Frontend (`fe-nextjs-thanhxuan-laundry`)

- [x] T5: `HeroVideoModalComponent.tsx`, `HeroSectionComponent.tsx`, `HomePage.tsx` - Sửa fallback video modal sang `/videos/thanhxuan.mp4`, truyền `videoUrl={videoSrc}` từ Hero, và bỏ truyền trùng `heroVideoUrl` xuống `WhyChooseUsSectionComponent` - Depends on: none
- [x] T6: `ServicesGridComponent.tsx`, `gioi-thieu/page.tsx`, `dich-vu/page.tsx`, `ServiceCategoryDetail.tsx` - Bỏ hardcode `index === 1` ở grid dịch vụ, đổi ảnh fallback Unsplash sang `/images/services-hero.webp`, bỏ `max-w-3xl` bóp hẹp `<Contact />`, và chuyển `<img>` sang `<Image />` - Depends on: none
- [x] T7: `contacts/contact-form.schema.ts`, `contacts/components/ContactTrustSidebar.tsx`, `contacts/components/index.ts` - Tách schema Zod + `normalizeVietnamesePhone` và tách sidebar uy tín ra component riêng - Depends on: none
- [x] T8: `contacts/ContactPage.tsx`, `contacts/public-contacts.action.ts`, `contacts/usePublicContacts.ts`, `contacts/index.ts` - Refactor `ContactPage.tsx` (`< 260` dòng) dùng schema & sidebar mới, chuyển `email`/`address` thành optional, thêm `placeholder`/`autoComplete`/honeypot ẩn/`aria-live`; sửa `submitContactAction` đọc lỗi an toàn (`res.text()` fallback) & xử lý 429; xóa `usePublicContacts.ts` - Depends on: T7
- [x] T9: `DraggableFloatingContactComponent.tsx`, `(public)/layout.tsx` - Truyền `settings` từ server layout vào `DraggableFloatingContactComponent` để bỏ fetch client thừa - Depends on: none

### Tích hợp & Đồng bộ tài liệu

- [x] T10: Chạy verify toàn bộ app ảnh hưởng (BE jest + build + lint, FE tsc + lint + build) và đồng bộ `.agents/docs/CHANGELOG.md`, `.agents/docs/CODEBASE_ATLAS.md` - Depends on: T1, T2, T3, T4, T5, T6, T7, T8, T9

---

## 4. Verification & Testing

- **Backend (`be-nestjs-thanhxuan`):**
  - `cd be-nestjs-thanhxuan && npm test -- contacts`
  - `cd be-nestjs-thanhxuan && npm run lint && npm run build`
- **Frontend (`fe-nextjs-thanhxuan-laundry`):**
  - `cd fe-nextjs-thanhxuan-laundry && npx tsc --noEmit && npm run lint && npm run build`
- **Kịch bản kiểm chứng (Happy Path & Edge Cases):**
  1. Gửi form chỉ nhập `Tên` + `SĐT` dạng có khoảng trắng (`0769 270 676`) hoặc `+84769270676` hoặc máy bàn (`02438551234`) -> validate pass ở cả FE và BE, lưu DB thành công với SĐT đã chuẩn hóa.
  2. Gửi SĐT sai định dạng hoặc chứa chữ (`abc0912345678`) -> bị từ chối ở cả FE và BE.
  3. Gửi form có honeypot `website` non-empty -> BE không tạo bản ghi DB và không gửi email.
  4. Khi BE trả 429 hoặc lỗi không phải JSON -> `submitContactAction` trả thông báo lỗi tiếng Việt thân thiện, không crash JSON parse.
  5. Bấm nút *"Xem video xưởng thực tế"* trên Hero trang chủ -> mở video `/videos/thanhxuan.mp4` (hoặc `heroVideoUrl` từ settings), không còn video YouTube fallback cũ.
- **Definition of Done:**
  - Lint, typecheck, unit test và production build pass trên cả `be-nestjs-thanhxuan` và `fe-nextjs-thanhxuan-laundry`.
  - Không còn file dead code (`usePublicContacts.ts`), không còn file nào trong phạm vi sửa vượt quá `250–300` dòng.
  - Đồng bộ `.agents/docs/CHANGELOG.md` và `.agents/docs/CODEBASE_ATLAS.md`.
  - Commit và push lên nhánh làm việc theo quy định Git của dự án (kiểm tra `git fetch`/`git pull` trước khi push).

---

## 5. Risks & Rollback

- **Rủi ro 1 (Thay đổi trường bắt buộc `email`/`address`):** Nếu bộ phận CSKH vẫn cần bắt buộc email hoặc địa chỉ khi tiếp nhận đơn hàng B2B, cần giữ required ở FE. *Giảm thiểu:* Chỉ đổi sang optional ở Zod schema FE (`contact-form.schema.ts`), rất dễ bật lại trong 2 dòng nếu CSKH yêu cầu.
- **Rủi ro 2 (`forbidNonWhitelisted: true` trên `ValidationPipe` toàn cục tại `be-nestjs-thanhxuan/src/main.ts:24`):** Nếu FE gửi trường honeypot `website` trước khi BE deploy DTO mới, BE sẽ trả 400. *Giảm thiểu:* Deploy BE (`T2`/`T3`) trước hoặc đồng thời với FE (`T8`), hoặc kiểm chứng contract khi tích hợp ở `T10`.
- **Rủi ro 3 (Rate limit `5 req/60s` trên `POST /contacts`):** Trong môi trường reverse proxy/Docker nếu thiếu `trust proxy` đúng IP client, mọi user có thể dùng chung bucket IP. *Giảm thiểu:* Kiểm tra cấu hình IP/proxy khi test thực tế; có thể nới lên `10 req/60s` nếu cần.
- **Rollback:** Mọi thay đổi đều mang tính cục bộ và không đụng schema DB; có thể `git revert` theo commit từng app độc lập.

---

## Changelog

- 2026-12-15: Khởi tạo plan.

## Execution Log

- **2026-12-15:** Hoàn thành toàn bộ T1–T10.
  - **BE (`be-nestjs-thanhxuan`):** `jest -- contacts` pass 3/3 suites (11/11 tests), `eslint` trên 5 file thay đổi 0 lỗi (repo lint toàn cục còn lỗi baseline có sẵn), `nest build` pass.
  - **FE (`fe-nextjs-thanhxuan-laundry`):** `ContactPage.tsx` còn 258 dòng (`< 260`), `tsc --noEmit` pass, `eslint` trên các file thay đổi 0 lỗi (repo lint toàn cục còn lỗi baseline có sẵn), `next build` pass (18/18 static pages).
  - **Independent Review Gate (Hydrogen - High):** `verdict: PASS`, `blockers: []`.
  - **Deviation:** Không có (bổ sung `buildContactFormData` trong `contact-form.schema.ts` để giữ `ContactPage.tsx` < 260 dòng).
- **2026-12-15 (Fix Review 75 `R1–R6`):**
  - **BE (`be-nestjs-thanhxuan`):** Bật `app.set('trust proxy', 'loopback, linklocal, uniquelocal')` trong `main.ts` (`R1`), đồng bộ strip `/[\s.\-()]/g` trong `CreateContactDto` (`R4`), bổ sung `resolveSafeHttpUrl` chặn scheme không an toàn (`javascript:`/`data:`) + chuẩn hóa pathname `/...` và strip `\r\n` ở subject trong `MailService` (`R2`), thêm `mail.service.spec.ts` + test whitespace honeypot & `(024) 3855-1234` (`R4`, `R5`). Verify: `jest -- contacts mail.service` pass 4/4 suites (14/14 tests), `eslint` 4 file BE 0 lỗi (1 warning baseline `main.ts:110`), `nest build` pass.
  - **FE (`fe-nextjs-thanhxuan-laundry`):** Forward client IP headers trong `submitContactAction` (`R1`), chuyển honeypot `website` sang off-screen (`fixed -left-[9999px] ...`) trong `ContactPage.tsx` (258 dòng) & đồng bộ `defaultCategory="tu-van-dich-vu"` ở `gioi-thieu/page.tsx` (`R6`), xử lý dứt điểm 10 lỗi ESLint baseline tại `dich-vu/page.tsx` & `gioi-thieu/page.tsx` (`R3`). Verify: `tsc --noEmit` pass, `eslint` toàn bộ 15/15 file FE thuộc Plan 75 0 lỗi (`next build` không chạy được trong môi trường sandbox offline do tải Google Font `Montserrat` ở `src/app/layout.tsx`).
  - **Independent Review Gate (Gemini 4 Hydrogen - High):** `verdict: PASS`, `blockers: []`.
