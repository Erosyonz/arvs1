const fs = require('fs');
const path = require('path');
const file = path.join(process.cwd(), 'src', 'App.tsx');
const text = fs.readFileSync(file, 'utf8');
const lines = text.split(/\r?\n/);
const ranges = [[430,520],[520,580],[840,905]];
for (const [start,end] of ranges) {
  console.log('---', start, end, '---');
  for (let i = start-1; i < Math.min(end, lines.length); i++) {
    console.log(${i+1}: );
  }
}
console.log('contains resetInventory helper', text.includes('async function resetInventory'));
console.log('contains openResetDialog', text.includes('const openResetDialog'));
console.log('contains ResetDialog', text.includes('function ResetDialog'));
console.log('contains onReset={openResetDialog}', text.includes('onReset={openResetDialog}'));
console.log('contains onReset={resetInventory}', text.includes('onReset={resetInventory}'));
console.log('contains Refresh button', text.includes('>\n                  Refresh\n                </button>'));
