const fs = require('fs');
const path = require('path');
const file = path.join(process.cwd(), 'src', 'App.tsx');
const text = fs.readFileSync(file, 'utf8');
const lines = text.split(/\r?\n/);
const ranges = [ [1, 45], [620, 660], [660, 700], [880, 905] ];
for (const [start, end] of ranges) {
  console.log(`--- ${start}-${end} ---`);
  for (let i = start - 1; i < Math.min(end, lines.length); i++) {
    console.log(`${i+1}: ${lines[i]}`);
  }
}
console.log('contains onReset=', text.includes('onReset={resetInventory}'));
console.log('contains type reset=', text.includes("type: 'reset'"));
console.log('contains ResetDialog=', text.includes('function ResetDialog'));
console.log('contains Add Product button=', text.includes('<PlusIcon />') && text.includes('Add Product'));
console.log('contains Refresh button=', text.includes('Refresh'));
