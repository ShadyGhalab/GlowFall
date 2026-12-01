import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
const routes = ['', 'guide/', 'world/', 'accessibility/', 'updates/', 'help/', 'press/'];
const read = route => readFileSync(resolve(root,route,'index.html'),'utf8');
test('new pages have unique IDs, canonical URLs, main landmarks and resolvable local references',()=>{
  for (const route of routes) {
    const html = read(route), ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
    assert.equal(new Set(ids).size, ids.length, route);
    assert.ok(html.includes('href="https://glowfall.app/'+route+'"'), route);
    assert.match(html, /<main\b/);
    for(const [,target] of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
      if(/^(?:https?:|mailto:|data:)/.test(target)) continue;
      const [pathname,fragment]=target.split('#',2);
      const clean=pathname.split('?')[0];
      let file=clean ? clean.startsWith('/')?resolve(root,clean.slice(1)):resolve(root,route,clean) : resolve(root,route,'index.html');
      if(existsSync(file)&&statSync(file).isDirectory())file=resolve(file,'index.html');
      assert.ok(existsSync(file),route+' '+target);
      if(fragment&&file.endsWith('.html'))assert.ok(readFileSync(file,'utf8').includes('id="'+fragment+'"'),route+' '+target);
    }
    for(const [,refs] of html.matchAll(/\baria-(?:labelledby|describedby|controls)="([^"]+)"/g))
      for(const id of refs.split(/\s+/)) assert.ok(ids.includes(id),route+' '+id);
  }
});
test('homepage and sitemap link to all new pages',()=>{
  const html=read(''), sitemap=readFileSync(resolve(root,'sitemap.xml'),'utf8');
  for(const route of routes.slice(1)){assert.ok(html.includes('href="/'+route+'"'));assert.ok(sitemap.includes('<loc>https://glowfall.app/'+route+'</loc>'));}
  const data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const schema=data['@graph'].find(node=>node['@type']==='MobileApplication');
  assert.equal(schema.name,'Glowfall: Match 3 Puzzle');
  assert.ok(schema.installUrl.endsWith('id6771706543'));
  assert.ok(!('aggregateRating' in schema));
});
test('development claims and screenshot provenance remain separate',()=>{
  assert.match(read('updates/'),/Not confirmed live on iOS/);
  assert.match(read('accessibility/'),/do not prove complete VoiceOver/);
  assert.match(read('world/'),/website illustrations, not native screenshots/);
  for(const route of ['guide/','world/','press/']) assert.match(read(route),/Android beta (?:artwork|assets)/);
  assert.match(read('press/'),/Native iOS icon/);
});
