// "Build" step: checks every source file compiles and that the app module loads.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const files = fs.readdirSync('src').filter((f) => f.endsWith('.js')).map((f) => path.join('src', f));
for (const f of files) {
  execFileSync(process.execPath, ['--check', f]);
  console.log(`syntax ok  ${f}`);
}
require(path.resolve('src/app.js'));
console.log(`build ok: ${files.length} files checked`);
