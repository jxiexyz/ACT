import { config } from 'dotenv';
config();

// Add package scripts
import * as fs from 'fs';
const pkgStr = fs.readFileSync('package.json', 'utf8');
const pkg = JSON.parse(pkgStr);
pkg.scripts = {
  ...pkg.scripts,
  "start": "ts-node src/index.ts"
};
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
