const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'components');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Regex to match tailwind classes like text-[#55f085], bg-[#55F085]/20, hover:border-[#55f085]
  content = content.replace(/([a-z0-9:-]+)-\[#[5]5[Ff]085\](\/\d+)?/g, (match, prefix, opacity) => {
    return `${prefix}-lime${opacity || ''}`;
  });
  
  content = content.replace(/([a-z0-9:-]+)-\[#6[Dd]3[Dd][Ff][Ff]\](\/\d+)?/g, (match, prefix, opacity) => {
    return `${prefix}-lime-soft${opacity || ''}`;
  });
  
  content = content.replace(/([a-z0-9:-]+)-\[#3[Bb]159[Ee]\](\/\d+)?/g, (match, prefix, opacity) => {
    return `${prefix}-lime-deep${opacity || ''}`;
  });

  // some hardcoded rgba
  content = content.replace(/rgba\(85,240,133,([0-9.]+)\)/g, 'rgba(var(--color-lime), $1)');

  // fallback for any raw hex that wasn't caught in a tailwind class (e.g. style={{color: '#55F085'}})
  content = content.replace(/#55F085/gi, 'var(--color-lime)');
  content = content.replace(/#6D3DFF/gi, 'var(--color-lime-soft)');
  content = content.replace(/#3B159E/gi, 'var(--color-lime-deep)');

  fs.writeFileSync(filePath, content);
}

// Do the same for pages
const pagesDir = path.join(__dirname, 'src', 'pages');
const pageFiles = fs.readdirSync(pagesDir).filter(f => f.endsWith('.tsx'));

for (const file of pageFiles) {
  const filePath = path.join(pagesDir, file);
  let content = fs.readFileSync(filePath, 'utf8');

  content = content.replace(/([a-z0-9:-]+)-\[#[5]5[Ff]085\](\/\d+)?/g, (match, prefix, opacity) => {
    return `${prefix}-lime${opacity || ''}`;
  });
  
  content = content.replace(/([a-z0-9:-]+)-\[#6[Dd]3[Dd][Ff][Ff]\](\/\d+)?/g, (match, prefix, opacity) => {
    return `${prefix}-lime-soft${opacity || ''}`;
  });
  
  content = content.replace(/([a-z0-9:-]+)-\[#3[Bb]159[Ee]\](\/\d+)?/g, (match, prefix, opacity) => {
    return `${prefix}-lime-deep${opacity || ''}`;
  });

  // some hardcoded rgba
  content = content.replace(/rgba\(85,240,133,([0-9.]+)\)/g, 'rgba(var(--color-lime), $1)');
  
  content = content.replace(/#55F085/gi, 'var(--color-lime)');
  content = content.replace(/#6D3DFF/gi, 'var(--color-lime-soft)');
  content = content.replace(/#3B159E/gi, 'var(--color-lime-deep)');

  fs.writeFileSync(filePath, content);
}
console.log('Replaced colors!');
