import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import worker from '../src/index.js';
const read = p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const manifest=JSON.parse(read('public/release.json'));
test('release manifest, published assets and HTML agree',()=>{
  const html=read('public/index.html');
  assert.ok(html.includes(`name="alusora-release" content="${manifest.release}"`));
  assert.ok(html.includes(`/style.css?v=${manifest.release}`));
  assert.ok(html.includes(`/app.js?v=${manifest.release}`));
  assert.equal(Object.keys(manifest.assets).length,16);
  for (const [path, hash] of Object.entries(manifest.assets)) {
    assert.ok(html.includes(`src="${path}"`));
    assert.equal(createHash('sha256').update(readFileSync(new URL('../public'+path,import.meta.url))).digest('hex'),hash);
  }
  const headers=read('public/_headers');
  for (const path of ['/','/index.html','/style.css','/app.js','/release.json']) assert.ok(headers.includes(`\n${path}\n  Cache-Control: no-cache, max-age=0, must-revalidate`));
  const config=read('wrangler.jsonc');
  assert.match(config,/"directory":\s*"\.\/public"/);
  assert.match(config,/"main":\s*"\.\/src\/index\.js"/);
});
test('public API version agrees with the static release without accessing D1',async()=>{
  const res=await worker.fetch(new Request('https://alusoraflowers.com/api/version'),{});
  assert.equal(res.status,200);
  assert.equal(res.headers.get('Cache-Control'),'no-store');
  assert.deepEqual(await res.json(),{release:manifest.release,packageCount:manifest.packageCount});
});
