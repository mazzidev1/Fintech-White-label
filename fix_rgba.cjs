const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'components');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace invalid rgba(var(--color-lime), 0.4) with var(--color-lime) or tailwind equivalent
  // e.g. shadow-[0_0_8px_rgba(var(--color-lime),_0.4)]
  content = content.replace(/rgba\(var\(--color-lime\),\s*([0-9.]+)\)/g, 'var(--color-lime)');
  
  fs.writeFileSync(filePath, content);
}
console.log('Fixed rgba');
