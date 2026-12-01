import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const source=read('assets/mini-demo.js');
const code=source.split('/* BEGIN FESTIVAL TRAIL */')[1].split('/* END FESTIVAL TRAIL */')[0];
const {solve,analyzePrefix,trailBoards,expertBoards}=runInNewContext(code+';({solve,analyzePrefix,trailBoards,expertBoards})');
test('practice path analysis agrees with independent extension enumeration',()=>{
 const near=(a,b)=>Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1;
 for(const board of [...trailBoards,...expertBoards]){
  function visit(path){const tail=path.at(-1),options=board.map((c,i)=>i).filter(i=>!path.includes(i)&&board[i]===board[tail]&&near(tail,i));let longest=path.length;for(const n of options)longest=Math.max(longest,visit([...path,n]));const result=analyzePrefix(board,path);assert.equal(result.longest,longest);assert.equal(result.choices,options.length);assert.equal(result.length,path.length);return longest;}
  for(let i=0;i<16;i++)visit([i]);
 }
 assert.equal(analyzePrefix(trailBoards[0],[]),null);assert.equal(analyzePrefix(trailBoards[0],[0,0]),null);assert.equal(analyzePrefix(trailBoards[0],[16]),null);assert.equal(analyzePrefix(trailBoards[0],[0,15]),null);
});
test('finder combines case-insensitive keyword, collection and target filters',()=>{
 const box={module:{exports:{}}};runInNewContext(read('assets/festival-library.js'),box);
 const matches=box.module.exports.matchesBoard,card={title:'Moonlit switchback',group:'expert',target:6,description:'Follow the bend'};
 assert.equal(matches(card,'','all','all'),true);assert.equal(matches(card,' MOONLIT  bend ','expert','medium'),true);assert.equal(matches(card,'moonlit','festival','medium'),false);assert.equal(matches(card,'moonlit','expert','long'),false);assert.equal(matches(card,'missing','all','all'),false);
});
test('all twelve practice cards have target metadata and release scripts',()=>{
 const html=read('play/index.html'),manifest=JSON.parse(read('site-release.json'));
 assert.equal((html.match(/class="practice-number" data-target=/g)||[]).length,12);
 assert.ok(html.includes('id="practice-finder"'));assert.ok(html.includes('festival-library.js?v=r121'));
 for(const path of ['/assets/festival-play-comfort.css','/assets/festival-library.js'])assert.ok(manifest.assets.includes(path));
 assert.doesNotMatch(read('assets/festival-library.js'),/localStorage|fetch\(|sendBeacon|XMLHttpRequest/);
});
