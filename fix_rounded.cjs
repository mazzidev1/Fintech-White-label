const fs = require('fs');
const path = require('path');
const dirs = [path.join(__dirname, 'src', 'pages'), path.join(__dirname, 'src', 'components'), path.join(__dirname, 'src', 'layouts')];

for (const dir of dirs) {
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));
  for (const file of files) {
    const fileStr = fs.readFileSync(path.join(dir, file), 'utf8');
    let content = fileStr;
    content = content.replace(/rounded-lg/g, 'rounded-3');
    content = content.replace(/rounded-md/g, 'rounded-2');
    content = content.replace(/rounded-sm/g, 'rounded-1');

    fs.writeFileSync(path.join(dir, file), content);
  }
}
console.log('Fixed rounded');
