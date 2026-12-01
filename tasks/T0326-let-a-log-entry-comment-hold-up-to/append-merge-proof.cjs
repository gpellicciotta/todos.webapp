const fs = require('node:fs');
const path = require('node:path');
const fence = String.fromCharCode(96).repeat(3);
const runs = [
  ['npm test', 1, 'merge-fast.txt'],
  ['npx playwright test tests/e2e/task-editor.spec.js tests/e2e/backup.spec.js --workers=1', 0, 'merge-e2e.txt'],
  ['npm run lint', 0, 'merge-lint.txt'],
];
let text = '\n### Merge verification\n\n';
for (const [command, code, file] of runs) {
  const lines = fs.readFileSync(path.join(__dirname, file), 'utf8').trimEnd().split(/\r?\n/);
  const omitted = Math.max(0, lines.length - 40);
  text += `Command: \`${command}\` (exit ${code})\n\n${fence}text\n`;
  if (omitted) text += `[... ${omitted} lines omitted ...]\n`;
  text += `${lines.slice(-40).join('\n')}\n${fence}\n\n`;
}
text += 'The failing token rule reports an unchanged line from main in src/css/views.css.\n';
fs.appendFileSync(path.join(__dirname, 'validation-proof.md'), text);
