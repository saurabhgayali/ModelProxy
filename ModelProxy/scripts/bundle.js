const fs = require('fs');
const path = require('path');

// Simple bundler to convert ESM to CJS for Node.js compatibility
const srcFile = path.join(__dirname, '../dist/index.js');
const outFile = path.join(__dirname, '../dist/index.cjs');

if (fs.existsSync(srcFile)) {
  let content = fs.readFileSync(srcFile, 'utf-8');
  
  // Convert ESM imports to CJS
  content = content.replace(/import \* as (\w+) from ['"](.*)['"]/g, 
    'const $1 = require("$2");');
  content = content.replace(/import { ([^}]+) } from ['"](.*)['"]/g, 
    'const { $1 } = require("$2");');
  content = content.replace(/import (\w+) from ['"](.*)['"]/g, 
    'const $1 = require("$2");');
  
  // Convert ESM exports to CJS
  content = content.replace(/export { ([^}]+) };/g, 
    'module.exports = { $1 };');
  content = content.replace(/export (class|interface|type|const|function) (\w+)/g, 
    'module.exports.$2 = $1 $2');
  content = content.replace(/export default (\w+);/g, 
    'module.exports = $1;');
  
  fs.writeFileSync(outFile, content, 'utf-8');
  console.log('✓ Created CJS bundle at ' + outFile);
} else {
  console.error('Source file not found: ' + srcFile);
  process.exit(1);
}