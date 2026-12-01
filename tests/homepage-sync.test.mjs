import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const html = readFileSync(join(root, 'index.html'), 'utf8');
test('homepage links and references resolve locally', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(ids).size, ids.length, 'duplicate IDs');
  for(const [, target] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    if(target.startsWith('#')) { assert.ok(ids.includes(target.slice(1)),target); continue; }
    if(/^(?:https?:|mailto:|data:)/.test(target)) continue;
    const pathname=target.split(/[?#]/)[0].replace(/^\//,'');
    assert.ok(existsSync(join(root,pathname)),target);
  }
  for(const [, reference] of html.matchAll(/\baria-(?:labelledby|describedby|controls)="([^"]+)"/g))
    for(const id of reference.split(/\s+/)) assert.ok(ids.includes(id),id);
});
test('festival gameplay and preview provenance are accurate', () => {
  for(const name of ['Lantern Ghost','Umbrella Ghost','Fireworks','Comets','Starbursts','Fox-fire parade','Goldfish scooping','Still Night','Daily omikuji','Spirit companions','Sky Map']) assert.ok(html.includes(name),name);
  assert.match(html,/Android beta artwork; iOS screens may differ/);
  assert.match(html,/These eight captures show the Android beta edition/);
  assert.equal((html.match(/<div class="lantern-gallery"[^>]*>[\s\S]*?<\/div>\s*<\/section>/)?.[0].match(/<figure>/g)||[]).length,8);
  assert.doesNotMatch(html,/assets\/screenshots\/0[1-9]_/);
  assert.match(html,/app-id=6771706543/);
  assert.match(html,/href="\/beta\//);
  assert.doesNotMatch(html,/Glowfall is now Lantern Pop/);
});
test('native app icon matches the source git blob', () => {
  const icon=readFileSync(join(root,'assets/ios/app-icon.png'));
  const sha=createHash('sha1').update('blob '+icon.length+'\0').update(icon).digest('hex');
  assert.equal(sha,'587692d91a57efc733863fe74eaa7f78dc0f12ea');
});
test('existing interactive hooks are preserved', () => {
  for(const marker of ['id="website-menu-toggle"','id="website-primary-links"','data-game="chain"','data-reset','data-hint','data-demo-result','id="shot-viewer"','data-shot-prev','data-shot-next','data-shot-original']) assert.ok(html.includes(marker),marker);
  assert.equal((html.match(/data-cell="/g)||[]).length,16);
});
