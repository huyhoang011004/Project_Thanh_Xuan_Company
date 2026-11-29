#!/usr/bin/env bash
set -euo pipefail

ROLE=""
MODEL_OVERRIDE=""
MODE="plan"
PROMPT=""
PROMPT_FILE=""
WORKDIR=""
TIMEOUT_SEC=300
RAW_JSON=0

usage() {
  cat <<'EOF'
Usage: subagent-run.sh (--role <role> | --model <slug>) [--mode <plan|default>] (--prompt "..." | --prompt-file <path>) [--cwd <dir>] [--timeout <sec>] [--raw-json]

Gemini Roles (chủ lực):
  flash-low       -> gemini-3.8-flash-low       (quét file, grep, docs-sync, tóm tắt log)
  flash-medium    -> gemini-3.8-flash-medium    (khảo sát đa file, cập nhật 5 trụ cột docs)
  flash-high      -> gemini-3.8-flash-high      (viết test/UI theo mẫu, /fix đơn giản)
  hydrogen-low    -> gemini-4-hydrogen-low      (code CRUD/DTO/hook theo spec rõ)
  hydrogen-medium -> gemini-4-hydrogen-medium   (triển khai module BE/FE theo plan)
  hydrogen-high   -> gemini-4-hydrogen-high     (phân tích yêu cầu phức tạp, /plan, /review sâu)
  hydrogen-xhigh  -> gemini-4-hydrogen-xhigh    (kiến trúc cực khó, concurrency/security audit)

Claude Roles (hạn mức ít - dùng tiết kiệm khi cần thiết):
  sonnet          -> claude-sonnet-4-6          (backup worker code / fix)
  opus            -> claude-opus-4-6-thinking   (second-opinion review / kiến trúc trọng yếu)

Modes:
  plan            -> chỉ-đọc, phân tích / lập kế hoạch / review (mặc định)
  default         -> cho phép sửa file & chạy lệnh verify trong phạm vi prompt giao
EOF
}

while [[ $# -gt 0 ]]; do
  case "$1" in
    --role)
      ROLE="${2:-}"
      shift 2
      ;;
    --model)
      MODEL_OVERRIDE="${2:-}"
      shift 2
      ;;
    --mode)
      MODE="${2:-}"
      shift 2
      ;;
    --prompt)
      PROMPT="${2:-}"
      shift 2
      ;;
    --prompt-file)
      PROMPT_FILE="${2:-}"
      shift 2
      ;;
    --cwd)
      WORKDIR="${2:-}"
      shift 2
      ;;
    --timeout)
      TIMEOUT_SEC="${2:-300}"
      shift 2
      ;;
    --raw-json)
      RAW_JSON=1
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    *)
      echo "Unknown arg: $1" >&2
      usage >&2
      exit 2
      ;;
  esac
done

if [[ -n "$MODEL_OVERRIDE" ]]; then
  MODEL="$MODEL_OVERRIDE"
else
  case "$ROLE" in
    flash-low) MODEL="gemini-3.8-flash-low" ;;
    flash-medium) MODEL="gemini-3.8-flash-medium" ;;
    flash-high) MODEL="gemini-3.8-flash-high" ;;
    hydrogen-low) MODEL="gemini-4-hydrogen-low" ;;
    hydrogen-medium) MODEL="gemini-4-hydrogen-medium" ;;
    hydrogen-high) MODEL="gemini-4-hydrogen-high" ;;
    hydrogen-xhigh) MODEL="gemini-4-hydrogen-xhigh" ;;
    sonnet) MODEL="claude-sonnet-4-6" ;;
    opus) MODEL="claude-opus-4-6-thinking" ;;
    *)
      echo "Error: specify valid --role or --model." >&2
      usage >&2
      exit 2
      ;;
  esac
fi

if [[ -n "$PROMPT_FILE" ]]; then
  if [[ ! -f "$PROMPT_FILE" ]]; then
    echo "Error: prompt file not found: $PROMPT_FILE" >&2
    exit 2
  fi
  PROMPT="$(cat "$PROMPT_FILE")"
fi

if [[ -z "$PROMPT" && ! -t 0 ]]; then
  PROMPT="$(cat)"
fi

if [[ -z "$PROMPT" ]]; then
  echo "Error: provide --prompt, --prompt-file, or stdin." >&2
  exit 2
fi

if [[ -z "$WORKDIR" ]]; then
  SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
  WORKDIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
fi

ARGS=(--model "$MODEL" --output-format json)
case "$MODE" in
  plan) ARGS+=(--mode plan) ;;
  default) ;;
  *)
    echo "Error: --mode must be 'plan' or 'default'." >&2
    exit 2
    ;;
esac

cd "$WORKDIR"

# Không truyền --effort vì slug đã cố định tier và Claude models trong agy không hỗ trợ --effort
OUT_FILE="$(mktemp)"
ERR_FILE="$(mktemp)"
trap 'rm -f "$OUT_FILE" "$ERR_FILE"' EXIT

set +e
timeout "${TIMEOUT_SEC}s" agy "${ARGS[@]}" -p "$PROMPT" >"$OUT_FILE" 2>"$ERR_FILE"
RC=$?
set -e

if [[ $RC -ne 0 ]]; then
  echo "[subagent-run] FAILED (exit=$RC, model=$MODEL, mode=$MODE)" >&2
  if [[ -s "$ERR_FILE" ]]; then
    head -c 1500 "$ERR_FILE" >&2
    echo "" >&2
  fi
  if [[ -s "$OUT_FILE" ]]; then
    head -c 1500 "$OUT_FILE" >&2
    echo "" >&2
  fi
  exit "$RC"
fi

if [[ $RAW_JSON -eq 1 ]]; then
  cat "$OUT_FILE"
  exit 0
fi

node -e '
const fs = require("fs");
const raw = fs.readFileSync(process.argv[1], "utf8").trim();
const lines = raw.split(/\r?\n/).filter(Boolean);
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
  console.log(raw.slice(0, 4000));
  process.exit(0);
}
const u = parsed.usage || {};
const LABELS = {
  "gemini-3.8-flash-low": "Gemini 3.8 Flash - Low",
  "gemini-3.8-flash-medium": "Gemini 3.8 Flash - Medium",
  "gemini-3.8-flash-high": "Gemini 3.8 Flash - High",
  "gemini-4-hydrogen-low": "Gemini 4 Hydrogen - Low",
  "gemini-4-hydrogen-medium": "Gemini 4 Hydrogen - Medium",
  "gemini-4-hydrogen-high": "Gemini 4 Hydrogen - High",
  "gemini-4-hydrogen-xhigh": "Gemini 4 Hydrogen - XHigh",
  "claude-sonnet-4-6": "Claude Sonnet 4.6",
  "claude-opus-4-6-thinking": "Claude Opus 4.6"
};
const label = LABELS[process.argv[2]] || process.argv[2];
console.log(
  `[subagent-run] (${label}) model=${process.argv[2]} mode=${process.argv[3]} status=${parsed.status} turns=${parsed.num_turns ?? "?"} duration=${(parsed.duration_seconds ?? 0).toFixed(1)}s tokens(in=${u.input_tokens ?? 0},out=${u.output_tokens ?? 0},think=${u.thinking_tokens ?? 0},cache=${u.cache_read_tokens ?? 0}) id=${parsed.conversation_id ?? ""}`
);
console.log("--- RESPONSE ---");
process.stdout.write(String(parsed.response || "").trimEnd() + "\n");
' "$OUT_FILE" "$MODEL" "$MODE"
