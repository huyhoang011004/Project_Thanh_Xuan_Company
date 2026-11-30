#!/usr/bin/env node
// Cross-platform subagent runner qua Antigravity CLI (`agy`) cho Windows & Linux/VPS.
// Cho phép chọn chính xác tier (flash-low..hydrogen-xhigh, sonnet, opus) và log chi tiết token usage.
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROLE_TO_MODEL = {
  "flash-low": "gemini-3.8-flash-low",
  "flash-medium": "gemini-3.8-flash-medium",
  "flash-high": "gemini-3.8-flash-high",
  "hydrogen-low": "gemini-4-hydrogen-low",
  "hydrogen-medium": "gemini-4-hydrogen-medium",
  "hydrogen-high": "gemini-4-hydrogen-high",
  "hydrogen-xhigh": "gemini-4-hydrogen-xhigh",
  sonnet: "claude-sonnet-4-6",
  opus: "claude-opus-4-6-thinking",
};

const LABELS = {
  "gemini-3.8-flash-low": "Gemini 3.8 Flash - Low",
  "gemini-3.8-flash-medium": "Gemini 3.8 Flash - Medium",
  "gemini-3.8-flash-high": "Gemini 3.8 Flash - High",
  "gemini-4-hydrogen-low": "Gemini 4 Hydrogen - Low",
  "gemini-4-hydrogen-medium": "Gemini 4 Hydrogen - Medium",
  "gemini-4-hydrogen-high": "Gemini 4 Hydrogen - High",
  "gemini-4-hydrogen-xhigh": "Gemini 4 Hydrogen - XHigh",
  "claude-sonnet-4-6": "Claude Sonnet 4.6",
  "claude-opus-4-6-thinking": "Claude Opus 4.6",
};

const APP_TO_DIR = {
  backend: "be-nestjs-thanhxuan",
  web: "fe-nextjs-thanhxuan-laundry",
  internal: "fe-react-thanhxuan-internal",
  moving: "fe-nextjs-chuyennhatietkiem",
  admin: "fe-react-thanhxuan-admin",
};

const usage = () => {
  console.log(`Usage: node .agents/scripts/subagent-run.mjs (--role <role> | --model <slug>) [--mode <plan|default|accept-edits|auto>] [--app <backend|web|internal|moving|admin>] [--no-skills] [--no-verify] [--json-schema <json|path>] (--prompt "..." | --prompt-file <path>) [--cwd <dir>] [--timeout <sec>] [--raw-json]

Gemini Roles (chủ lực):
  flash-low       -> gemini-3.8-flash-low       (quét file, grep, docs-sync, tóm tắt log)
  flash-medium    -> gemini-3.8-flash-medium    (khảo sát đa file, cập nhật docs)
  flash-high      -> gemini-3.8-flash-high      (viết test/UI theo mẫu, /fix đơn giản)
  hydrogen-low    -> gemini-4-hydrogen-low      (code CRUD/DTO/hook theo spec rõ)
  hydrogen-medium -> gemini-4-hydrogen-medium   (triển khai module BE/FE theo plan)
  hydrogen-high   -> gemini-4-hydrogen-high     (phân tích yêu cầu phức tạp, /plan, /review sâu)
  hydrogen-xhigh  -> gemini-4-hydrogen-xhigh    (kiến trúc cực khó, concurrency/security audit)

Claude Roles (hạn mức ít - dùng tiết kiệm):
  sonnet          -> claude-sonnet-4-6          (backup worker code / fix)
  opus            -> claude-opus-4-6-thinking   (second-opinion review / kiến trúc trọng yếu)

Modes:
  plan            -> chỉ-đọc, phân tích / lập kế hoạch / review (mặc định; tự bỏ qua Stop hook typecheck)
  default         -> cho phép sửa file & chạy lệnh trong phạm vi prompt

Options:
  --app <name>          -> tự đặt --cwd vào thư mục app (backend|web|internal|moving|admin)
  --no-skills           -> truyền --disable-slash-commands để tắt mở rộng skill/slash command
  --no-verify           -> bỏ qua Stop hook verify-on-stop (tự động bật khi --mode plan)
  --json-schema <spec>  -> truyền --json-schema (chuỗi JSON hoặc file) để ép cấu trúc output`);
};

const readStdin = () =>
  new Promise((resolve) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (c) => (data += c));
    process.stdin.on("end", () => resolve(data));
  });

const parseArgs = (argv) => {
  const opts = {
    role: "",
    modelOverride: "",
    mode: "plan",
    prompt: "",
    promptFile: "",
    workdir: "",
    app: "",
    noSkills: false,
    noVerify: false,
    jsonSchema: "",
    timeoutSec: 300,
    rawJson: false,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      if (i + 1 >= argv.length) {
        console.error(`Missing value for ${arg}`);
        process.exit(2);
      }
      return argv[++i];
    };

    if (arg === "--role") opts.role = next();
    else if (arg === "--model") opts.modelOverride = next();
    else if (arg === "--mode") opts.mode = next();
    else if (arg === "--prompt") opts.prompt = next();
    else if (arg === "--prompt-file") opts.promptFile = next();
    else if (arg === "--cwd") opts.workdir = next();
    else if (arg === "--app") opts.app = next();
    else if (arg === "--no-skills") opts.noSkills = true;
    else if (arg === "--no-verify") opts.noVerify = true;
    else if (arg === "--json-schema") opts.jsonSchema = next();
    else if (arg === "--timeout") opts.timeoutSec = Number(next()) || 300;
    else if (arg === "--raw-json") opts.rawJson = true;
    else if (arg === "-h" || arg === "--help") opts.help = true;
    else {
      console.error(`Unknown arg: ${arg}`);
      usage();
      process.exit(2);
    }
  }
  return opts;
};

const main = async () => {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    usage();
    process.exit(0);
  }

  const model = opts.modelOverride || ROLE_TO_MODEL[opts.role];
  if (!model) {
    console.error("Error: specify valid --role or --model.");
    usage();
    process.exit(2);
  }

  let prompt = opts.prompt;
  if (opts.promptFile) {
    if (!fs.existsSync(opts.promptFile)) {
      console.error(`Error: prompt file not found: ${opts.promptFile}`);
      process.exit(2);
    }
    prompt = fs.readFileSync(opts.promptFile, "utf8");
  }
  if (!prompt && !process.stdin.isTTY) {
    prompt = await readStdin();
  }
  if (!prompt || !prompt.trim()) {
    console.error("Error: provide --prompt, --prompt-file, or stdin.");
    process.exit(2);
  }

  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(__dirname, "..", "..");
  if (opts.app && !APP_TO_DIR[opts.app]) {
    console.error(`Error: invalid --app '${opts.app}'. Valid: ${Object.keys(APP_TO_DIR).join(", ")}`);
    process.exit(2);
  }
  const workdir = opts.workdir
    ? path.resolve(opts.workdir)
    : opts.app
      ? path.join(repoRoot, APP_TO_DIR[opts.app])
      : repoRoot;

  const agyArgs = ["--model", model, "--output-format", "json"];
  if (opts.noSkills) {
    agyArgs.push("--disable-slash-commands");
  }
  if (opts.jsonSchema) {
    agyArgs.push("--json-schema", opts.jsonSchema);
  }
  if (opts.mode === "plan") {
    agyArgs.push("--mode", "plan");
  } else if (opts.mode === "accept-edits" || opts.mode === "auto") {
    agyArgs.push("--mode", opts.mode);
  } else if (opts.mode !== "default") {
    console.error("Error: --mode must be 'plan', 'default', 'accept-edits', or 'auto'.");
    process.exit(2);
  }
  agyArgs.push("-p", prompt);

  const subagentEnv = {
    ...process.env,
    AGY_SUBAGENT_MODE: opts.mode,
    ...(opts.noVerify || opts.mode === "plan" ? { AGY_SKIP_STOP_VERIFY: "1" } : {}),
  };

  // Không truyền --effort vì slug đã cố định tier và Claude models trong agy không hỗ trợ --effort
  const result = await new Promise((resolve) => {
    const child = spawn("agy", agyArgs, {
      cwd: workdir,
      env: subagentEnv,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;

    const timer = setTimeout(() => {
      timedOut = true;
      child.kill("SIGTERM");
    }, opts.timeoutSec * 1000);

    child.stdout.on("data", (d) => (stdout += d.toString("utf8")));
    child.stderr.on("data", (d) => (stderr += d.toString("utf8")));

    child.on("error", (err) => {
      clearTimeout(timer);
      resolve({ code: err.code === "ENOENT" ? 127 : 1, stdout, stderr, err, timedOut });
    });

    child.on("close", (code) => {
      clearTimeout(timer);
      resolve({ code: timedOut ? 124 : (code ?? 1), stdout, stderr, err: null, timedOut });
    });
  });

  if (result.err?.code === "ENOENT") {
    console.error(
      "[subagent-run] CLI 'agy' không có trong PATH. Hãy dùng native invoke_subagent(Model='flash'|'flash_lite'|'inherit'|'pro') để thay thế.",
    );
    process.exit(127);
  }

  if (result.code !== 0) {
    console.error(
      `[subagent-run] FAILED (exit=${result.code}, model=${model}, mode=${opts.mode}${result.timedOut ? ", timeout" : ""})`,
    );
    if (result.stderr.trim()) console.error(result.stderr.trim().slice(0, 1500));
    if (result.stdout.trim()) console.error(result.stdout.trim().slice(0, 1500));
    process.exit(result.code);
  }

  if (opts.rawJson) {
    process.stdout.write(result.stdout);
    process.exit(0);
  }

  const lines = result.stdout.trim().split(/\r?\n/).filter(Boolean);
  let parsed = null;
  for (let i = lines.length - 1; i >= 0; i--) {
    try {
      const obj = JSON.parse(lines[i]);
      if (obj && typeof obj === "object" && "response" in obj) {
        parsed = obj;
        break;
      }
    } catch {}
  }

  if (!parsed) {
    console.log(result.stdout.trim().slice(0, 4000));
    process.exit(0);
  }

  const u = parsed.usage || {};
  const label = LABELS[model] || model;
  console.log(
    `[subagent-run] (${label}) model=${model} mode=${opts.mode} status=${parsed.status} turns=${parsed.num_turns ?? "?"} duration=${(parsed.duration_seconds ?? 0).toFixed(1)}s tokens(in=${u.input_tokens ?? 0},out=${u.output_tokens ?? 0},think=${u.thinking_tokens ?? 0},cache=${u.cache_read_tokens ?? 0}) id=${parsed.conversation_id ?? ""}`,
  );
  console.log("--- RESPONSE ---");
  process.stdout.write(String(parsed.response || "").trimEnd() + "\n");
};

main();
