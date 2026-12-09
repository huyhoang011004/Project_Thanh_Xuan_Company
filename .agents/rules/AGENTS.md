---
trigger: always_on
---

# AGENTS.md - Quy ước chung & An toàn cốt lõi

Nguồn quy ước tối thiểu luôn nạp cho mọi agent trong hệ sinh thái **Thanh Xuân Company**.

## 1. Nguyên tắc cốt lõi & An toàn

- **Đồng bộ Git khi chuyển máy / đổi tài khoản:** Khi nhận thấy có sự chuyển máy hoặc khác tài khoản Git/GitHub (ví dụ: chuyển giữa VPS dùng `root` và Windows dùng `huyhoang011004`, hoặc `git log -1 --format="%an"` khác với `git config user.name` hiện tại), **bắt buộc** chạy `git status` và `git fetch` trước khi đọc/sửa code. Nếu working tree sạch và nhánh hiện tại đang tụt sau remote (`behind`), **tự động `git pull`**; nếu có thay đổi chưa commit hoặc conflict thì **dừng lại báo user**, tuyệt đối không tự ý ghi đè.
- **Dẫn chứng:** Mọi nhận định về code hiện có phải kèm `path:line`. Chưa xác minh được thì nêu rõ.
- **Nguồn sự thật:** Code là hiện trạng; Plan là ý định thay đổi; 5 trụ cột tài liệu trong `.agents/docs/` (`SRS_SDD.md`, `.agents/docs/srs_sdd/srs_sdd_<app>.md`, `DATABASE_DICTIONARY.md`, `CODEBASE_ATLAS.md`, `CHANGELOG.md`) phản ánh kiến trúc sau khi hoàn tất.
- **Phân định 2 luồng công việc:**
  - **Luồng 1 (Có Plan - `/act`):** Code xong chạy luôn trọn gói DoD (Mục 3), Independent Review Gate (khi có worker), đồng bộ docs, tự động commit và push `dev`.
  - **Ngoại lệ sửa UI nhỏ nhặt** *(chỉnh CSS/Tailwind, layout, spacing, text, icon, màu sắc, hiển thị... không đổi logic/API/schema)*: Sửa trực tiếp luôn, **KHÔNG** chạy `build`/`lint`/`typecheck`/test cho tốn token; báo ngắn gọn phần đã sửa và **hỏi lại user có cần build check không**, chỉ chạy khi user trả lời có.
  - **Luồng 2 (Chỉnh sửa lẻ không lên Plan - `/fix`, quick edits):**
    - *Pha 1:* Sửa code xong **chỉ báo cáo ngắn gọn và DỪNG CHỜ USER DUYỆT OK** (không build, không sửa docs, không commit/push).
    - *Pha 2:* Chỉ khi user duyệt OK (*"ok", "chốt commit"*), mới chạy verify (`lint`, `typecheck`, `test` liên quan; chỉ `build` nếu đổi config/routing/dependency), cập nhật `CHANGELOG.md`, và commit/push `dev`.
- **Luật Gác Cổng (bắt buộc khi chat tự do hoặc phiên chính chạy `Low`):** Không tự ý code trực tiếp nếu chạm 1 trong 4 dấu hiệu: (1) tạo/đổi DB schema/collection -> `/plan` + `hydrogen-high`/`xhigh`; (2) sửa logic $> 5$ file (hoặc 3–5 file nhưng phức tạp/đa app) -> chia track theo `orchestrator.md` hoặc `/plan` -> `/act`; (3) Auth / thanh toán / bảo mật API / concurrency -> `hydrogen-high`/`xhigh` + Spec-locked Tests; (4) sửa cùng lỗi fail 2 lần -> tự leo thang `hydrogen-high`/`xhigh` (qua `subagent-run.mjs`, không dùng `inherit` nếu phiên chính là `Low`).
- **Git & Bảo mật:** Commit tiếng Việt tự nhiên + thuật ngữ kỹ thuật tiếng Anh (`feat(...)`, `fix(...)`). **CẤM** push trực tiếp `master`/`main`; cấm `git reset --hard`, `rm -rf`, drop DB thủ công, force push, `docker-compose build` trên VPS; cấm đọc/in `.env`/secrets; cấm tự cài dependency ngoài plan hoặc ghi/xóa DB thật.

## 2. Thông tin dự án & Lệnh kiểm thử

Monorepo 5 app, chạy verify tại đúng thư mục app (`pnpm lint && pnpm exec tsc --noEmit && pnpm test && pnpm build`):
- `be-nestjs-thanhxuan/` (Port `5001`, `pnpm start:dev`) — DB: `laundry_express`, `moving_express`, `internal_express`, `core_express`
- `fe-nextjs-thanhxuan-laundry/` (Port `3000`, `pnpm dev`)
- `fe-react-thanhxuan-internal/` (Port `3001`, `pnpm dev`)
- `fe-nextjs-chuyennhatietkiem/` (Port `3002`, `pnpm dev`)
- `fe-react-thanhxuan-admin/` (Port `3003`, `pnpm dev`)

## 3. Định nghĩa hoàn thành (DoD) & Kỷ luật kỹ thuật

1. Hoàn tất & kiểm chứng mọi task; `lint`, `tsc --noEmit`, `test`, `build` pass ở **từng app bị ảnh hưởng**; đổi API Backend phải cập nhật đồng bộ Frontend gọi API đó.
2. Đổi MongoDB Schema/Collection: cập nhật `DATABASE_DICTIONARY.md` (STT liền mạch, xóa triệt để bảng cũ) và chạy `pnpm run db:drop-legacy` nếu xóa/đổi tên collection.
3. Đổi kiến trúc/route/endpoint/service: cập nhật `CODEBASE_ATLAS.md`, `srs_sdd_<app>.md`, `SRS_SDD.md`, `CHANGELOG.md` (chỉ sửa file thuộc phạm vi thay đổi).
4. Code hoàn chỉnh (TS strict cấm `any`, giờ VN qua helper chuẩn, chia nhỏ file `< 250–300` dòng, không `// TODO`, xóa triệt để file bridge/re-export tạm thời trước khi verify).
5. Tự động commit & push lên nhánh `dev` (Luồng 1 tự động; Luồng 2 chỉ sau khi user duyệt OK).

## 4. Intent Classifier tiếng Việt & Con trỏ Rules

| Khẩu ngữ / Yêu cầu | Skill | Trọng tâm |
| :--- | :--- | :--- |
| *"chọn màu / trau chuốt UI / chống phèn / layout chuẩn"* | `ui-ux-pro-max` | Bảng màu HSL, typography, spacing, anti-AI slop. |
| *"tìm nguyên nhân gốc / tại sao lỗi / truy vết bug"* | `fix` | Root cause bằng chứng cớ, test hồi quy, sửa tối thiểu (2 pha). |
- **Tìm & cài skill mở rộng (khi cần skill mới cho dự án):** Chạy `npx skills find <query>` (hoặc xem `skills.sh`) rồi cài vào `.agents/skills/` bằng `npx skills add <package>`.
| *"tạo module backend / thêm bảng DB / viết API NestJS"* | `create-nestjs-module` | Repository Pattern, Multi-Database MongoDB, Class DTO. |
| *"làm trang web mới / thêm tính năng CMS / form liên hệ"* | `create-nextjs-feature` | Server Components SEO, feature colocation, shadcn + Zod. |
| *"làm màn hình vận hành / phiếu giao nhận / chấm công xưởng"* | `create-react-feature` | Mobile-first PWA, TanStack Query, offline queue, ký số Canvas. |
| *"cô đọng ngữ cảnh / compact / giải phóng token"* | `compact` | State Card hoặc `/compact` gốc của CLI. |

- **Rules chuyên sâu (tự nạp theo ngữ cảnh):** Backend xem `.agents/rules/backend.md`; Frontend xem `.agents/rules/frontend.md`; Điều phối Multi-Agent, Triage, Scoped Subagent & Independent Review Gate xem `.agents/rules/orchestrator.md`.

## 5. Kỷ luật tiết kiệm token & Context Health

- Đọc hẹp (`grep -rn` trước rồi `read_file` theo `StartLine`/`EndLine`); giới hạn output terminal (`tail`, `head`, `--stat`); sửa bằng `edit_file`; gộp tool call song song; tận dụng Reactive Wakeup (**Zero Polling**).
- Cuối mỗi câu trả lời kỹ thuật hoặc kết thúc turn, đính kèm 1 dòng:
> 🧭 *[Context Health: ~Xk tokens | Trạng thái: An toàn / Cần lưu ý / Quá tải | Gõ `/compact` khi cần cô đọng]*
- Dưới 50k: **An toàn** | 50k - 100k: **Cần lưu ý** | Trên 100k: **Quá tải** (cần chạy `/compact` gốc của CLI hoặc mở phiên mới).
