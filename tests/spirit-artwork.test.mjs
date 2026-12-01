import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const file=p=>new URL('../'+p,import.meta.url);
const read=p=>readFileSync(file(p),'utf8');
test('six companion portraits retain original Git blob identity and platform attribution',()=>{
 const manifest=JSON.parse(read('docs/spirit-art-provenance.json')),world=read('world/index.html');
 assert.equal(manifest.portraits.length,6);
 assert.equal(manifest.platform,'Android development artwork');
 for(const item of manifest.portraits){
  const bytes=readFileSync(file(item.website.slice(1)));
  const sha=createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
  assert.equal(sha,item.gitBlobSha,item.name);
  assert.ok(world.includes('src="'+item.website+'" width="1024" height="1024"'));
 }
 assert.match(world,/these portraits are not iOS screenshots/);
 assert.equal((world.match(/<summary>Compare bond levels<\/summary>/g)||[]).length,6);
});
test('release fingerprint matches homepage and play page and all portrait assets are covered',()=>{
 const release=JSON.parse(read('site-release.json')),manifest=JSON.parse(read('docs/spirit-art-provenance.json'));
 for(const path of ['index.html','play/index.html']){
  const html=read(path);
  assert.ok(html.includes('name="glowfall-site-release" content="'+release.release+'"'));
  assert.ok(html.includes('Website release: '+release.release));
  assert.equal((html.match(/data-cell="/g)||[]).length,16);
 }
 for(const item of manifest.portraits)assert.ok(release.assets.includes(item.website));
 const guide=read('guide/index.html');
 for(const name of ['Steady Night','Chain Festival','Firefly Rain','Restless Sky'])assert.ok(guide.includes(name));
 assert.match(guide,/not modes of the website's fixed-grid browser puzzle/);
});
