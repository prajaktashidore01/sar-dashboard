import fs from 'node:fs';
import path from 'node:path';
import { clean } from './clean.js';
export const load = () =>
  clean(fs.readFileSync(path.join(process.cwd(), 'data/shipments.csv'), 'utf8').replace(/^\uFEFF/, ''));
