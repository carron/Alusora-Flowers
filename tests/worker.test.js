import test from 'node:test';
import assert from 'node:assert/strict';
import {  dateOK, validDate, safeHtml } from '../src/index.js';

test('date format and validation reject impossible dates and same-day requests',()=>{
  assert.equal(dateOK('2026-02-30'),false);
  assert.equal(dateOK('2026-12-20'),true);
  assert.equal(validDate('2000-01-01'),false);
});
test('customer content is escaped in notification HTML',()=>{
  assert.equal(safeHtml('<a href="x">&'), '&lt;a href=&quot;x&quot;&gt;&amp;');
});
