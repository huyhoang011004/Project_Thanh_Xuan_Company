// Antigravity Stop hook: trước khi agent kết thúc, typecheck các app có file .ts/.tsx thay đổi.
// Nếu lỗi, buộc agent tiếp tục sửa. Đặt tại: <root>/.agents/hooks/verify-on-stop.js
const { spawnSync, spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');

const runTypecheck = (cmd, cwd, timeoutMs) =>
  new Promise((resolve) => {
    const child = spawn(cmd, { cwd, shell: true, encoding: 'utf8' });
    let out = '';
    const timer = setTimeout(() => {
      child.kill('SIGTERM');
      resolve({ status: 1, output: `Timeout sau ${timeoutMs / 1000}s` });
    }, timeoutMs);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (out += d));
    child.on('close', (code) => {
      clearTimeout(timer);
      resolve({ status: code ?? 1, output: out });
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      resolve({ status: 1, output: err.message });
    });
  });

const APPS = [
  'be-nestjs-thanhxuan',
  'fe-nextjs-thanhxuan-laundry',
  'fe-react-thanhxuan-internal',
  'fe-nextjs-chuyennhatietkiem',
  'fe-react-thanhxuan-admin',
];
const TYPECHECK_CMD = 'pnpm exec tsc --noEmit';
const MAX_EXECUTIONS = 2; // chống lặp vô hạn nếu lỗi baseline có sẵn
const TIMEOUT_MS = 120000;
const STOP_REASONS = new Set(['NO_TOOL_CALL', 'model_stop']);

const readStdin = () =>
  new Promise((resolve) => {
    let data = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (c) => (data += c));
    process.stdin.on('end', () => resolve(data));
  });

const respond = (obj) => {
  process.stdout.write(JSON.stringify(obj));
  process.exit(0);
};
const allowStop = () => {
  return respond({ decision: 'stop' });
};

(async () => {
  // Bỏ qua verify-on-stop cho phiên subagent chỉ-đọc (plan/review) hoặc khi bật --no-verify
  if (process.env.AGY_SKIP_STOP_VERIFY === '1' || process.env.AGY_SUBAGENT_MODE === 'plan') {
    return allowStop();
  }

  let input;
  try {
    input = JSON.parse(await readStdin());
  } catch {
    return allowStop();
  }

  if (
    !STOP_REASONS.has(input.terminationReason) ||
    input.fullyIdle === false ||
    input.permissionMode === "plan" ||
    input.mode === "plan"
  ) {
    return allowStop();
  }

  const sessionKey = String(input.conversationId || process.ppid || 'default').replace(/[^a-zA-Z0-9_-]/g, '_');
  const counterFile = path.join(os.tmpdir(), `agy-stop-counter-${sessionKey}.json`);
  let execCount = 1;
  try {
    if (fs.existsSync(counterFile)) {
      const data = JSON.parse(fs.readFileSync(counterFile, 'utf8'));
      if (Date.now() - (data.time || 0) < 5 * 60 * 1000) {
        execCount = (data.count || 0) + 1;
      }
    }
  } catch {}

  if (execCount >= MAX_EXECUTIONS || (input.executionNum ?? 1) >= MAX_EXECUTIONS) {
    try {
      fs.writeFileSync(counterFile, JSON.stringify({ count: execCount, time: Date.now() }), 'utf8');
    } catch {}
    return allowStop();
  }

  const root = (input.workspacePaths || [])[0] || input.cwd;
  if (!root) return allowStop();

  // Hỗ trợ cả workspace ở repo root lẫn khi subagent chạy với --app <name> (cwd ở app con)
  const rootBase = path.basename(root);
  const candidateApps = APPS.includes(rootBase)
    ? [{ app: rootBase, appDir: root }]
    : APPS.map((app) => ({ app, appDir: path.join(root, app) }));

  const appsToVerify = [];

  for (const { app, appDir } of candidateApps) {
    if (!fs.existsSync(appDir)) continue;
    if (!fs.existsSync(path.join(appDir, 'package.json'))) continue;
    if (!fs.existsSync(path.join(appDir, 'node_modules'))) continue;

    // Kiểm tra thay đổi trong từng app/sub-directory
    const git = spawnSync('git', ['status', '--porcelain', '.'], { cwd: appDir, encoding: 'utf8' });
    if (git.status !== 0 || !git.stdout) continue;

    const hasTsChanges = git.stdout
      .split('\n')
      .filter(Boolean)
      .some((line) => {
        const filePath = line.slice(3).split(' -> ').pop().replace(/"/g, '').trim();
        return /\.(ts|tsx)$/.test(filePath);
      });

    if (hasTsChanges) {
      appsToVerify.push({ app, appDir });
    }
  }

  if (appsToVerify.length === 0) {
    try {
      if (fs.existsSync(counterFile)) fs.unlinkSync(counterFile);
    } catch {}
    return allowStop();
  }

  const results = await Promise.all(
    appsToVerify.map(async ({ app, appDir }) => {
      const r = await runTypecheck(TYPECHECK_CMD, appDir, TIMEOUT_MS);
      if (r.status !== 0) {
        const out = r.output.split('\n').filter(Boolean).slice(0, 30).join('\n');
        return `[${app}] typecheck lỗi:\n${out}`;
      }
      return null;
    }),
  );
  const failures = results.filter(Boolean);

  if (failures.length === 0) {
    try {
      if (fs.existsSync(counterFile)) fs.unlinkSync(counterFile);
    } catch {}
    return allowStop();
  }

  try {
    fs.writeFileSync(counterFile, JSON.stringify({ count: execCount, time: Date.now() }), 'utf8');
  } catch {}

  respond({
    decision: 'continue',
    reason: `Typecheck chưa pass, hãy sửa trước khi kết thúc (nếu là lỗi baseline có sẵn thì báo cáo riêng, không sửa lan man):\n${failures.join('\n\n')}`,
  });
})();
