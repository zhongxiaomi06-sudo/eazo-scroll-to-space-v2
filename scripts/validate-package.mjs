import { createHash } from 'node:crypto';
import { readFile, readdir, stat } from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),manifest=JSON.parse(await readFile(path.join(root,'HANDOFF-MANIFEST.json'),'utf8'));
const hash=(body)=>createHash('sha256').update(body).digest('hex');
for(const item of manifest.files){const body=await readFile(path.join(root,item.path));if(body.length!==item.bytes||hash(body)!==item.sha256)throw new Error('Integrity mismatch: '+item.path);}
const appDirs=(await readdir(path.join(root,'apps'),{withFileTypes:true})).filter((x)=>x.isDirectory()).map((x)=>x.name);
const skillDirs=(await readdir(path.join(root,'skills'),{withFileTypes:true})).filter((x)=>x.isDirectory()).map((x)=>x.name);
if(appDirs.length!==1||appDirs[0]!=="scroll-to-space")throw new Error('Unexpected app package');
if(skillDirs.length!==1||skillDirs[0]!=="narrate-space-scale")throw new Error('Unexpected skill package');
for(const file of ["README.md","PRODUCT.md","DESIGN.md","CONTENT.md","ARCHITECTURE.md","TESTING.md","RELEASE.md"])await stat(path.join(root,'apps',"scroll-to-space",file));
const content = path.join(root, 'apps', 'scroll-to-space', 'content');
const data = JSON.parse(await readFile(path.join(content, 'data-manifest.json'), 'utf8'));
if (data.appId !== 'scroll-to-space' || data.manifestVersion !== 1 || !data.files?.length) {
  throw new Error('Invalid content manifest');
}
const seen = new Set();
let total = 0;
for (const item of data.files) {
  const file = path.resolve(content, item.path);
  if (!file.startsWith(content + path.sep) || seen.has(file)) throw new Error('Invalid path: ' + item.path);
  seen.add(file);
  const body = await readFile(file);
  if (body.length !== item.bytes || hash(body) !== item.sha256) throw new Error('Asset mismatch: ' + item.path);
  total += body.length;
}
if (total !== data.totalBytes) throw new Error('Invalid totalBytes');
console.log('PASS scroll-to-space: '+manifest.files.length+' files, skill narrate-space-scale');
