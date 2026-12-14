# TÀI LIỆU PHÂN TÍCH & THIẾT KẾ HỆ THỐNG TỔNG THỂ (MASTER SRS & SDD)

## HỆ SINH THÁI CÔNG NGHỆ CÔNG TY THANH XUÂN (THANH XUAN COMPANY)

> **Phiên bản:** 3.0
> **Kiến trúc:** Modular Living Architecture Specification (Tài liệu tổng quan + 3 phân hệ chi tiết)
> **Synced:** 2026-10-05 | **Môi trường:** Monorepo đa ứng dụng (NestJS, Next.js, React Vite)
> **Quy chuẩn kỹ thuật:** SOLID, Repository Pattern, Multi-Database Isolation, Clean Architecture, PWA Standards, Mobile-First

---

## 1. BỐI CẢNH & TỔNG QUAN HỆ THỐNG (SYSTEM CONTEXT)

### 1.1. Bối Cảnh Hệ Sinh Thái Doanh Nghiệp

Công ty Thanh Xuân vận hành một hệ sinh thái dịch vụ đa ngành, kết hợp chặt chẽ giữa dịch vụ tiếp thị khách hàng và điều hành chuỗi cung ứng sản xuất thực tế:

1. **Dịch vụ Giặt Sấy Chuyên Nghiệp & Tiếp Thị B2B (`thanhxuanlaundry.com`)**:
   - Cung cấp dịch vụ giặt ủi công nghiệp cao cấp cho các chuỗi nhà hàng ẩm thực lớn (Pizza 4P's, Golden Gate, Haidilao Hotpot...), khách sạn và spa.
   - Hệ thống bài viết tư vấn chuẩn SEO Google, tối ưu hóa tỷ lệ chuyển đổi leads báo giá.
2. **Dịch vụ Chuyển Nhà Trọn Gói & Cho Thuê Xe Tải (`chuyennhatietkiem.vn`)**:
   - Tiếp nhận thông tin khảo sát, tự động ước tính cước vận chuyển xe tải theo cự ly Km.
   - Bảng giá cước vận tải minh bạch và hệ thống bài viết cẩm nang chuyển nhà.
3. **Cổng Điều Hành Xưởng & Quản Vận B2B (`noibo.thanhxuanlaundry.com`)**:
   - Số hóa toàn diện quy trình giao nhận 2 chiều (đồ sạch / đồ bẩn), trạm rạch bao đếm lại xưởng, chữ ký điện tử.
   - Chấm công camera selfie thợ xưởng, tự động check-in ca cho tài xế xe tải khi ký phiếu giao nhận đầu tiên trong ngày.
   - Quản lý định mức khoán sản lượng (gấp, ủi, đóng gói), đề xuất xăng xe, tính bảng lương chu kỳ và trung tâm báo cáo streaming tối ưu VPS.

---

### 1.2. Danh Mục Tài Liệu Chi Tiết Theo Phân Hệ (Modular SRS & SDD)

Hệ thống tài liệu kỹ thuật được module hóa thành 4 phân hệ chuyên sâu, tương ứng với 4 ứng dụng trong Monorepo:

|  STT   | Phân Hệ                               | Ứng Dụng                       | Đường Dẫn Tài Liệu Chi Tiết                                                                                         | Trọng Tâm Đặc Tả                                                                                                                                                  |
| :----: | :------------------------------------ | :----------------------------- | :------------------------------------------------------------------------------------------------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **01** | **Backend API Tập Trung**             | `be-nestjs-thanhxuan/`         | [srs_sdd_backend.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/srs_sdd/srs_sdd_backend.md)         | Kiến trúc 3 MongoDB độc lập, Repository Pattern, toàn bộ bảng API Contracts, DTO Validation, State Machine, RBAC Guards, Cron Jobs, Streaming Reports.            |
| **02** | **Web Giặt Là & CMS**                 | `fe-nextjs-thanhxuan-laundry/` | [srs_sdd_fe_laundry.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/srs_sdd/srs_sdd_fe_laundry.md)     | Next.js App Router, Server Components SEO (RSC), Metadata động, Lead Capture CTA, CMS Quản trị bài viết, chiến dịch Zalo OA/Email.                                |
| **03** | **Web Chuyển Nhà Tiết Kiệm**          | `fe-nextjs-chuyennhatietkiem/` | [srs_sdd_fe_moving.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/srs_sdd/srs_sdd_fe_moving.md)       | Next.js 16 App Router, React 19, Estimator Cước Xe Tải tức thì, Wizard Báo Giá Đa Bước (/dat-lich), Bảng Giá Niêm Yết, Mô hình Asset-Light Thợ Kiêm Mộc/Điện Lạnh. |
| **04** | **Cổng Vận Hành Xưởng & Đối Tác**     | `fe-react-thanhxuan-internal/` | [srs_sdd_fe_internal.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/srs_sdd/srs_sdd_fe_internal.md) | React Router v7, Centralized Routes (`van-hanh/` & `quan-ly/`), Mobile-First PWA, Canvas Signature, Offline Queue IndexedDB, phân quyền giao diện 8 vai trò RBAC. |
| **05** | **Cổng Quản Trị Đa Thương Hiệu**      | `fe-react-thanhxuan-admin/`    | [srs_sdd_fe_admin.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/srs_sdd/srs_sdd_fe_admin.md)       | React SPA + Vite, Multi-Tenant Context (`quantri.thanhxuanlaundry.com` & `quantri.chuyennhatietkiem.vn`), Quản trị CMS bài viết SEO, leads CRM, cài đặt website và phân quyền. |
| **06** | **Từ Điển Dữ Liệu (Data Dictionary)** | `be-nestjs-thanhxuan/`         | [DATABASE_DICTIONARY.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/DATABASE_DICTIONARY.md)         | Từ điển 34+ collections thuộc 3 MongoDB độc lập, chi tiết từng thuộc tính, kiểu dữ liệu, index, quan hệ và ý nghĩa nghiệp vụ.                                     |
| **07** | **Bản Đồ Mã Nguồn (Codebase Atlas)**  | Monorepo (5 apps)              | [CODEBASE_ATLAS.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/CODEBASE_ATLAS.md)                   | Chỉ mục truy xuất tức thì: Endpoint ↔ Controller ↔ Service ↔ Repository ↔ Schema và Route ↔ Page ↔ Modal ↔ Hooks ↔ Service.                                       |

---

## 2. THIẾT KẾ KIẾN TRÚC TỔNG QUAN (SYSTEM DESIGN)

### 2.1. Sơ Đồ Cấu Trúc Monorepo & Luồng Tích Hợp Hệ Thống

```mermaid
graph TD
    subgraph Client_Layer ["Lớp Ứng Dụng Client (Frontend)"]
        WebPublic["Web Giặt Là B2B & SEO<br/>(Next.js App Router - Port 3000)"]
        WebMoving["Web Chuyển Nhà Tiết Kiệm<br/>(Next.js App Router - Port 3002)"]
        InternalPWA["Cổng Vận Hành Xưởng & Quản Vận<br/>(React + Vite PWA - Port 3001)"]
        AdminSPA["Cổng Quản Trị Đa Thương Hiệu<br/>(React SPA Vite - Port 3003)"]
    end

    subgraph API_Gateway ["Lớp Backend API (NestJS - Port 5001)"]
        RouterModule["RouterModule Register (/api/v1)"]

        Mod_Laundry["Module Giặt Là (Default)<br/>/articles, /orders, /contacts, /categories"]
        Mod_Moving["Module Chuyển Nhà (/api/v1/moving)<br/>/quotes, /services, /articles"]
        Mod_Internal["Module Vận Hành Nội Bộ (/api/v1/internal)<br/>/auth, /partners, /handover, /piecework,<br/>/attendance, /fuel, /payroll, /reports"]
        Mod_Core["Module Core Hạ Tầng Chia Sẻ<br/>/upload, /audit, /media, /notifications, idempotency"]

        RouterModule --> Mod_Laundry
        RouterModule --> Mod_Moving
        RouterModule --> Mod_Internal
        RouterModule --> Mod_Core
    end

    subgraph Data_Layer ["Lớp Dữ Liệu Độc Lập (Multi-Database Isolation)"]
        DB_Laundry[("MongoDB: laundry_express<br/>Articles, Orders, Contacts, CRM")]
        DB_Moving[("MongoDB: moving_express<br/>Moving Quotes, Moving Services")]
        DB_Internal[("MongoDB: internal_express<br/>Accounts, Handover, Attendance, Payroll...")]
        DB_Core[("MongoDB: core_express<br/>AuditLog, MediaFile, Idempotency, Notifications")]
    end

    WebPublic -->|Public API| Mod_Laundry
    WebMoving -->|Public Quotes/Services| Mod_Moving
    InternalPWA -->|"Internal JWT (aud: internal)"| Mod_Internal
    AdminSPA -->|"Admin JWT Bearer & Multi-Tenant"| Mod_Laundry
    AdminSPA -->|"Admin Moving Quotes/Articles"| Mod_Moving

    Mod_Laundry --> DB_Laundry
    Mod_Moving --> DB_Moving
    Mod_Internal --> DB_Internal
    Mod_Core --> DB_Core
```

---

### 2.2. Cấu Trúc Monorepo Dự Án

```Markdown
Website_Thanh_Xuan_Company/
├── be-nestjs-thanhxuan/                  # Backend API NestJS tập trung
│   ├── src/
│   │   ├── common/                      # BaseRepository, Interceptors, Guards, time.util.ts
│   │   ├── config/                      # app.config, database.config, jwt.config
│   │   ├── mail/                        # Nodemailer & Resend SMTP service
│   │   └── modules/
│   │       ├── core/                    # Upload, AI Gemini, Audit Log, Idempotency
│   │       ├── laundry/                 # DB: laundry_express
│   │       ├── moving/                  # DB: moving_express
│   │       └── internal/                # DB: internal_express
│
├── fe-nextjs-thanhxuan-laundry/          # Web Khách Hàng thanhxuanlaundry.com (Port 3000)
│   ├── src/app/(public)/                # Server Components SEO công khai
│   └── src/features/                    # Feature colocation (bài viết, dịch vụ, báo giá)
│
├── fe-nextjs-chuyennhatietkiem/          # Web Dịch Vụ Chuyển Nhà chuyennhatietkiem.vn (Port 3002)
│   ├── src/app/                         # Next.js 16 App Router RSC
│   └── src/features/                    # Estimator cước xe tải, Wizard đặt lịch khảo sát
│
├── fe-react-thanhxuan-internal/          # Cổng Vận Hành Xưởng & Quản Vận noibo.thanhxuanlaundry.com (Port 3001)
│   ├── src/features/operations/         # Phiếu giao nhận kép, Trạm rạch bao đếm lại
│   └── src/features/management/         # Công thợ theo giờ, Chấm công, Xăng xe, Lương chu kỳ
│
├── fe-react-thanhxuan-admin/             # Cổng Quản Trị Đa Thương Hiệu quantri.thanhxuanlaundry.com & quantri.chuyennhatietkiem.vn (Port 3003)
│   ├── src/app/TenantContext.tsx        # Nhận diện hostname & Tenant Switcher (laundry / moving)
│   ├── src/features/articles/           # Quản lý bài viết SEO, upload ảnh media
│   ├── src/features/categories/         # Quản lý chuyên mục bài viết & dịch vụ
│   ├── src/features/contacts/           # Tiếp nhận liên hệ tư vấn
│   ├── src/features/orders/             # Quản trị đơn giặt là & đơn đặt xe chuyển nhà
│   ├── src/features/settings/           # Cài đặt website, hotline, banner, SEO metadata
│   └── src/features/users/              # Quản lý tài khoản quản trị
│
└── .agents/                              # Living Architecture Docs, Rules & CI/CD Hooks
│   └── src/features/                    # Colocation logic bài viết, form liên hệ
│
├── fe-react-thanhxuan-internal/          # Cổng Vận Hành Xưởng & Quản Vận noibo.thanhxuanlaundry.com (Port 3001)
│   ├── src/app/(auth)/                  # Đăng nhập, đăng ký OTP, quên mật khẩu
│   ├── src/app/(internal)/operations/   # Phân hệ vận hành cho Kho, Thợ, Shipper, Đối tác (100% số ít)
│   ├── src/app/(internal)/management/   # Phân hệ điều hành cho Quản lý, Kế toán, Admin (100% số ít)
│   ├── src/features/                    # Colocation phân định rõ ràng management/ và operations/ chuẩn backend
│   └── src/lib/                         # offline-queue (IndexedDB), api-client, permissions
│
├── docker-compose.yml                    # Điều phối 4 container (mongodb, backend, frontend, internal)
└── .agents/
    ├── docs/
    │   ├── SRS_SDD.md                   # Tài liệu kiến trúc tổng quan (File này)
    │   ├── CHANGELOG.md                 # Nhật ký chi tiết toàn bộ các Plan & Fix
    │   ├── srs_sdd/                     # 3 tài liệu phân hệ chi tiết
    │   │   ├── srs_sdd_backend.md       # Đặc tả chi tiết Backend API
    │   │   ├── srs_sdd_fe_laundry.md    # Đặc tả chi tiết Web Giặt Là & CMS
│   │   ├── srs_sdd_fe_moving.md     # Đặc tả chi tiết Web Chuyển Nhà Tiết Kiệm
    │   │   └── srs_sdd_fe_internal.md   # Đặc tả chi tiết Cổng Vận Hành Xưởng
    │   ├── plans/                       # Các kế hoạch kỹ thuật plan1.md -> planN.md
    │   └── reviews/                     # Các biên bản kiểm định mã nguồn reviewN.md
    └── rules/                           # Quy chuẩn kỹ thuật dự án (AGENTS.md, GEMINI.md...)
```

---

## 3. QUY CHUẨN KỸ THUẬT DÙNG CHUNG TOÀN HỆ THỐNG

1. **Chuẩn Hóa Múi Giờ Việt Nam (`Asia/Ho_Chi_Minh` - GMT+7):**
   - Toàn bộ thời gian chấm công, tính giờ công làm việc, phân loại lịch giao nhận ngày chẵn/lẻ, tiền tố mã phiếu (`GN-YYYYMMDD-NNN`) và báo cáo thống kê phải được xử lý qua helper `time.util.ts` (`startOfDayVN`, `endOfDayVN`, `getDatePrefixVN`).
   - Tuyệt đối không dùng `setHours(0,0,0,0)` theo local timezone của máy chủ VPS để tránh lệch giờ khi deploy.
2. **Cô Lập Token & Phân Vùng Quyền Hạn (`Token Audience`):**
   - Passport JWT Strategy ở phân hệ nội bộ bắt buộc kiểm tra `aud: 'internal'`. Chặn tuyệt đối việc dùng chéo token giữa tài khoản khách hàng web và nhân viên nội bộ.
3. **Bảo Mật Dữ Liệu Tài Chính Đa Tầng:**
   - Tại Backend: `PayFieldFilterInterceptor` đệ quy bóc tách toàn bộ trường tiền/lương khi user thiếu quyền `pay.view`.
   - Tại Frontend: `canViewFinancials` ẩn hoàn toàn các cột đơn giá, bảng tính lương, phê duyệt xăng xe với vai trò `MANAGER` và `WAREHOUSE_MANAGER`.
4. **Tối Ưu Hóa Tài Nguyên VPS Giá Rẻ (< 512MB RAM):**
   - Không chạy `docker-compose build` trực tiếp trên VPS (dùng GitHub Actions build image và push GHCR).
   - Xuất báo cáo Excel bằng `exceljs` streaming ghi từng dòng xuống stream và PDF bằng `pdfmake`.
   - Hàng đợi xuất file giới hạn concurrency = 1 chống tràn bộ nhớ (Out-Of-Memory).
5. **Đồng Bộ Dữ Liệu Ngoại Tuyến (Offline-First):**
   - Hàng đợi ngoại tuyến PWA sử dụng IndexedDB (`idb`) kết hợp header `Idempotency-Key` (UUIDv4) để đảm bảo an toàn giao dịch khi tài xế giao nhận tại các khu vực tầng hầm mất sóng mạng.

---

## 4. DOCUMENT HISTORY

- **2026-10-31 - Plan 59 - Tích Hợp Xác Thực Sinh Trắc Học Thiết Bị (WebAuthn / Passkeys - Face ID & Vân Tay) & Tối Ưu Chụp Ảnh Hiện Trường Cho Chấm Công:** Tích hợp cặp thư viện chuẩn `@simplewebauthn/server` và `@simplewebauthn/browser`, hỗ trợ công nhân kích hoạt Face ID / Vân tay phần cứng điện thoại 0.5s chấm công siêu tốc không lo kính cận hay khẩu trang, tối ưu camera hiện trường bỏ ép buộc chớp mắt kèm nút chụp tức thì, hiển thị huy hiệu Passkey đối soát trên bảng công quản lý; verify build và deploy live pass 100%.

- **2026-10-30 - Plan 58 - Triển Khai Xác Thực Khuôn Mặt On-Device AI (@vladmandic/face-api) & Liveness Detection (fe-react-thanhxuan-internal & be-nestjs-thanhxuan):** Ứng dụng On-Device AI WebAssembly/WebGL không tốn chi phí API, 0 lượt giới hạn, 0% CPU/RAM VPS; phát hiện chớp mắt tự nhiên (EAR < 0.22) với khung Oval đổi màu; tự động trích xuất vector 128 chiều (`faceDescriptor`) và đối soát kép Euclidean distance ($d \le 0.50$); tự động enroll làm khuôn mặt gốc khi check-in lần đầu hoặc đổi ảnh đại diện trong `ProfileEditModal`; gắn cờ `NEEDS_REVIEW` khi phát hiện nghi vấn lệch mặt để Quản lý xưởng đối chiếu mắt thường với Avatar hồ sơ trong `AttendanceReviewModal`.

- **2026-10-30 - Plan 57 - Cơ Chế Duy Trì Phiên Đăng Nhập Lâu Dài Như Mobile App Cho PWA (fe-react-thanhxuan-internal & be-nestjs-thanhxuan):** Phân rã toàn bộ 14 tệp vượt ngưỡng 300 dòng trong phân hệ Laundry xuống < 250-300 dòng; xây dựng DTO và Repository Pattern chuẩn cho EmailMarketing và ZaloMarketing; chuẩn hóa cookies và duy trì phiên đăng nhập lâu dài cho PWA.

- **2026-11-19 - Plan 71 - Phân Hệ Giao Ngoài Cho Shipper & Quản Lý Lịch Làm Việc / Nghỉ Phép Thợ Xưởng (fe-react-thanhxuan-internal & be-nestjs-thanhxuan):** Xây dựng phân hệ giao ngoài cho tài xế shipper (chụp ảnh, lưu điểm Haidilao/Cầu Gỗ/KTX...) và phân hệ lịch thợ xưởng (đăng ký ca tuần trước 20:00 tối CN kèm Cron Job in-app notification, đổi lịch nghỉ bắt buộc ca làm bù trong tuần, nộp đơn xin nghỉ đột xuất kèm ảnh chứng từ giấy khám bệnh để Quản lý duyệt); tích hợp toàn diện màn hình WorkerSchedulePage và tab Giao ngoài ShipperHandoverPage.
- **2026-11-19 - Plan 70 - Báo Cáo Bảng Kê Nhận Khăn Ma Trận Ngày (Chu Kỳ 26 Đến 25) Chuẩn Google Sheet (fe-react-thanhxuan-internal & be-nestjs-thanhxuan):** Xây dựng service xuất Excel ma trận ngày với 9 danh mục khăn chuẩn cố định và bảng phụ hạng mục bổ sung kèm đơn giá/thành tiền, công thức SUM tự động; tích hợp nút tải báo cáo tại Cổng Đối Tác (PartnerHandoverPage) và Bảng đối soát Kế toán (PartnerReconciliationViewComponent).
- **2026-11-19 - Plan 69 - Nâng Cấp Nghiệp Vụ Giao Nhận Khăn, Kiểm Nhận Đồ Sạch & Đối Soát Vận Hành (fe-react-thanhxuan-internal & be-nestjs-thanhxuan):** Bổ sung trường ghi chú từng món khi đếm đồ bẩn (auto-save onblur), phân hệ kiểm nhận đồ sạch chi tiết (phân định số thiếu/dư so với số ghi sổ hôm nay và số nợ chưa giao/giao trả), nút "Đếm lại" (đỏ rose) cho tài xế shipper, thông báo tự động cho nhà hàng đối tác khi xưởng hoàn tất điều chỉnh kiểm đếm (HANDOVER_RECOUNT_UPDATED), và ô ghi chú hàng tồn nội bộ xưởng khi soạn hàng (PrepOrderModal).
- **2026-10-30 - Plan 56 - Hoàn Thiện Toàn Diện Cấu Hình PWA (fe-react-thanhxuan-internal):** Sinh bộ icon PNG chuẩn (192px, 512px, maskable, iOS apple-touch 180px), cấu hình Web App Shortcuts 1 chạm ngoài màn hình, thiết lập Workbox runtime caching cho Cloudinary CDN/Google Fonts, và tích hợp PwaReloadPrompt nhắc nhở cập nhật bản mới.

- **2026-10-29 - Plan 55 - Chức Năng Shipper Xin Nghỉ Giao Nhận & Phân Tuyến Kèm Tiền Công (Shipper Leave & Route Reassignment Workflow):** Xây dựng module `ShipperLeavesModule` (schema `shipper_leave_requests`), quy trình duyệt 2 bước, thông báo email tự động qua Nodemailer, tự động chuyển tuyến giao trên lịch trình đối tác; verify test 50/50 suites và build pass 100%.

> 📌 **Chi tiết toàn bộ nhật ký các Plan và Bugfix:** Xem đầy đủ tại [CHANGELOG.md](file:///d:/PROJECT/Website_Thanh_Xuan_Company/.agents/docs/CHANGELOG.md).

- **2026-10-29 - Plan 55 - Chức Năng Shipper Xin Nghỉ Giao Nhận & Phân Tuyến Kèm Tiền Công (Shipper Leave & Route Reassignment Workflow):** Xây dựng module `ShipperLeavesModule` (schema `shipper_leave_requests`), quy trình duyệt 2 bước (Manager duyệt & phân tuyến thay thế $\rightarrow$ Accountant set tiền công) hoặc 1 chạm hoàn tất cho Admin; tự động gửi mail thông báo cho Admin/Manager/Accountant/Shipper qua EventEmitter và Nodemailer; tự động đổi tuyến trong `/partners/schedule` gán điểm giao cho Shipper thay thế và loại trừ khỏi Shipper nghỉ; xây dựng trang duyệt đơn `/management/shipper-leaves` và modal nộp đơn/xem lịch sử tại trang giao nhận của Shipper; verify test 50/50 suites và build pass 100%.

- **2026-10-29 - Plan 54 - Tính Năng Soạn Đồ Giao Trước Ca Chiều Cho Thủ Kho (Prep Order Advance Delivery):** Xây dựng tiện ích `AdvanceDeliveryPopoverComponent` 1 chạm và Regex parser `prepOrderAdvanceDeliveryHelper.ts` tự động sinh/nhận diện ghi chú chuẩn `Đã giao xxx chiếc vào chiều dd/mm/yyyy`; hiển thị phân rã số lượng trực quan `xxx (ca chính) + xxx (chiều - màu cam hổ phách)` trên bảng và thẻ soạn đồ mobile của Thủ kho, lưu tổng số lượng ($xxx + yyy$) vào database; giữ nguyên giao diện số lượng tổng và ghi chú cho Shipper/Đối tác và Canvas phiếu xuất; verify test và build pass 100%.

- **2026-10-29 - Plan 52 - Phân Shipper Cố Định Chi Nhánh Đối Tác, Tab Nhận Chuyến Tự Do & Cài Đặt Tiền Công Job Lẻ / Cụm Đối Tác:** Bổ sung trường `defaultShipperId` vào Schema `partners` và dropdown phân công tài xế tuyến cố định (hưởng lương cứng + phụ cấp tháng); mở rộng Tab "Nhận Chuyến" (`ShipperJobPoolTabComponent`) trên màn hình Shipper (`ShipperHandoverPage`) với cơ chế Atomic Claim (`claimRecordAtomic`) chống xung đột khi 2 tài xế cùng bấm nhận; xây dựng endpoint và Modal `TripCompensationModal` cho Admin & Kế toán thiết lập tiền công lẻ (`x` VNĐ) hoặc gom cụm nhiều đối tác (`xx` VNĐ chia đều); tự động tích hợp tiền công chuyến hoàn thành vào bảng lương tháng của Shipper (`extraDeliveryPay` & `netPay`); verify test pass 50/50 suites (233 tests), build pass cả 2 app Backend và Frontend.

- **2026-10-29 - Plan 51 - Bổ Sung Tự Nhập Món Đồ Ngoài Setting, Fix Lỗi Recount-Flag, Tối Ưu UI & Fullscreen Mobile Form Đếm Đồ:** Bổ sung endpoint Backend `PATCH /api/v1/internal/handover/:id/recount-flag` và `RecountFlagDto` lưu trạng thái `recount.isRecount` chấm dứt lỗi HTTP 404; tạo `CustomHandoverItemModal` cho phép Đối tác và Shipper tự nhập món đồ vải phát sinh ngoài setting (`CUSTOM_<timestamp>`); nâng cấp `Dialog` hỗ trợ `fullScreenOnMobile` mở rộng 100% diện tích màn hình điện thoại; thiết kế bộ chọn số bao thông minh cho Shipper (stepper `[-] [+]`, chip nhanh `1, 2, 3, 4` và ô nhập tùy ý, đối tác không có số bao); fix lỗi nút xác nhận giao hàng tràn chữ trên mobile; verify typecheck, test và build pass 100%.

- **2026-10-28 - Plan 50 - Nâng Cấp Toàn Diện Thương Hiệu, Bảng Màu Light/Dark Mode, Thư Viện Thực Tế & Trang Quản Trị Admin Tinh Gọn Cho Website Chuyển Nhà (fe-nextjs-chuyennhatietkiem):** Chuẩn hóa 100% thông tin pháp lý doanh nghiệp (Công ty TNHH Kinh doanh Thương mại và Dịch vụ Thanh Xuân, MST 0108942736, Hotline 0769 270 676, trụ sở Số 16 ngõ 81 Vạn Phúc, phường Hà Đông, Hà Nội); triển khai hệ thống Theme Light/Dark Mode (ThemeContext, ThemeToggleComponent, CSS variables, lưu LocalStorage); thiết lập bảng màu chủ đạo công nghệ: Xanh dương nhạt (Sky Blue), Xanh lá nhạt (Mint/Emerald), Trắng và Đen; xây dựng RecentProjectsShowcaseComponent (ảnh đơn dọn gần đây) và CustomerReviewsComponent (đánh giá 5 sao từ khách hàng); tối ưu responsive mobile toàn diện (touch-target 44-48px, mobile drawer, action bar); phát triển phân hệ Admin tinh gọn 5 chức năng (/admin/login, /admin/dashboard, /admin/quotes, /admin/articles, /admin/settings); verify tsc và build pass 23/23 routes tĩnh/SSG.

- **2026-10-30 - Plan 58 - Triển Khai Xác Thực Khuôn Mặt On-Device AI (@vladmandic/face-api) & Liveness Detection (fe-react-thanhxuan-internal & be-nestjs-thanhxuan):** Ứng dụng On-Device AI WebAssembly/WebGL không tốn chi phí API, 0 lượt giới hạn, 0% CPU/RAM VPS; phát hiện chớp mắt tự nhiên (EAR < 0.22) với khung Oval đổi màu; tự động trích xuất vector 128 chiều (`faceDescriptor`) và đối soát kép Euclidean distance ($d \le 0.50$); tự động enroll làm khuôn mặt gốc khi check-in lần đầu hoặc đổi ảnh đại diện trong `ProfileEditModal`; gắn cờ `NEEDS_REVIEW` khi phát hiện nghi vấn lệch mặt để Quản lý xưởng đối chiếu mắt thường với Avatar hồ sơ trong `AttendanceReviewModal`.

- **2026-10-30 - Tách Tab Riêng Xin Nghỉ Cho Shipper & Nâng Cấp Giao Diện Form Xin Nghỉ Và Lịch Sử Nghỉ (fe-react-thanhxuan-internal):** Thiết lập tuyến URL riêng `/operations/shipper/leave` tích hợp trực tiếp vào Mobile Bottom Bar và Desktop Sidebar cho Shipper; thiết kế lại 2 form tạo đơn xin nghỉ (chọn nhanh ngày, chip lý do 1 chạm) và lịch sử nghỉ (tiến độ duyệt stepper, thông tin tài xế giao thay, tiền công bù, modal hủy an toàn) đạt chuẩn thẩm mỹ cao và Mobile-First.

- **2026-10-30 - Plan 56 - Hoàn Thiện Toàn Diện Cấu Hình PWA (fe-react-thanhxuan-internal):** Sinh bộ icon PNG chuẩn (192px, 512px, maskable, iOS apple-touch 180px), cấu hình Web App Shortcuts 1 chạm ngoài màn hình, thiết lập Workbox runtime caching cho Cloudinary CDN/Google Fonts, và tích hợp PwaReloadPrompt nhắc nhở cập nhật bản mới.

- **2026-10-29 - Plan 55 - Chức Năng Shipper Xin Nghỉ Giao Nhận & Phân Tuyến Kèm Tiền Công (Shipper Leave & Route Reassignment Workflow):** Quy trình 2 bước Manager duyệt phân tuyến thay thế & Kế toán set tiền công giao thay, đặc quyền 1 chạm Admin, thông báo email tự động qua Nodemailer, tự động chuyển tuyến giao trên lịch trình đối tác.

- **2026-10-29 - Biên Soạn Bộ 8 Bản Cẩm Nang Hướng Dẫn Sử Dụng RBAC & Đồng Bộ Tài Liệu Phân Hệ Nội Bộ:** Biên soạn trọn vẹn 8 bản tài liệu hướng dẫn sử dụng chi tiết cho 8 vai trò RBAC (Admin, Quản lý xưởng, Quản lý kho, Kế toán, Tài xế, Thợ xưởng, Quản lý đối tác, Nhân viên đối tác) tại `.agents/docs/user_guides/`; kiểm tra đối chiếu và đồng bộ triệt để `DATABASE_DICTIONARY.md` (chuẩn hóa 16 bảng `internal_express`, 34 bảng toàn hệ thống), `CODEBASE_ATLAS.md` (bổ sung route Auth công khai, tách route approval và cập nhật component) và `srs_sdd_fe_internal.md` (chuẩn hóa tên vai trò `PARTNER_MANAGER`/`STAFF`, quyền hạn kế toán và chức năng duyệt nghỉ giao nhận).

- **2026-10-28 - Plan 48 - Chuẩn Hóa Khoảng Cách Spacing Mobile Toàn Diện & Tối Ưu Giao Diện Phân Hệ Điều Hành, Kinh Doanh, Bảng Công và Bảng Lương (fe-react-thanhxuan-internal):** Thay thế toàn bộ `sm:space-y-3` (bị 0px trên mobile < 640px) và `space-y-6` thành `space-y-3` (~12px) trên tất cả các trang; tách độc lập `AttendanceDateHeaderComponent` và `PayrollMonthHeaderComponent` ra ngoài `PageBanner` (vốn bị `hideOnMobile = true` ẩn mất trên điện thoại); chuyển toàn bộ StatCard KPI sang lưới 2 cột mobile (`grid-cols-2 lg:grid-cols-4`); chuẩn hóa tab bar cuộn ngang không thanh cuộn và tối ưu các nút duyệt công, chốt lương, duyệt xăng xe, cài đặt xưởng và quản lý nhân sự touch-friendly.

- **2026-11-01 - Plan 67 - Tối Ưu Hóa Hiệu Năng Core Web Vitals (95-100), Đột Phá SEO Google & Chuyển Đổi B2B Cho Web Khách Hàng (fe-nextjs-thanhxuan-laundry):** Triệt tiêu 100% render-blocking font nhờ chuyển sang `next/font/google` self-hosted (`Be_Vietnam_Pro`), xóa cảnh báo CSS `@import`; gỡ bỏ banner popup PWA và service worker client để loại trừ rủi ro stale cache và vi phạm Google Mobile Interstitials; kích hoạt bộ nhớ đệm tĩnh gia số ISR (`revalidate = 3600`) đưa TTFB < 50ms; nâng cấp Schema JSON-LD đa thực thể `LocalBusiness` 12 quận Hà Nội kèm `FAQPage` Rich Snippets; tối ưu hóa thanh liên hệ nhanh Hotline/Zalo di động; 100% typecheck và build pass.
- **2026-11-01 - Plan 65 - Triển Khai Subdomain quantri.thanhxuanlaundry.com Riêng Biệt, Chủ Động Nhắc Cài Đặt App PWA & Xử Lý Nút Back Mobile Cho Popup / Modal (fe-nextjs-thanhxuan-laundry & fe-react-thanhxuan-internal):** Cấu hình Nginx reverse proxy và Next.js Middleware định tuyến tên miền phụ quantri.thanhxuanlaundry.com vào CMS /admin; cung cấp Web App Manifest độc lập "Quản trị Thanh Xuân" (start_url: /); phát triển banner chủ động nhắc cài đặt PWA trên mobile cho cả Web Quản Trị và Cổng Nội Bộ xưởng; tích hợp cơ chế History Popstate vào component dùng chung Dialog giúp nút Back điện thoại và cử chỉ vuốt tự động đóng popup/modal thay vì văng ứng dụng.
- **2026-10-30 - Feature - Mở Rộng Hỗ Trợ Đa Dạng Định Dạng Ảnh POST /api/v1/internal/upload (be-nestjs-thanhxuan):** Bổ sung hỗ trợ đầy đủ các định dạng ảnh (JPEG, PNG, WebP, HEIC, HEIF, AVIF, SVG, GIF, BMP, TIFF, ICO); hỗ trợ chấp nhận MIME image/* hoặc extension hợp lệ và tự động suy luận đuôi file cho blob từ thiết bị di động; đăng ký alias song song ['uploads', 'upload'].
- **2026-10-30 - Bugfix - Ưu Tiên Icon SVG, Đặt Mặc Định Lightmode & Sửa Lỗi Upload 404 (fe-react-thanhxuan-internal):** Ưu tiên vector icon.svg qua component AppLogo (<picture> fallback PNG) và Manifest PWA; đổi mặc định khởi tạo giao diện sang Lightmode; sửa triệt để lỗi upload 404 bằng cách đồng bộ /uploads ở Frontend và cấu hình chuyển tiếp Nginx reverse proxy.
- **2026-10-30 - Plan 57 - Cơ Chế Duy Trì Phiên Đăng Nhập Lâu Dài Như Mobile App Cho PWA (fe-react-thanhxuan-internal & be-nestjs-thanhxuan):** Phân rã toàn bộ 14 tệp vượt ngưỡng 300 dòng trong phân hệ Laundry xuống < 250-300 dòng (Rich Text Editor, ServiceDetailPage, useAdminSettings, các SettingEditor sections, AdminHeader, ZaloMarketing, useAdminContacts, articles.service, các dynamic routes); xây dựng DTO và Repository Pattern chuẩn cho EmailMarketing và ZaloMarketing, xóa sạch 293 cảnh báo ESLint type-safety Backend; loại bỏ localStorage token và chuẩn hóa HTTP-only cookies trên Frontend; 100% tệp tin đạt chuẩn kích thước và verify build/test pass.

- **2026-11-01 - Plan 66 - Phân Tách & Xây Dựng Cổng Quản Trị Admin Tập Trung Đa Thương Hiệu (fe-react-thanhxuan-admin) Bằng React SPA (Vite):** Xây dựng ứng dụng `fe-react-thanhxuan-admin` (Port 3003) phục vụ cả `quantri.thanhxuanlaundry.com` và `quantri.chuyennhatietkiem.vn`; tích hợp Multi-Tenant Context (nhận diện domain tự động và Header Switcher), di chuyển toàn bộ module CMS (bài viết SEO, chuyên mục, leads, CRM, cài đặt website, phân quyền) sang React SPA giúp trang quản trị siêu nhẹ, phản hồi tức thì và không phụ thuộc SSR của Next.js; 100% typecheck và build pass.
- **2026-11-01 - Bugfix & UI/UX Restore - Phục Hồi Toàn Diện Ngôn Ngữ Thiết Kế & Hiệu Ứng Web Cũ Cho Cổng Quản Trị (fe-react-thanhxuan-admin):** Phục hồi toàn diện UI/UX, background Canvas `bg-5.png`, radial gradient, ThemeToggle Sáng/Tối, cấu trúc sidebar chuẩn web cũ và xử lý triệt để lỗi CORS reverse proxy qua Nginx.
- **2026-11-01 - Plan 67 - Tối Ưu Hóa Hiệu Năng Core Web Vitals (95-100), Đột Phá SEO Google & Chuyển Đổi B2B Cho Web Khách Hàng (fe-nextjs-thanhxuan-laundry):** Tối ưu 95-100 Google PageSpeed, nạp font self-hosted loại trừ render-blocking, loại bỏ PWA interstitials và kích hoạt ISR TTFB < 50ms.
- **2026-11-01 - Plan 66 - Phân Tách & Xây Dựng Cổng Quản Trị Admin Tập Trung Đa Thương Hiệu (fe-react-thanhxuan-admin) Bằng React SPA (Vite):** Phân tách CMS quản trị đa thương hiệu thành React SPA tĩnh phục vụ 2 domain quantri.thanhxuanlaundry.com và quantri.chuyennhatietkiem.vn không tốn tải CPU VPS.
- **2026-11-01 - Plan 63 - Chiến Lược Tối Ưu Hóa SEO Toàn Diện Dịch Vụ Giặt Là & Dịch Vụ Vệ Sinh B2B (fe-nextjs-thanhxuan-laundry):** Chuẩn hóa thẻ Title, Meta Description và Keywords nhắm trúng từ khóa hạt nhân có search volume cao (Dịch Vụ Giặt Là, Giặt Sấy Công Nghiệp, Vệ Sinh Công Nghiệp Hà Nội); nâng cấp Schema JSON-LD đa thực thể (DryCleaningOrLaundry, CleaningService, FAQPage Rich Snippets, BreadcrumbList); tối ưu sitemap.xml priority cao cho các trang dịch vụ và ban hành cẩm nang Topic Cluster cho CMS; 100% build và typecheck pass.
- **2026-10-31 - Bugfix - Giữ TopBar Đầu Trang Trên Mobile & Tự Động Ẩn Khi Cuộn (fe-nextjs-thanhxuan-laundry):** TopBar hiển thị bình thường ở đầu trang trên cả di động và máy tính; chuẩn hóa logic scroll theo ngưỡng cố định (window.scrollY > 40) tự động ẩn TopBar khi cuộn trang và không phình to header gián đoạn khi vuốt giữa trang.
- **2026-10-31 - Bugfix & Refactor - Khắc Phục Lỗi 500 /dich-vu/[...slug] & Khôi Phục Header Nguyên Bản (fe-nextjs-thanhxuan-laundry):** Sửa lỗi crash runtime 500 do unwrap sai cấu trúc dữ liệu ApiResponse bằng cách chuẩn hóa qua PublicCategoriesService & PublicArticlesService; khôi phục thanh điều hướng Header nguyên bản 4 tab tinh gọn (bỏ gộp vệ sinh, hiển thị lại submenu giặt gốc), tối ưu SEO trang vệ sinh qua subdomain riêng vesinh.thanhxuanlaundry.com và route /vesinh.
- **2026-10-31 - Plan 62 - Xây Dựng Trang Cài Đặt CMS Cho Dịch Vụ Vệ Sinh (/admin/settings/vesinh) & Chuẩn Hóa Khối Form Liên Hệ (fe-nextjs-thanhxuan-laundry & be-nestjs-thanhxuan):** Bổ sung trường vesinhConfig vào Setting Schema và UpdateSettingsDto Backend; phát triển giao diện quản trị CMS /admin/settings/vesinh với 3 Form Section (Hero Banner/Tiêu đề/Hotline, Lý do chọn chúng tôi, FAQs); nhúng dữ liệu cấu hình động vào trang công khai /vesinh và vesinh.thanhxuanlaundry.com (kèm fallback mặc định); gỡ bỏ container bọc thừa bên ngoài form liên hệ Pre-Footer; 100% typecheck và build pass.
- **2026-12-08 - Fix (`R6–R7` - Plan 73, `fe-nextjs-thanhxuan-laundry`) - Đóng Mega Menu Khi Chạm Ngoài Header & Điều Hướng Bàn Phím `ArrowDown`:** Bổ sung listener `pointerdown` ngoài `<header>` (`HeaderClientWrapperComponent.tsx`), reset `lastPointerTypeRef` khi `Tab` toàn cục + hỗ trợ `ArrowDown` đưa focus vào `#public-mega-menu` (`PublicMainNavBarComponent.tsx`), và chỉ tô viền đáy `hover:border-b-[#1181c0]`/`focus-visible:border-b-[#1181c0]` trên card Mega Menu (`PublicSubMenuComponent.tsx`); `tsc`, `eslint` và `next build` pass.
- **2026-12-08 - Plan 73 - Thiết Kế Lại Header & Mega Menu Kiểu Rentokil (`fe-nextjs-thanhxuan-laundry`):** Cập nhật 3 tab desktop (`Liên hệ chúng tôi`, `Dịch vụ và giải pháp của Thanh Xuân`, `Giới thiệu Thanh Xuân`), Mega Menu overlay nền trắng 3/4/6 card icon line-art kèm `resolveMegaMenuHref` chống 404, và seed idempotent 7 danh mục chuẩn (`ABOUT` & `SERVICE`) vào `laundry_express.categories`.
- **2026-12-15 - Plan 75 - Tối Ưu Website Giới Thiệu Dịch Vụ & Luồng Form Liên Hệ (`fe-nextjs-thanhxuan-laundry` & `be-nestjs-thanhxuan`):** Chuẩn hóa SĐT, bổ sung honeypot `website`, `@Throttle(5/60s)` và `escapeHtml` email ở BE; thay fallback video/ảnh nội bộ, dùng `next/image`, truyền `initialSettings` từ server layout, refactor `ContactPage.tsx` (`< 260` dòng) và xử lý lỗi an toàn ở `submitContactAction`.
- **2026-12-08 - Plan 74 - Đồng Bộ & Hoàn Thiện Cổng Quản Trị `fe-react-thanhxuan-admin` và Ngưng Sử Dụng `/admin` tại `fe-nextjs-thanhxuan-laundry`:** Khôi phục đầy đủ trình soạn thảo RichTextEditor Tiptap, SEO Meta, AI Assistant, upload ảnh qua `apiClient`, đồng bộ endpoint Backend (`contacts`, `articles`, `dashboard/stats`, `users`) và thêm nút Đăng xuất nhanh/link trang khách trên `fe-react-thanhxuan-admin`; tạm cất `/admin` cũ của `fe-nextjs-thanhxuan-laundry` sang `_archive_admin/` và redirect `/admin*` / `quantri.*` về `NEXT_PUBLIC_ADMIN_URL`.
- **2026-12-08 - Fix (`R7` - `fe-react-thanhxuan-admin`) - Ẩn Bộ Lọc Danh Mục & Thùng Rác Khi Chọn Tenant `moving`:** Cập nhật `useAdminArticles.ts`, `ArticleManagerPage.tsx` và `ArticleManagerToolbarComponent.tsx` tự reset trạng thái thùng rác/lọc danh mục và ẩn các control không áp dụng cho tenant `moving` (`tsc` & `vite build` pass).
- **2026-12-08 - Plan 72 - Cập Nhật Logo Web, TopBar Nền Trắng Chữ Navy & Header Nền Xanh Dương `#1181c0` (`fe-nextjs-thanhxuan-laundry`):** Thay mới bộ logo/PWA icons theo nhận diện `THANH XUÂN`, đổi TopBar sang nền trắng chữ xanh navy với nội dung marquee mới, đổi Header chính sang nền `#1181c0` chữ trắng dùng font `Barlow_Condensed`, bỏ dòng `LAUNDRY & CLEANING` và mục `Trang chủ` trên desktop nav.
- **2026-11-01 - Plan 64 - Triển Khai PWA Native, Tối Ưu Mobile UX & Nâng Cấp Rich Text CMS Canva-Style Cho thanhxuanlaundry.com:** Tích hợp Web App Manifest metadata route, Service Worker Network-First + Cache-First, trang ngoại tuyến /offline, bộ icon PWA chuẩn hóa (192, 512, maskable, apple-touch-icon) và banner cài đặt ứng dụng cho Android/iOS; tối ưu Safe Area Inset, chống auto-zoom iOS Safari, đệm đáy chống che Bottom Nav; nâng cấp trình soạn thảo Rich Text CMS với bộ font Google Fonts tiếng Việt trực quan, font size presets, bảng màu Canva curated palette & highlight, line/letter spacing và khối Callout Card / CTA Button chuẩn SEO.
- **2026-10-31 - Plan 61 - Thiết Lập Trang Dịch Vụ Vệ Sinh (vesinh.thanhxuanlaundry.com & /vesinh) Tối Ưu SEO B2B Dựa Trên Trang Chủ (fe-nextjs-thanhxuan-laundry):** Xây dựng route Server Component /vesinh và module features/public/vesinh (Hero, Intro máy móc hóa chất, Lưới 6 gói dịch vụ, Quy trình 5 bước khảo sát 0đ, Lý do chọn VAT, FAQ, Pre-Footer CTA); tích hợp Next.js Middleware subdomain rewrite ngầm cho vesinh.thanhxuanlaundry.com; nhúng dữ liệu có cấu trúc JSON-LD CleaningService; bổ sung nút Vệ Sinh trên Navigation Header & Mobile Bottom Nav, cập nhật sitemap và Nginx reverse proxy.
- **2026-10-31 - Fix - Chuẩn Hóa Favicon icon.svg & Bỏ Nút Nội Bộ Web Giặt Là, Bổ Sung Nhãn 'NỘI BỘ' Chân Icon Login PWA:** Gỡ bỏ khối nút/nhãn "Nội bộ" khỏi Header thanhxuanlaundry.com, chuyển favicon sang icon.svg sắc nét; nâng cấp AppLogo trên noibo.thanhxuanlaundry.com/login hỗ trợ nhãn 'NỘI BỘ' chân khung icon tròn chuẩn nhận diện.
- **2026-10-31 - Plan 60 - Mở Rộng Đăng Nhập Không Cần Mật Khẩu Bằng Face ID / Vân Tay (WebAuthn / Passkeys) Cho Mọi Tài Khoản:** Bổ sung 2 public endpoints `POST /auth/webauthn/login-options` và `POST /auth/webauthn/login-verify` cấp Access & Refresh Tokens không cần mật khẩu; phát triển `PasskeyLoginButton` trên `LoginPage` và `PasskeyManagementModal` trong Dropdown Profile Header trên PWA, hỗ trợ mọi vai trò đăng nhập 1 chạm trong 0.5s.
- **2026-10-31 - Plan 59 - Tích Hợp Xác Thực Sinh Trắc Học Phần Cứng FIDO2 / Passkeys (WebAuthn API) Vào Chấm Công PWA & Backend NestJS:** Triển khai WebAuthnController & WebAuthnService bảo mật phần cứng chống gian lận chấm công, fallback tin cậy khi AI nhận diện khó khăn do khẩu trang/kính cận.
- **2026-10-29 - Plan 53 - Bổ Sung Ca Giao Nhận Buổi Chiều (AFTERNOON) Toàn Hệ Thống:** Mở rộng enum deliveryShift ('MORNING' | 'AFTERNOON' | 'EVENING') cho Partner và HandoverRecord; cập nhật DTO validation và Service điều phối chuyến Backend; nâng cấp màn hình Shipper (/operations/handovers) với bộ lọc 4 nút (Tất cả, Sáng, Chiều, Tối), mã màu riêng biệt (Cam ấm cho Ca Chiều) và nhãn ca trong dropdown tạo phiếu xuất kho.
- **2026-11-01 - Plan 68 - Triển Khai Hệ Thống Cinematic Living Motion Đa Phân Hệ & Tinh Gọn Mobile Header (fe-nextjs-thanhxuan-laundry):** Sửa lỗi header mobile (single-row 54px, quick-actions gọi hotline/search dropdown, ẩn dải TopBar đen khuyết); triển khai Ken Burns Slow-Motion 25s, dải băng chuyền công suất 5+ tấn/ngày trôi vô tận 24/7, vi hạt bọt khí nano, bộ đếm số nhảy động mượt mà và dây chuyền sản xuất 5 bước tự động hóa khép kín.
- **2026-11-24 - Quick Edit - Triển Khai PWA Install Banner Chuẩn Báo Mới & Cơ Chế 4 Lớp Chống Thông Báo Lặp Khi Đã Cài App:** Xây dựng Top Floating Banner PWA bo góc nền tối sang trọng cho cả Cổng Nội Bộ (noibo) và Quản Trị Admin (quantri); bổ sung bộ icon PNG 192/512x512, khai báo related_applications trong Manifest; áp dụng 4 lớp kiểm tra phát hiện cài đặt (localStorage, standalone/fullscreen mode, getInstalledRelatedApps API, và chặn timer cưỡng bức trên Chromium) triệt tiêu hoàn toàn thông báo thừa thãi khi người dùng đã cài ứng dụng.
- **2026-10-29 - Plan 52 - Phân Shipper Cố Định Chi Nhánh, Tab Nhận Chuyến Tự Do & Tiền Công Chuyến Lẻ/Cụm Tuyến:** Hỗ trợ cấu hình defaultShipperId cho đối tác; bổ sung Tab Nhận Chuyến (Job Pool) trên màn hình Shipper với khóa chống tranh chấp đồng thời; hỗ trợ Admin/Kế toán cài đặt tiền công chuyến lẻ hoặc gom cụm nhiều đối tác cùng tuyến, tự động cộng vào bảng lương tháng Shipper.
- **2026-10-28 - Plan 46 - Vá Toàn Bộ 8 Lỗ Hổng Bảo Mật & Tối Ưu Hiệu Năng Phân Hệ Laundry (Frontend & Backend):** Áp dụng `RolesGuard` và `@Roles('admin')` cho toàn bộ các Controller Laundry; chặn lỗ hổng IDOR và đổi mật khẩu trái phép tại `PUT /users/:id/profile`, bảo vệ `POST /auth/logout` bằng `JwtAuthGuard`; thiết lập `select: false` cho `passwordHash` & `refreshToken` trong User Schema; bảo vệ xác thực Route Handler upload/delete file proxy ở Frontend; sửa lỗi cấu hình cookie `secure` & `sameSite` trên VPS production; chuẩn hóa múi giờ Việt Nam (`getDatePrefixVN`) cho mã đơn hàng và escape ký tự Regex chống ReDoS.
- **2026-10-27 - Nâng Cấp Cấu Hình Xưởng (Geocoding & Sai Số GPS ±350m):** Bổ sung tra cứu tọa độ GPS tự động từ địa chỉ nhập tay thông qua OpenStreetMap Nominatim, nâng ngưỡng sai số GPS tối đa (maxAccuracyMeters) từ 150m lên ±350m giúp nhân sự chấm công ổn định trong xưởng trần tôn; tái cấu trúc màn hình cấu hình xưởng thành các sub-components độc lập (< 250 dòng).
- **2026-10-27 - Plan 42 - Kiến Trúc Lưu Trữ Kép (Cloudinary + VPS), Tự Động Nén ZIP Gửi Mail Đối Tác & Quản Lý Google Drive 5GB:** Triển khai ArchiveModule lưu trữ kép song song (Cloudinary CDN + VPS local /uploads/internal-thanhxuan), cơ chế xóa đè ảnh cũ triệt tiêu rò rỉ dung lượng; tự động nén ZIP ảnh phiếu hàng tháng theo đối tác gửi email đối soát kế toán; quét định kỳ dọn dẹp ảnh mồ côi và ảnh phụ 90 ngày; tích hợp bảo vệ dung lượng Google Drive 5GB qua Rclone tự động xoay vòng khi đầy 80%.
- **2026-10-27 - Plan 41 - Tích Hợp Xác Thực IP Wi-Fi Router Xưởng & Màn Hình Admin Cấu Hình Xưởng (/management/admin/workshop):** Ngăn chặn triệt để gian lận chấm công từ xa bằng xác thực kép Geofencing GPS (haversine) + IP Public Wi-Fi xưởng; xây dựng bảng workshop_settings lưu cấu hình vị trí và danh sách IP Wi-Fi kèm cờ bắt buộc/cảnh báo mềm; phát triển màn hình Admin cấu hình xưởng 4 tầng công thái học (< 250 dòng) tích hợp 1 chạm lấy GPS và thêm IP mạng hiện tại; cập nhật trạm thợ (/attendance) và bảng công (/management/manager/attendance) hiển thị trực quan nhãn Wi-Fi xưởng / 4G.
- **2026-10-26 - Plan 40 - Xây Dựng Lại Bảng Công Toàn Xưởng (/management/manager/attendance) & Bảng Lương Chu Kỳ (/management/accountant/payroll):** Tái thiết toàn diện hai màn hình theo chuẩn 4 tầng công thái học (< 250 dòng/file); sửa lỗi lệch dateKey khiến bảng chấm công rỗng, bổ sung modal rà soát ảnh selfie/GPS và duyệt ca bất thường; khôi phục toàn bộ hợp đồng API chu kỳ lương (tính toán tháng YYYY-MM, chốt sổ, mở khóa, thanh toán, xuất Excel); cập nhật PayrollService tính đúng công thợ/tài xế và điều chỉnh phiếu lương bảo toàn công thức.
- **2026-10-26 - Plan 39 - Xóa Trang /management, Thiết Kế Lại /dashboard & Trung Tâm Báo Cáo /operations/report 8 Phân Hệ:** Xóa bỏ hoàn toàn trang Hub trung gian /management (chuyển tab AuditLogPage sang StaffManagementPage và redirect /management sang /dashboard); thiết kế lại giao diện Dashboard và Trung tâm Báo cáo theo chuẩn bố cục 4 tầng công thái học (< 250-300 dòng); sửa lỗi hiển thị công thợ và sửa đứt gãy hợp đồng API báo cáo giữa FE & BE; nâng cấp Backend hỗ trợ đối soát tất cả đối tác và mở rộng 8 loại báo cáo vận hành - tài chính.
- **2026-10-26 - Plan 37 - Công Thợ Theo Khâu Mặc Định Gắn Chấm Công, Đơn Giá Giờ Theo Khâu & Phiếu Lương Theo Ngày:** Chuyển đổi toàn diện công thợ theo giờ sang mô hình phiên khâu thời gian thực (Job Segment), gắn kết tự động với ca chấm công camera selfie (/attendance); quản lý phân khâu mặc định cho thợ xưởng, cài đặt đơn giá giờ VNĐ/khâu độc lập (bỏ hệ số cũ); checkout khâu phụ tự động quay lại khâu mặc định; tích hợp bảng lương tạm tính theo từng ngày (/operations/payslip) và phiếu lương chính thức đã chốt kỳ.
- **2026-10-26 - Plan 36 - Chuẩn Hóa Kiến Trúc Domain Handovers & Partners và Đồng Bộ Frontend Với Backend Internal:** Di chuyển trọn vẹn Cổng đối tác (PartnerHandoverPage, các tabs đếm đồ bẩn, kiểm nhận đồ sạch và hooks) từ operations/partners sang operations/handovers, xóa bỏ thư mục operations/partners đặt sai vị trí nghiệp vụ; giữ management/partners là nơi duy nhất quản lý dữ liệu đối tác (partners, item_catalogs, brands); loại bỏ 100% any trong StaffManagementPage.
- **2026-10-26 - Plan 35 - Chức Năng Lưu & Chọn Chữ Ký Đã Lưu Trong Tài Khoản Cho Web Internal:** Bổ sung trường signatureUrl vào bảng accounts (StaffAccount) và DTO UpdateProfileDto ở Backend; xây dựng SignatureInputComponent hỗ trợ toggle dùng chữ ký đã lưu / ký tay mới và checkbox lưu làm mặc định; tích hợp trọn vẹn vào ProfileEditModal và 5 vị trí ký nhận (PrepOrderModal, SignatureModal, ShipperCountPartnerModal, PartnerReceiptTabComponent, PartnerCountTabComponent).

- **2026-10-25 - Plan 34 - Tái Cấu Trúc UI/UX Trang Chủ (Hero Diagonal Split Video-Ảnh & Di Dời Form Liên Hệ Xuống Pre-Footer):** Tái cấu trúc Hero Section thành dạng chia chéo (Diagonal Split 12°-14°) với video loop xưởng giặt tự động hóa bên trái và ảnh thành phẩm chất lượng cao kèm floating trust badges bên phải; tích hợp framer-motion entrance reveal và tự động pause video khi out-of-view; di dời form liên hệ xuống vị trí Pre-Footer tích hợp cam kết chuyển đổi B2B (tặng 01 tuần giặt mẫu, giao nhận 24/7, bồi thường 100%); mở rộng schema Setting và CMS Admin cho phép tùy biến video URL, poster và ảnh bên phải.
- **2026-10-25 - Plan 32 - Tái Cấu Trúc Toàn Diện Thư Mục & Chuẩn Hóa Kiến Trúc fe-nextjs-thanhxuan-laundry:** Chuẩn hóa cấu trúc thư mục phẳng theo chuẩn fe-react-thanhxuan-internal (AGENTS.md Mục 5.5): [Tên]Page.tsx, modals/[Tên]Modal.tsx, components/[Tên]Component.tsx; tổ chức lại 11 module Admin và 6 module Public, shared components (common/, layout/, ui/), loại bỏ 100% any trong route public và triệt tiêu toàn bộ file re-export mồ côi.
- **2026-10-25 - Plan 33 - Tái Cấu Trúc Thư Mục Laundry Đồng Bộ Với Internal & Chuẩn NestJS:** Tạo LaundryModule và constants đóng gói 12 submodule giặt là đăng ký vào AppModule, di chuyển toàn bộ repository vào thư mục repositories/ và dọn dẹp triệt để 7 file cũ, cập nhật toàn bộ import.
- **2026-10-15 - Plan 31 - Dọn Dẹp File Thừa Mồ Côi & Chuẩn Hóa Tên Màn Hình Frontend Ánh Xạ Backend:** Dọn dẹp sạch sẽ 6 file thừa/mồ côi (ItemCounterCardComponent, WarehouseSlipGalleryTabComponent, WarehouseRecountQueueTabComponent, CreateHandoverModal, RegisterModal, management/reports/); chuẩn hóa tên 6 màn hình Frontend cấp cao nhất (HourlyWorkStationPage, HourlyWorkReviewPage, WarehouseHandoverPage, ShipperHandoverPage, ShipperFuelPage, PartnersManagementPage) ánh xạ 1-1 với 8 module Backend; triệt tiêu 100% file bridge/alias re-export tạm thời.
- **2026-10-15 - Plan 29 & Plan 30 - Chuẩn Hóa Bộ Lọc Ngày Phiếu Giao Nhận & Chuyển Đổi Trạm Khoán Việc Sang HourlyWork:** Chuẩn hóa bộ lọc ngày thư viện ảnh phiếu (từ ngày đầu tháng đến ngày mai), kiểm nhận đối tác ca đêm 21h-24h tự động chọn ngày mai, đổi tên Kho Sạch sang Phiếu Giao Nhận và tích hợp sửa phiếu qua PrepOrderModal; chuyển đổi trạm khoán việc thợ xưởng sang tính tiền công theo giờ (minutesWorked/60 * hourlyBaseRate * coefficient) với 7 khâu công việc chuẩn, ràng buộc ca OPEN và giao diện trạm ghi công thợ trực quan.
- **2026-10-13 - Plan 28 - Chuẩn Hóa Toàn Diện Schema & Dọn Rác Dữ Liệu Các Bảng (Accounts, ItemCatalogs, HandoverRecords):** Chuẩn hóa bảng accounts (xóa bỏ roles: string[] trùng lặp, dùng duy nhất role: StaffRole, bỏ pay_profile rỗng mặc định); chuẩn hóa bảng item_catalogs đúng 8 trường cốt lõi (đổi customerPrice -> priceToCustomer, giữ sortOrder, loại bỏ 100% khoán thợ cũ foldingRateWorker/ironingRateWorker); triệt tiêu mảng rỗng mặc định notes: [] trong handover_records bằng default: undefined; chạy script dọn dẹp và $unset dữ liệu sạch sẽ trên MongoDB Atlas.
- **2026-10-13 - Plan 27 - Tinh Gọn Triệt Để Bản Ghi HandoverRecord, Triệt Tiêu Lặp Base64 Chữ Ký & Mảng Mặc Định Rỗng:** Loại bỏ preparedByName/Signature/at/warehouseManagerId khỏi cleanClothes, lưu chữ ký duy nhất 1 nơi tại signatures.warehouseManager (tiết kiệm 50% dung lượng byte do nhân đôi Base64); loại bỏ các giá trị mặc định rỗng (dirtyClothes, notes, recount) trong Mongoose Schema; dọn dẹp sạch sẽ toàn bộ collection handover_records trên MongoDB Atlas.


