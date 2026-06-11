const fs = require('fs');
const path = require('path');
const dirs = [path.join(__dirname, 'src', 'pages'), path.join(__dirname, 'src', 'components')];

for (const dir of dirs) {
  if (!fs.existsSync(dir)) continue;
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));
  for (const file of files) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    // emerald to lime
    content = content.replace(/emerald-950/g, 'bg-high'); // generic, or bg-elev / border-root
    content = content.replace(/emerald-800/g, 'bg-elev');
    content = content.replace(/emerald-500/g, 'lime');
    content = content.replace(/emerald-400/g, 'lime');
    content = content.replace(/emerald-300/g, 'lime');
    content = content.replace(/emerald-200/g, 'lime-soft');
    content = content.replace(/emerald-100/g, 'lime-soft');
    
    // rose and red
    content = content.replace(/rose-950/g, 'red-950'); // standard
    content = content.replace(/rose-500/g, 'red-500');
    content = content.replace(/rose-400/g, 'red-400');
    content = content.replace(/rose-300/g, 'red-300');
    
    // violet 
    content = content.replace(/violet-[0-9]+/g, 'bg-elev text-cream'); 

    // check some specifics
    content = content.replace(/bg-bg-high\/[0-9]+/g, 'bg-bg-high'); // remove opacity from backgrounds if it results in ugly colors, wait no, let's keep it safe.

    fs.writeFileSync(filePath, content);
  }
}
console.log('Fixed extra colors');
