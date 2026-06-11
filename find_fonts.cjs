const fs = require('fs');
const path = require('path');
const dirs = [path.join(__dirname, 'src', 'pages'), path.join(__dirname, 'src', 'components'), path.join(__dirname, 'src', 'layouts')];

const allMatches = new Set();
for (const dir of dirs) {
  if(!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));
  for (const file of files) {
    const fileStr = fs.readFileSync(path.join(dir, file), 'utf8');
    const matches = fileStr.match(/font-[a-zA-Z0-9_-]+/g);
    if (matches) {
      for (const m of matches) allMatches.add(m);
    }
  }
}
console.log(Array.from(allMatches));
