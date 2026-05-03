const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src/Components');

const files = fs.readdirSync(dir).filter(f => f.endsWith('.js'));
let totalUpdated = 0;

for (const file of files) {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Add color: '#000' to specific styles
  const stylesToUpdate = ['input', 'label', 'dropdownText', 'dropdownItemText'];

  for (const style of stylesToUpdate) {
    const regex = new RegExp(`(${style}:\\s*\\{[^}]*?\\})`, 'g');
    content = content.replace(regex, (match) => {
      // If it already has color set, we might replace it or just let it be.
      // But let's just add it if 'color:' is completely missing.
      if (!match.includes('color:')) {
        return match.replace(/}$/, '  color: "#000",\n}');
      }
      return match;
    });
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    totalUpdated++;
  }
}

