const fs = require('fs');
const path = './src/pages/Invest.tsx';
const lines = fs.readFileSync(path, 'utf8').split('\n');
lines.splice(2590, 2906 - 2590);
fs.writeFileSync(path, lines.join('\n'));
