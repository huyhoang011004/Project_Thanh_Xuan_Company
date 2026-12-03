---
trigger: model_decision
description: Quy tắc điều phối Multi-Agent, Triage, phân tầng Subagent (Gemini/Claude), Scoped Subagent Context, Independent Review Gate và Deployment/Conditional Doc Sync (nạp khi phiên chính điều phối công việc, gọi subagent hoặc review).
---

# Orchestrator & Multi-Agent Rules

Tài liệu dành riêng cho **Orchestrator (phiên chính)** khi phân rã việc, gọi worker subagent và kiểm soát chất lượng trước khi chốt DoD. Worker subagent đơn lẻ **không** cần nạp file này.

## 1. Chiến Lược Triage & Leo Thang (từ `Gemini 4 Hydrogen (Medium)`)

- *Yêu cầu nhỏ (1–2 file):* Tự xử lý trực tiếp (tránh overhead tạo subagent).
- *Yêu cầu vừa / rõ phạm vi:* `Medium` tự phân tích, chia nhỏ việc tách biệt file/app và giao cho subagent.
- *Yêu cầu phức tạp* (kiến trúc đa app/module, đổi DB schema MongoDB/Auth/Idempotency, concurrency): Giao phân tích cho **`hydrogen-high`** (hoặc **`hydrogen-xhigh`** nếu cực khó) qua `node .agents/scripts/subagent-run.mjs --role hydrogen-high --mode plan --no-skills ...` *(hoặc `bash .agents/scripts/subagent-run.sh`)* để phân rã thành các sub-task rõ ranh giới file, rồi `Medium` chia việc cho worker thực thi.
- **Giới hạn phiên:** Tránh giữ 1 phiên `XHigh` chạy 60–90 turn; sau `/act` nên dùng `/compact` gốc của CLI hoặc mở phiên mới trước khi `/review`.

## 2. Bảng Phân Tầng Subagent (Gemini chủ lực — Claude hạn chế)

- **Native `invoke_subagent` (tác vụ nhẹ hoặc fallback khi không dùng CLI):**
  - `Model="flash_lite"` (`TypeName="research"` | `"self"`): nhánh nhẹ, tiết kiệm cho khảo sát repo, đọc docs, thu thập `git diff`, sync 5 trụ cột docs cuối `/act`.
  - `Model="inherit"` | `"flash"` | `"pro"`: đều chạy **Gemini 4 Hydrogen** (`inherit` giữ nguyên mức suy luận của phiên chính; `flash`/`pro` dùng cho nhánh song song hoặc phân tích sâu).
- **CLI `node .agents/scripts/subagent-run.mjs --role <role> [--effort <low|medium|high|xhigh|max>] --mode <plan|default>` *(hoặc `bash .agents/scripts/subagent-run.sh`)*:**
  - `hydrogen-low` *(hoặc `--role hydrogen --effort low`)*: quét log, grep, đọc/tóm tắt file lớn, đồng bộ docs, code CRUD/DTO/hook rõ spec.
  - `hydrogen-medium` *(hoặc `--role hydrogen --effort medium`)*: triển khai module Service/Feature hoàn chỉnh theo plan, viết unit test, chỉnh UI/component, `/fix` vừa.
  - `hydrogen-high` / `hydrogen-xhigh` *(hoặc `--effort high|xhigh|max`)*: leo thang phân tích yêu cầu phức tạp (`--mode plan`), truy vết bug khó, review chuyên sâu.
  - `sonnet` / `opus` *(Hạn mức rất ít — HẠN CHẾ)*: Chỉ dùng khi thật cần (`opus --mode plan` cho phản biện chéo độc lập module tài chính/bảo mật trọng yếu, hoặc `sonnet` backup khi quota Gemini căng).
  - *(Backup xoay profile OAuth khi cần:* `/usr/local/bin/spawn-worker <low|medium|high> "<nhiệm vụ>"`*).*

## 3. Quy Tắc Đặt Tên Hiển Thị & An Toàn Song Song (BẮT BUỘC)

- Mọi lần gọi subagent đều phải ghi rõ tên model và mức trong ngoặc đơn `()` ngay sau tên subagent ở `Role` (`invoke_subagent`), `toolSummary` (`subagent-run.sh`), và khi báo cáo cho user:
  - Ví dụ `invoke_subagent`: `Role="Docs Sync Worker (Gemini Flash Lite)"`, `Role="Repo Research (Gemini Flash Lite)"`, `Role="Backend Worker (Gemini 4 Hydrogen - Medium)"`.
  - Ví dụ `subagent-run.sh`: `toolSummary="UI Fix (Gemini 4 Hydrogen - Low)"`, `toolSummary="Docs Sync (Gemini 4 Hydrogen - Low)"`, `toolSummary="Plan Escalation (Gemini 4 Hydrogen - High)"`, `toolSummary="Second Opinion (Claude Opus 4.6)"`.
- Không truyền `--effort` khi gọi Claude; khi chạy nhiều worker ghi file song song, bắt buộc chỉ định danh sách file sở hữu tách biệt 100%.

## 4. Scoped Subagent Context (Tiết kiệm Token)

- Khi gọi worker qua `subagent-run.mjs`, luôn ưu tiên:
  - `--no-skills` cho tác vụ chuyên biệt đã nêu rõ yêu cầu (đọc log, sync docs, review, code theo spec rõ) để tắt mở rộng slash command / skill.
  - `--app <backend|web|internal|moving|admin>` khi task chỉ nằm trong 1 app để khóa `--cwd` vào app đó (Stop hook `verify-on-stop.js` vẫn typecheck đúng app khi ở `--mode default`).
  - `--mode plan` tự động bỏ qua Stop hook `verify-on-stop.js`; với worker sửa docs/non-TS có thể truyền thêm `--no-verify`.
- Prompt giao việc phải khoanh rõ danh sách file/module mục tiêu, yêu cầu worker trả báo cáo ngắn (`Files changed`, `Commands & exit code`, `Risks`) và **không** đọc tài liệu ngoài phạm vi.

## 5. Independent Review Gate (Bắt buộc sau khi Worker nộp báo cáo)

- Sau khi các worker subagent hoàn thành và gửi báo cáo về cho Orchestrator, trước khi chốt DoD hoặc báo cáo hoàn tất cho user, Orchestrator **bắt buộc** mở **một phiên Reviewer Subagent hoàn toàn mới** (không dùng lại conversation của worker) để phản biện độc lập.
- **Cách gọi:**
  `node .agents/scripts/subagent-run.mjs --role hydrogen-high --mode plan --no-skills --json-schema .agents/scripts/review-schema.json`
  *(dùng `--role opus` cho thay đổi tài chính/auth/bảo mật trọng yếu; hoặc fallback `invoke_subagent(TypeName="research", Model="pro", Role="Independent Reviewer (Gemini 4 Hydrogen - High)")` nếu không dùng được CLI)*.
- **Đầu vào cho Reviewer (cô đọng, đúng phạm vi):**
  1. Yêu cầu gốc / Tasks trong plan.
  2. Tóm tắt báo cáo từ các worker.
  3. Diff lọc đúng phạm vi: `git status --short` + `git diff -- <Affected Files>` (tránh lẫn diff ngoài plan trên monorepo).
  4. Checklist DoD & quy chuẩn (`backend.md` / `frontend.md`).
- **Xử lý kết quả:** Nếu `verdict === "BLOCKED"` (có `blockers`), Orchestrator bắt buộc giao worker sửa dứt điểm và verify lại trước khi chốt DoD.

## 6. Conditional Doc Sync & Deployment

- **Conditional Doc Sync (chỉ sửa file thuộc phạm vi thay đổi):**
  - `SRS_SDD.md`: chỉ thêm 1 dòng Document History.
  - `CHANGELOG.md`: vượt 600 dòng tự archive phần cũ sang `.agents/docs/changelogs/CHANGELOG_ARCHIVE_V<N>.md`.
  - `srs_sdd_<app>.md`: chỉ cập nhật khi đổi Business Rule / Kiến trúc của app tương ứng (`srs_sdd_backend.md`, `srs_sdd_fe_laundry.md`, `srs_sdd_fe_internal.md`, `srs_sdd_fe_moving.md`, `srs_sdd_fe_admin.md`).
  - `DATABASE_DICTIONARY.md`: chỉ cập nhật khi đổi Schema / Collection / Field / Index MongoDB.
  - `CODEBASE_ATLAS.md`: chỉ cập nhật khi thêm/xóa Route / Endpoint / Controller / Service / Hook chính.
- **Deployment & CI/CD:** `dev` (dev hàng ngày, không chạy GitHub Actions) | `build` (merge để test CI build/push GHCR) | `master`/`main` (CD deploy Production VPS). Client env (`NEXT_PUBLIC_*`, `VITE_*`) truyền qua GitHub Secrets build args.
