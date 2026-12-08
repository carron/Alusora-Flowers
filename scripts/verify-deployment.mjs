// Node.js 22+, no extra dependencies. Read-only HTTP checks against a deployed Worker.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const manifest = JSON.parse(readFileSync(new URL('../public/release.json', import.meta.url), 'utf8'));
const base = new URL(process.argv[2] || 'https://alusoraflowers.com/');
const bust = Date.now();
async function get(path, fresh = true) {
  const url = new URL(path, base);
  if (fresh) url.searchParams.set('_verify', String(bust));
  const response = await fetch(url, {headers: {'Cache-Control': 'no-cache', 'Accept': '*/*'}, signal: AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response;
}
const issues = [];
async function check(label, fn) {
  try { await fn(); console.log('OK:', label); }
  catch(e) { issues.push(label); console.error('ERROR:', label, '-', e.message); }
}
for (const fresh of [false,true]) await check(fresh?'HTML (cache-busting request)':'HTML (normal URL)', async()=>{
  const html = await (await get('/',fresh)).text();
  if (!html.includes(`name="alusora-release" content="${manifest.release}"`)) throw new Error('HTML antiguo o dominio equivocado.');
  for (const path of Object.keys(manifest.assets)) if (!html.includes(`src="${path}"`)) throw new Error(`Referencia ausente: ${path}`);
});
await check('Static manifest /release.json', async()=>{
  const remote = await (await get('/release.json')).json();
  if (remote.release!==manifest.release) throw new Error(`Versión recibida: ${remote.release}`);
});
await check('Worker /api/version', async()=>{
  const remote = await (await get('/api/version')).json();
  if (remote.release!==manifest.release || remote.packageCount!==manifest.packageCount) throw new Error('Backend antiguo o despliegue parcial.');
});
for (const [path,expected] of Object.entries(manifest.assets)) await check(path,async()=>{
  const bytes = Buffer.from(await (await get(path,false)).arrayBuffer());
  if(createHash('sha256').update(bytes).digest('hex')!==expected) throw new Error('Archivo diferente del paquete (o transformación de imagen en CDN).');
});
for(const path of ['/style.css','/app.js']) await check(path,async()=>{
  const remote = await (await get(`${path}?v=${manifest.release}`,false)).arrayBuffer();
  const local = readFileSync(new URL(`../public${path}`,import.meta.url));
  if(createHash('sha256').update(Buffer.from(remote)).digest('hex')!==createHash('sha256').update(local).digest('hex')) throw new Error('Archivo diferente del paquete.');
});
if(issues.length){ console.error(`\n${issues.length} comprobaciones fallidas. Confirma el commit desplegado, dominio y caché.`); process.exitCode=1; }
else console.log(`\nDespliegue verificado: ${manifest.release}.`);
