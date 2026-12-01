import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
const file=path=>new URL('../'+path,import.meta.url);
const read=path=>readFileSync(file(path),'utf8');
test('release fingerprint matches homepage and every expected local path',()=>{
 const release=JSON.parse(read('site-release.json')),home=read('index.html');
 assert.match(release.release,/^festival-\d{4}-\d{2}-\d{2}-r\d+$/);
 assert.ok(home.includes('name="glowfall-site-release" content="'+release.release+'"'));
 assert.ok(home.includes(release.homepageMarker));
 for(const path of [...release.routes,...release.assets]){
  assert.ok(path.startsWith('/'));
  assert.ok(existsSync(file(path.slice(1)+(path.endsWith('/')?'index.html':''))),path);
 }
 assert.ok(existsSync(file('.nojekyll')));
 assert.match(read('404.html'),/noindex, follow/);
 assert.doesNotMatch(read('sitemap.xml'),/404\.html|site-release\.json/);
});
test('native art is the exact original and labeled independently of gameplay',()=>{
 const bytes=readFileSync(file('assets/ios/shrine-comet-vane.png'));
 const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 assert.equal(sha,'af219b0285f6ef2dc3ec9806a2817a1d36168d3a');
 assert.match(read('index.html'),/artwork from the native iOS asset catalog/);
 assert.match(read('world/index.html'),/original iOS shrine asset, not a screenshot/);
});
test('first-chain illustration, play styles and quick answers link to real destinations',()=>{
 const home=read('index.html'),guide=read('guide/index.html'),world=read('world/index.html');
 for(const id of ['chain-preview','play-styles','shrine-art','questions'])assert.ok(home.includes('id="'+id+'"'));
 for(const id of ['first-chain','power','strategy'])assert.ok(guide.includes('id="'+id+'"'));
 for(const id of ['spirits','shrines','native-art'])assert.ok(world.includes('id="'+id+'"'));
 assert.match(home,/Illustrative board, not a native screenshot/);
 assert.match(home,/Android beta artwork; iOS screens may differ/);
 assert.equal((home.match(/data-cell="/g)||[]).length,16);
});
test('drawing is opt-in and does not add persistent browser state',()=>{
 const js=read('assets/mini-demo.js');
 const draw=js.split('/* Opt-in pointer drawing.')[1].split('/* Keep the result')[0];
 assert.match(draw,/pointercancel/);
 assert.match(draw,/lostpointercapture/);
 assert.match(draw,/restores the previous one/);
 assert.doesNotMatch(draw,/localStorage|fetch\(|sendBeacon|XMLHttpRequest/);
 assert.match(read('assets/festival-depth.css'),/\[data-draw-mode=true\]/);
});
