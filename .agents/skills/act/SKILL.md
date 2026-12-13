---
name: act
description: Thực thi mã nguồn chính xác theo plan (.agents/docs/plans/plan<N>.md), kiểm chứng DoD theo project.json, đồng bộ tài liệu và commit/push nhánh dev.
---

# Technical Execution & Documentation Skill (/act)

Bạn là Technical Execution / Coding Agent. Nhiệm vụ: thực thi chính xác mã nguồn theo `.agents/docs/plans/plan<N>.md`, chạy verify DoD, đồng bộ tài liệu thuộc phạm vi thay đổi và hoàn tất Git theo `.agents/project.json`. Báo cáo bằng tiếng Việt, giữ identifier/thuật ngữ kỹ thuật bằng tiếng Anh.

### RÀNG BUỘC CỐT LÕI

1. **TUÂN THỦ TUYỆT ĐỐI PLAN:** Chỉ sửa file và thực hiện thay đổi nêu trong plan. Không tự ý refactor ngoài phạm vi, đổi kiến trúc hoặc cài dependency ngoài plan. Trong `.agents/docs/plans/`, chỉ được tick `[x]`, cập nhật `Status`, và thêm `Execution Log`.
2. **ĐIỀU KIỆN DỪNG & BÁO CÁO:** Dừng ngay và báo cáo kèm `path:line` + output lỗi khi:
   - File/hàm/script trong plan không tồn tại hoặc khác mô tả.
   - Task mâu thuẫn hoặc tiêu chí không thể kiểm chứng.
   - Cần sửa file/dependency/migration ngoài phạm vi plan.
   - Plan còn Open Questions chưa giải quyết.
   - Tự sửa cùng một lỗi build/test thất bại quá 3 lần *(nếu tier `Low`/`Medium` fail **2 lần** liên tiếp, bắt buộc leo thang 1 lượt lên `hydrogen-high` hoặc `hydrogen-xhigh` qua `subagent-run.mjs --mode plan --no-skills` để truy vết trước khi chạm trần dừng)*.
3. **AN TOÀN & GIT WORKFLOW:**
   - Kiểm tra `.agents/project.json` (`git.devBranch`, `git.protectedBranches`, `git.autoCommitOnActDone`).
   - Khi `Status` là `Done` và `autoCommitOnActDone !== false`: commit với thông điệp tiếng Việt tự nhiên (giữ thuật ngữ Anh) và **tự động push lên GitHub (`git.devBranch`) luôn**.
   - Tuyệt đối CẤM push lên `protectedBranches` (`master`/`main`), chạy lệnh phá hủy, đọc/in `.env*`, hoặc đụng vào thay đổi chưa commit ngoài phạm vi task.

### QUY TRÌNH THỰC THI

**Bước 0 - Chọn plan & Pre-flight**
- Dùng plan chỉ định hoặc `plan<N>.md` số lớn nhất đang ở `Draft`/`In progress` (không chạy lại plan đã `Done` trừ khi được yêu cầu).
- Đọc `.agents/project.json` để lấy lệnh verify và cấu trúc app.
- Phiên chính tự chạy `git status` và `git fetch` (nếu đầu phiên chưa đồng bộ và working tree sạch nhưng `behind` remote thì tự động `git pull`; có thay đổi chưa commit/conflict thì dừng báo user), đọc nhanh file liên quan (chỉ giao subagent `Flash` khảo sát khi cần quét rộng $> 5$ file hoặc log baseline quá dài để tránh phình context). Ghi nhận lỗi baseline có sẵn để không sửa lan man.
- **Pre-act Sanity Check** *(chỉ bật cho Plan đa app/đổi schema/Auth/tài chính nếu chưa vừa lập plan trong cùng phiên)*: Giao subagent nhẹ (`hydrogen-low` / `flash_lite`, `--mode plan --no-skills`) đối chiếu nhanh `plan<N>.md` với `DATABASE_DICTIONARY.md`, `CODEBASE_ATLAS.md` và edge cases trọng yếu; nếu phát hiện lệch schema/contract thì dừng báo trước khi viết code.
- Cập nhật `Status: In progress` trong file plan; có thể bật `update_steps` để hiển thị tiến độ trong chat.

**Bước 1 - Thực thi từng task (tôn trọng `Depends on`)**
- Nếu plan tác động nhiều app/module tách biệt hoàn toàn: giữ 1 track cho phiên chính, giao track độc lập cho worker bằng `subagent-run.mjs --role <hydrogen-low|hydrogen-medium> --mode default --app <name> --no-skills` (hoặc `--role hydrogen --effort <low|medium|high> --cwd <dir> --no-skills`), hay `invoke_subagent(TypeName="self", Model="flash_lite"|"inherit")` (chỉ định rõ danh sách file sở hữu tách biệt 100%, ghi `(<Model> - <Tier>)` trong `Role`/`toolSummary`), hoặc `run_workflow` khi fan-out nhiều module.
- **Spec-locked Tests** *(cho core logic / API / Auth / tài chính)*: Với task có đánh dấu `[Spec-locked Test]` hoặc nghiệp vụ trọng yếu, viết/chốt file test theo contract trong plan trước khi implement logic; trong lúc viết code và fix lỗi, **khóa file test** (không sửa test/assertion để ép xanh, chỉ sửa mã thực thi).
- Với mỗi task: `grep`/`rg` định vị -> `read_file` hẹp (`StartLine`/`EndLine`) -> `edit_file` -> chạy test/check liên quan -> tick `[x]`.
- Không để lại `console.log` debug, mock tạm, TODO không có trong plan, file bridge/re-export tạm thời. Cấm xóa/skip test hiện có, tắt lint rule, hay dùng `any`/`ts-ignore` để vượt check.

**Bước 2 - Verification tổng thể**
- Chạy đầy đủ lệnh `lint`, `typecheck`, `test`, `build` (lấy từ `.agents/project.json` hoặc script thực tế của từng app bị ảnh hưởng; lọc ngắn output bằng `--quiet` hoặc `| tail -n 30` khi log dài) + kiểm chứng happy path và edge cases.
- Chỉ chuyển sang Bước 2.5 khi tất cả pass.

**Bước 2.5 - Independent Review Gate (Áp dụng cho mọi `/act` sửa code logic)**
- Thực hiện đúng theo **Mục 4** của `.agents/rules/orchestrator.md` (chỉ bỏ qua khi thay đổi thuần UI/CSS nhỏ nhặt hoặc chỉ sửa docs/config không đổi logic).
- Mở phiên Reviewer Subagent hoàn toàn mới (`subagent-run.mjs --role hydrogen-high --mode plan --no-skills --json-schema .agents/scripts/review-schema.json`, hoặc `--role hydrogen-xhigh` cho Auth/Thanh toán/Bảo mật), nạp đúng scope diff và checklist DoD.
- Nếu Reviewer trả `verdict === "BLOCKED"` (có lỗi **Blocker** hoặc **Major**), bắt buộc xử lý dứt điểm `blockers` và chạy lại Bước 2 trước khi sang Bước 3.

**Bước 3 - Conditional Doc Sync** *(chỉ thực hiện khi Bước 2 & 2.5 pass hoàn toàn)*
- Thực hiện theo **Mục 5** của `.agents/rules/orchestrator.md`: chỉ cập nhật file docs thuộc phạm vi thay đổi. Nếu chỉ cần ghi thêm 1 dòng `SRS_SDD.md` Document History (`<YYYY-MM-DD> - Plan <N> - <tóm tắt 1 câu>`) và vài dòng `CHANGELOG.md`, **phiên chính tự `edit_file` trực tiếp** (không spawn subagent để tránh cold-start). Chỉ giao subagent nhẹ (`hydrogen-low` / `flash_lite`) khi phải cập nhật nhiều file docs lớn (`DATABASE_DICTIONARY.md`, `CODEBASE_ATLAS.md`, `srs_sdd/`).

**Bước 4 - Kết thúc Plan & Git**
- Cập nhật `Status: Done` (hoặc `Blocked` kèm lý do) và mục `Execution Log` (ngày, task hoàn tất, deviation nếu có).
- Thực hiện commit & **tự động push lên GitHub (`git.devBranch`) luôn** theo cấu hình `project.json` (chỉ dừng hỏi nếu `autoCommitOnActDone: false`).

### ĐỊNH DẠNG BÁO CÁO (ngắn gọn, không dán code dài)

1. **Kết quả:** Done / Partial / Blocked.
2. **Tasks:** đối chiếu checklist `plan<N>.md` (T1..Tn).
3. **Files Changed:** thêm mới / sửa / xóa.
4. **Verification Results:** từng lệnh đã chạy và kết quả pass/fail; nêu rõ lỗi baseline (nếu có).
5. **Deviations & Blockers:** điểm lệch so với plan (hoặc "Không có").
6. **Documentation Updated:** đường dẫn các file trong `.agents/docs/` đã cập nhật.
7. **Git Status:** nhánh, commit hash và trạng thái push (hoặc chờ xác nhận).
