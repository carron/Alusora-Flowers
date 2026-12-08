import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker, {PACKAGES} from '../src/index.js';
const html=fs.readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../public/style.css',import.meta.url),'utf8');
const ids=['little-pop','balloon-columns','garland-3ft','garland-4ft','garland-6-8ft','balloon-bloom','holiday-photo-corner','holiday-balloon-columns'];
const prices=[5900,11000,8000,10000,20000,22500,22500,11000];
const retired=['organic-garland','party-arch','statement-backdrop','corporate-pop','christmas-posada','holiday-corporate','winter-wonderland'];
test('HTML, quote options and Worker have the same eight active designs and starting prices',()=>{
  assert.deepEqual(Object.keys(PACKAGES),ids);
  assert.deepEqual(Object.values(PACKAGES).map(p=>p.price),prices);
  assert.deepEqual([...html.matchAll(/data-package="([^"]+)"/g)].map(m=>m[1]),ids);
  assert.deepEqual([...html.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]),ids);
  assert.match(html,/All designs <span>8<\/span>/);
  assert.match(html,/Special dates · Christmas <span>02<\/span>/);
  for (const id of ['balloon-columns','holiday-balloon-columns']) assert.equal(PACKAGES[id].priceUnit,"per pair");
  for (const id of retired) {assert.ok(!Object.hasOwn(PACKAGES,id));assert.ok(!html.includes(`data-package="${id}"`));assert.ok(!html.includes(`value="${id}"`));}
});
test('eight complete two-image carousels use local assets and have arrow controls',()=>{
  assert.equal([...html.matchAll(/class="product-carousel"/g)].length,8);
  assert.equal([...html.matchAll(/class="carousel-slide"/g)].length,16);
  assert.equal([...html.matchAll(/class="carousel-arrow carousel-next"/g)].length,8);
  for(const m of html.matchAll(/src="(\/assets\/[^"]+)"/g)) assert.ok(fs.statSync(new URL('../public'+m[1],import.meta.url)).size>0);
  assert.match(css,/\.product-carousel \.carousel-slide\{[^}]*object-fit:contain/);
  assert.match(css,/\.carousel-slide\[hidden\]\{display:none!important/);
});
test('retired public bouquet and inventory endpoints are unavailable',async()=>{
  for(const [path,method] of [['/api/request-bouquet','POST'],['/api/inventory','GET']]) {
    const res=await worker.fetch(new Request('https://alusoraflowers.com'+path,{method}),{DB:{}});assert.equal(res.status,404);
  }
});
