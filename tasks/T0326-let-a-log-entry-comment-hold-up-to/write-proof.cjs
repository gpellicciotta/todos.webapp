const fs = require('node:fs');
const path = require('node:path');
const base = __dirname;
const runs = [
  ['npx vitest run tests/unit/task-editor.test.js tests/unit/store-tasks.test.js tests/unit/backup.test.js --reporter=dot', 1, 'red-output.txt'],
  ['npx vitest run tests/unit/task-editor.test.js tests/unit/store-tasks.test.js tests/unit/backup.test.js tests/unit/quick-log.test.js --reporter=dot', 0, 'unit-output.txt'],
  ['npm test', 0, 'fast-output.txt'],
  ['npm run lint', 0, 'lint-output.txt'],
  ["$env:T0326_CAPTURE='C:/Dev-Projects/todos.webapp/.plan/tasks/T0326-let-a-log-entry-comment-hold-up-to'; npx playwright test tests/e2e/task-editor.spec.js tests/e2e/backup.spec.js --workers=1", 0, 'e2e-output.txt'],
  ["$env:T0326_CAPTURE='C:/Dev-Projects/todos.webapp/.plan/tasks/T0326-let-a-log-entry-comment-hold-up-to'; npx playwright test tests/e2e/task-editor.spec.js -g 'logs kcal past' --workers=1", 0, 'e2e-target-output.txt'],
  ['lint-markdown check CHANGELOG.md docs/requirements.md docs/specs/ui-design.md docs/specs/backup-format.md', 1, 'markdown-output.txt'],
];
let proof = '## Walkthrough & Validation\n\n';
for (const [command, code, file] of runs) {
  const lines = fs.readFileSync(path.join(base, file), 'utf8').trimEnd().split(/\r?\n/);
  proof += `Command: \`${command}\` (exit ${code})\n\n`;
  for (let i = 0; i < lines.length; i += 40) {
    const fence = String.fromCharCode(96).repeat(3);
    proof += `${fence}text\n${lines.slice(i, i + 40).join('\n')}\n${fence}\n\n`;
  }
}
proof += 'The Markdown lint findings predate this change; external link checks returned HTTP 429 and 404.\n\n';
proof += '[Before](before-log.png) and [after](after-log.png) show the Log form and entries.\n';
proof += '[Light 390](after-light-390.png), [dark 390](after-dark-390.png), [light 1440](after-light-1440.png), and [dark 1440](after-dark-1440.png) show the updated view.\n';
fs.writeFileSync(path.join(base, 'validation-proof.md'), proof);
