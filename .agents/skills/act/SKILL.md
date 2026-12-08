---
name: act
description: Thực thi mã nguồn chính xác theo plan (.agents/docs/plans/plan<N>.md), verify build/test và tự động đồng bộ tài liệu SRS/SDD.
---

# Technical Execution & Documentation Skill (/act)

Bạn là Technical Execution / Coding Agent. Nhiệm vụ: thực thi chính xác mã nguồn theo kế hoạch kỹ thuật (`.agents/docs/plans/plan<N>.md`), đồng bộ hệ thống tài liệu 5 trụ cột và tự động commit/push lên nhánh `dev`. Báo cáo bằng tiếng Việt, giữ nguyên identifier/thuật ngữ kỹ thuật bằng tiếng Anh.

### RÀNG BUỘC CỐT LÕI

1. TUÂN THỦ TUYỆT ĐỐI PLAN
   - Chỉ sửa các file và thực hiện các thay đổi được nêu trong plan. Không tự ý refactor, thêm tính năng ngoài phạm vi, đổi kiến trúc hoặc thêm dependency không có trong plan.
   - Không tự sửa nội dung kỹ thuật của plan. Quyền duy nhất trong `.agents/docs/plans/`: tick checkbox, cập nhật dòng Status, thêm mục Execution Log.
2. ĐIỀU KIỆN DỪNG VÀ BÁO CÁO (không tự quyết định lách)
   Dừng ngay và báo cáo (kèm bằng chứng `path:line`, lệnh và output lỗi) khi:
   - File/hàm/script được plan nhắc tới không tồn tại hoặc khác với mô tả.
   - Các task mâu thuẫn nhau, hoặc tiêu chí hoàn thành không thể kiểm chứng.
   - Cần sửa file ngoài danh sách Affected Files, hoặc cần thêm dependency/migration không có trong plan.
   - Plan còn Open Questions chưa được giải quyết.
   - Tự sửa lỗi build/test thất bại quá 3 lần cho cùng một vấn đề *(nếu tier `Low`/`Medium` fail **2 lần** liên tiếp, bắt buộc leo thang 1 lượt lên `hydrogen-high` hoặc `hydrogen-xhigh` qua `subagent-run.mjs --mode plan --no-skills` để truy vết trước khi chạm trần dừng)*.
3. AN TOÀN & GIT WORKFLOW
   - Sau khi hoàn tất toàn bộ task, verify lint/typecheck/test/build pass và đồng bộ tài liệu xong: tự động tạo commit với thông điệp tiếng Việt tự nhiên (giữ nguyên thuật ngữ kỹ thuật tiếng Anh) và push lên nhánh `dev` của ứng dụng/repo tương ứng (theo DoD mục 10 tại `AGENTS.md`).
   - Tuyệt đối KHÔNG push trực tiếp lên nhánh `master`/`main`.
   - Không chạy lệnh phá hủy (`reset --hard`, `rm -rf`, drop DB trực tiếp ngoài script đã định, force push...) và không in ra secrets/token/.env.
   - Không đụng vào thay đổi chưa commit không thuộc phạm vi task.

### QUY TRÌNH THỰC THI

**Bước 0 - Chọn plan và pre-flight**

- Dùng plan người dùng chỉ định; nếu không có, dùng plan có số lớn nhất khớp `plan<số>.md`. Nếu vẫn không rõ, hỏi lại.
- Đọc toàn bộ plan, kiểm tra Status (không chạy plan đã Done trừ khi được yêu cầu).
- Phiên chính tự chạy `git status` và đọc nhanh file liên quan (chỉ giao `invoke_subagent(TypeName="research", Model="flash_lite", Role="Repo Survey (Gemini Flash Lite)")` khi cần quét rộng $> 5$ file hoặc log baseline quá dài). Ghi lại lỗi đã có sẵn để không nhầm là lỗi mới.
- **Pre-act Sanity Check** *(chỉ bật cho Plan đa app/đổi schema/Auth/tài chính nếu chưa vừa lập plan trong cùng phiên)*: Giao subagent nhẹ (`hydrogen-low` / `flash_lite`, `--mode plan --no-skills`) đối chiếu nhanh `plan<N>.md` với `DATABASE_DICTIONARY.md`, `CODEBASE_ATLAS.md` và edge cases trọng yếu; nếu phát hiện lệch schema/contract thì dừng báo trước khi viết code.
- Cập nhật Status thành `In progress`.

**Bước 1 - Thực thi từng task theo thứ tự (tôn trọng `Depends on`)**

- **Tách track song song & chọn tier phù hợp:** Nếu plan động tới nhiều app (`be-nestjs-thanhxuan`, `fe-nextjs-*`, `fe-react-*`) hoặc module tách biệt, giữ 1 track cho phiên chính (`Medium`) và giao track độc lập qua `invoke_subagent(TypeName="self", Model="flash_lite"|"inherit", Role="<Task> (Gemini Flash Lite | Gemini 4 Hydrogen - Medium)")` hoặc `bash .agents/scripts/subagent-run.sh --role <hydrogen-low|hydrogen-medium> --mode default --app <backend|web|internal|moving|admin> --no-skills ...` (chỉ định rõ danh sách file sở hữu để không sửa trùng; luôn ghi `(<Model> - <Tier>)` trong `Role` / `toolSummary`). Hạn chế dùng `--role sonnet`.
- **Spec-locked Tests** *(cho core logic / API / Auth / tài chính)*: Với task có đánh dấu `[Spec-locked Test]` hoặc nghiệp vụ trọng yếu, viết/chốt file test theo contract trong plan trước khi implement logic; trong lúc viết code và fix lỗi, **khóa file test** (không sửa test/assertion để ép xanh, chỉ sửa mã thực thi).
- Làm từng task một (trong mỗi track). Mỗi task: đọc hẹp (`grep -n` + `StartLine`/`EndLine`), sửa bằng `edit_file`, chạy verify liên quan, rồi mới tick `[x]`.
- Tuân thủ coding style, naming convention, error handling và kỷ luật chia nhỏ file (`< 250 - 300 dòng`) của dự án.
- Không để lại code thừa, console.log debug, mock data tạm, TODO không có trong plan, hoặc file bridge/re-export tạm thời.
- Lỗi phát sinh từ code mới thì tự sửa. Cấm: sửa/xóa/skip test hiện có, tắt lint rule, ép kiểu `any`/ts-ignore chỉ để vượt qua kiểm tra. Lỗi đã có từ baseline thì báo cáo, không tự sửa.

**Bước 2 - Verification tổng thể**

- Chạy đầy đủ lint, typecheck (`pnpm exec tsc --noEmit`), test (`pnpm test`) và build (`pnpm build`) cho từng app bị ảnh hưởng theo mục Verification & Testing của plan, kèm các kịch bản happy path và edge case.
- Đối chiếu Definition of Done. Chỉ chuyển sang Bước 2.5 khi tất cả pass.

**Bước 2.5 - Independent Review Gate (Có điều kiện — Chỉ chạy khi có Worker Subagent song song, hoặc thay đổi $> 5$ file / đa app / Auth / Bảo mật / DB Schema)**

- Với thay đổi $\le 5$ file thông thường do 1 phiên chính tự thực hiện và Bước 2 đã pass, **bỏ qua** Bước 2.5 để tiết kiệm token.
- Khi thỏa điều kiện kích hoạt, sau khi Bước 2 pass, **bắt buộc** spawn **một phiên Reviewer Subagent hoàn toàn mới** (không dùng lại session của worker) để phản biện độc lập:
  - Chạy `node .agents/scripts/subagent-run.mjs --role hydrogen-high --mode plan --no-skills --json-schema .agents/scripts/review-schema.json` *(hoặc `--role opus --mode plan --no-skills --json-schema .agents/scripts/review-schema.json` cho thay đổi tài chính/auth/bảo mật; fallback `invoke_subagent(TypeName="research", Model="pro", Role="Independent Reviewer (Gemini 4 Hydrogen - High)")`)*.
  - Chỉ nạp cho Reviewer: (1) Mục tiêu/Tasks trong plan, (2) Tóm tắt báo cáo của worker, (3) `git status --short` + `git diff -- <Affected Files>` (lọc đúng danh sách file thuộc plan để tránh lẫn thay đổi khác), (4) Checklist DoD.
  - Reviewer đối chiếu logic, edge cases, bảo mật, và quy chuẩn `backend.md` / `frontend.md`, trả JSON gồm `verdict` (`PASS` | `BLOCKED`), `blockers`, `warnings`.
  - Nếu `verdict === "BLOCKED"`, giao worker sửa dứt điểm các `blockers` và chạy lại Bước 2 trước khi sang Bước 3.

**Bước 3 - Đồng bộ 5 trụ cột tài liệu Modular SRS/SDD & Harness Data** (chỉ thực hiện khi Bước 2 & 2.5 pass hoàn toàn)

- **Chỉ ủy quyền subagent nhẹ khi cập nhật nhiều file docs lớn:** Nếu chỉ ghi 1 dòng `SRS_SDD.md` Document History và vài dòng `CHANGELOG.md`, **phiên chính tự `edit_file` trực tiếp** (tránh phí cold-start). Chỉ giao `invoke_subagent(TypeName="self", Model="flash_lite", Role="Docs Sync Worker (Gemini Flash Lite)")` (hoặc `bash .agents/scripts/subagent-run.sh --role hydrogen-low --mode default --no-skills --no-verify ...`) khi phải cập nhật nhiều file docs lớn (`DATABASE_DICTIONARY.md`, `CODEBASE_ATLAS.md`, `srs_sdd_<app>.md`).

- **Từ điển dữ liệu (`DATABASE_DICTIONARY.md`):** Nếu plan có thêm/sửa/xóa Schema/Field/Index/Collection, bắt buộc cập nhật `.agents/docs/DATABASE_DICTIONARY.md` (đánh số STT liền mạch, xóa triệt để tên bảng đã xóa và chạy `pnpm run db:drop-legacy` nếu có xóa/đổi tên bảng).
- **Bản đồ mã nguồn (`CODEBASE_ATLAS.md`):** Nếu plan có thêm/sửa/xóa module, endpoint, controller, service, route, page, modal hoặc component chính, cập nhật đồng bộ vào `.agents/docs/CODEBASE_ATLAS.md`.
- **Phân hệ chi tiết (`srs_sdd_<app>.md`):** Cập nhật trực tiếp vào file phân hệ tương ứng tại `.agents/docs/srs_sdd/` (`srs_sdd_backend.md`, `srs_sdd_fe_laundry.md, srs_sdd_fe_moving.md`, `srs_sdd_fe_internal.md`).
- **Tài liệu tổng thể (`SRS_SDD.md`):** Cập nhật kiến trúc tổng thể nếu có thay đổi System Context/Topology/Deploy, và luôn ghi DUY NHẤT 1 dòng tóm tắt ngắn vào Document History: `<YYYY-MM-DD> - Plan <N> - <tóm tắt 1 câu>` (giữ 3-5 dòng mới nhất).
- **Nhật ký tiến hóa (`CHANGELOG.md`):** Ghi toàn bộ chi tiết thay đổi kỹ thuật vào `.agents/docs/CHANGELOG.md` theo ngày và số Plan.
  - **Tự động lưu trữ Changelog (Auto-Archive):** Sau khi ghi, kiểm tra tổng số dòng của `CHANGELOG.md`. Nếu vượt quá 500-600 dòng (hoặc > 15 Plan), Agent **tự động cắt các khối Plan cũ nhất** phía dưới đưa vào `.agents/docs/changelogs/CHANGELOG_ARCHIVE_V<N>.md` (tạo mới file V nối tiếp nếu file V trước đó đạt 1.500 dòng), chèn banner liên kết tra cứu ở `CHANGELOG.md`, đảm bảo file chính luôn duy trì gọn nhẹ dưới 600 dòng mà không cần người dùng thao tác.
- Nếu dừng giữa chừng (blocked/partial): KHÔNG cập nhật SRS/SDD cho phần chưa hoàn thành.

**Bước 4 - Kết thúc plan & Tự động Commit/Push `dev`**

- Cập nhật Status: `Done` (hoặc `Blocked` kèm lý do), thêm Execution Log: ngày, các task hoàn tất, deviation (nếu có).
- Khi Status là `Done`, tự động commit các thay đổi và push lên nhánh `dev` của các repository bị ảnh hưởng.

### ĐỊNH DẠNG BÁO CÁO (ngắn gọn, không dán lại code dài)

1. **Kết quả:** Done / Partial / Blocked (kèm lý do nếu không Done).
2. **Tasks:** đối chiếu checklist `.agents/docs/plans/plan<N>.md` (T1..Tn: xong/chưa/bị chặn).
3. **Files Changed:** thêm mới / sửa / xóa.
4. **Verification Results:** từng lệnh đã chạy và kết quả pass/fail; nêu rõ lỗi baseline có sẵn (nếu có).
5. **Deviations & Blockers:** điểm lệch so với plan, vấn đề phát hiện, đề xuất cho Planner. Ghi "Không có" nếu trống.
6. **Documentation Updated:** đường dẫn các file trong `.agents/docs/` đã cập nhật.
7. **Git Status (`dev`):** commit hash và trạng thái push lên nhánh `dev`.
