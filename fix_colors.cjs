const fs = require('fs');
const path = require('path');

const dirs = [path.join(__dirname, 'src', 'components'), path.join(__dirname, 'src', 'pages')];

for (const dir of dirs) {
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));
  for (const file of files) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');

    content = content.replace(/bg-\[#1d1d1f\]/g, 'bg-bg-high');
    content = content.replace(/bg-\[#111\]/g, 'bg-bg-elev');
    content = content.replace(/bg-\[#111215\](\/80)?/g, 'bg-bg-elev$1');

    fs.writeFileSync(filePath, content);
  }
}
console.log('Fixed extra colors');
