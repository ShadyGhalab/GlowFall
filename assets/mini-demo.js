(() => {
"use strict";
const root=document.querySelector('[data-game="chain"]'); if(!root)return;
const cells=[...root.querySelectorAll('[data-cell]')], status=root.querySelector('.web-demo-status'), progress=root.querySelector('[data-progress]'), score=root.querySelector('[data-score]');
const boards=[["A","A","B","C","A","A","B","D","B","C","C","D","B","C","D","D"],["A","B","B","C","A","C","B","D","A","A","C","D","B","C","D","A"],["A","B","C","D","A","B","B","D","C","C","B","D","C","A","A","D"]], names=["Gold","Rose","Jade","Violet"], symbols=["☀","◆","✧","☾"];

/* A UTC-day remix of the existing solvable boards, not a new native level. */
const baseBoards=boards.map(b=>b.slice());let dailyDate=null,mode='classic',practiceIndex=null;
/* BEGIN FESTIVAL TRAIL */
const trailBoards=[["A","B","C","D","A","A","B","D","C","C","B","D","D","C","C","C"],["A","B","C","D","A","A","B","D","B","A","D","D","B","B","C","A"],["B","C","C","D","B","B","C","D","A","B","A","D","A","C","C","D"],["A","A","B","C","D","A","B","C","D","A","D","C","D","A","A","C"],["B","C","C","D","B","B","C","D","A","B","C","D","A","A","D","D"],["A","A","A","B","D","A","A","B","D","A","D","B","D","A","B","B"]];
const trailGoals=[3,4,4,5,5,6];
/* Separate expert puzzles; legacy festival trail and share links remain unchanged. */
const expertBoards=[["A","A","B","B","A","B","B","C","A","A","A","C","D","D","D","C"],["B","B","A","A","B","A","A","A","B","B","B","D","D","B","B","D"],["A","B","B","B","A","B","C","C","A","B","B","B","A","A","C","B"],["C","C","C","A","C","A","C","C","C","C","C","A","C","D","A","B"],["D","D","D","D","D","A","A","D","D","D","B","D","B","C","B","D"],["A","A","B","A","A","A","A","A","A","C","A","A","A","D","A","D"]];
const expertGoals=[6,7,8,8,9,10];
function solve(board,prefix,target){
 if(!Array.isArray(board)||board.length!==16||!Array.isArray(prefix)||!Number.isInteger(target)||target<3||target>16)return null;
 const near=(a,b)=>Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1;
 if(prefix.some((n,i)=>!Number.isInteger(n)||n<0||n>=16||prefix.indexOf(n)!==i||(i>0&&(!near(prefix[i-1],n)||board[prefix[i-1]]!==board[n]))))return null;
 function visit(path){
  if(path.length>=target)return path.slice();
  const tail=path[path.length-1];
  for(let n=0;n<16;n++){if(path.includes(n)||!near(tail,n)||board[tail]!==board[n])continue;const found=visit([...path,n]);if(found)return found;}
  return null;
 }
 if(prefix.length)return visit(prefix);
 for(let i=0;i<16;i++){const found=visit([i]);if(found)return found;}
 return null;
}
function possibleChoices(board,prefix,target){
 if(!Array.isArray(board)||board.length!==16||!Array.isArray(prefix)||!Number.isInteger(target)||target<3||target>16)return [];
 const near=(a,b)=>Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1;
 if(prefix.some((n,i)=>!Number.isInteger(n)||n<0||n>=16||prefix.indexOf(n)!==i||(i>0&&(!near(prefix[i-1],n)||board[prefix[i-1]]!==board[n]))))return [];
 const last=prefix[prefix.length-1];
 const candidates=board.map((_,i)=>i).filter(i=>!prefix.includes(i)&&(!prefix.length||(near(last,i)&&board[i]===board[last])));
 return candidates.filter(i=>prefix.length>=target||solve(board,[...prefix,i],target)!==null);
}
function maximumChain(board){
 if(!Array.isArray(board)||board.length!==16)return 0;
 const counts=new Map();
 for(const kind of board)counts.set(kind,(counts.get(kind)||0)+1);
 for(let n=Math.max(...counts.values());n>=3;n--)if(solve(board,[],n))return n;
 return board.some((kind,i)=>board.some((other,j)=>i!==j&&kind===other&&Math.abs(Math.floor(i/4)-Math.floor(j/4))+Math.abs(i%4-j%4)===1))?2:1;
}
/* Practice-only path length analysis. It never selects or reveals an entire route. */
function analyzePrefix(board,prefix){
 if(!Array.isArray(board)||board.length!==16||!board.every(x=>['A','B','C','D'].includes(x))||!Array.isArray(prefix)||!prefix.length)return null;
 const near=(a,b)=>Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1;
 if(prefix.some((n,i)=>!Number.isInteger(n)||n<0||n>=16||prefix.indexOf(n)!==i||(i>0&&(!near(prefix[i-1],n)||board[prefix[i-1]]!==board[n]))))return null;
 const tail=prefix[prefix.length-1],color=board[tail],choices=board.reduce((sum,k,i)=>sum+Number(k===color&&!prefix.includes(i)&&near(tail,i)),0);
 let longest=prefix.length;
 const limit=board.filter(k=>k===color).length;
 for(let n=limit;n>=Math.max(3,prefix.length+1);n--)if(solve(board,prefix,n)){longest=n;break;}
 if(longest===1&&choices>0)longest=2;
 return {length:prefix.length,longest,choices};
}
function practiceNumber(value){return typeof value==='string'&&/^[1-6]$/.test(value)?Number(value)-1:null;}
function pathLabel(board,path){const names={A:'Gold',B:'Rose',C:'Jade',D:'Violet'};return path.map(i=>`${names[board[i]]||'Lantern'} R${Math.floor(i/4)+1} C${i%4+1}`).join(' → ');}
/* END FESTIVAL TRAIL */
const dailyButton=document.createElement('button');dailyButton.type='button';dailyButton.textContent='Start daily remix (resets puzzles)';
dailyButton.setAttribute('aria-pressed','false');root.querySelector('[data-reset]').before(dailyButton);
const trailButton=document.createElement('button');trailButton.type='button';trailButton.textContent='Start festival trail (6 puzzles)';trailButton.setAttribute('aria-pressed','false');root.querySelector('[data-reset]').before(trailButton);
const expertButton=document.createElement('button');expertButton.type='button';expertButton.textContent='Start expert trail (6 puzzles)';expertButton.setAttribute('aria-pressed','false');
function remixBoards(day){
 const order=((day%baseBoards.length)+baseBoards.length)%baseBoards.length;
 const variant=((day%8)+8)%8;
 return baseBoards.map((_,index)=>{
   const source=baseBoards[(index+order)%baseBoards.length],target=Array(16);
   source.forEach((value,i)=>{let r=Math.floor(i/4),c=i%4;if(variant>=4)c=3-c;for(let t=0;t<variant%4;t++){[r,c]=[c,3-r];}target[r*4+c]=value;});
   return target;
 });
}
function setMode(next,date=null,index=null){
 const practice=next==='practice'||next==='expert-practice';
 const practiceBoards=next==='expert-practice'?expertBoards:trailBoards;
 if(practice&&(!Number.isInteger(index)||index<0||index>=practiceBoards.length))return;
 mode=next;dailyDate=next==='remix'?date:null;practiceIndex=practice?index:null;
 const source=practice?[practiceBoards[practiceIndex]]:next==='expert'?expertBoards:next==='trail'?trailBoards:next==='remix'?remixBoards(Math.floor(Date.parse(date+'T00:00:00Z')/86400000)):baseBoards;
 boards.splice(0,boards.length,...source.map(b=>b.slice()));
 dailyButton.setAttribute('aria-pressed',String(mode==='remix'));
 dailyButton.textContent=dailyDate?'Exit '+dailyDate+' remix (resets puzzles)':'Start daily remix (resets puzzles)';
 trailButton.setAttribute('aria-pressed',String(mode==='trail'));
 trailButton.textContent=mode==='trail'?'Exit festival trail (resets puzzles)':'Start festival trail (6 puzzles)';
 expertButton.setAttribute('aria-pressed',String(mode==='expert'));
 expertButton.textContent=mode==='expert'?'Exit expert trail (resets puzzles)':'Start expert trail (6 puzzles)';
}
function setDaily(date){setMode(date?'remix':'classic',date);}
function isPracticeMode(){return mode==='practice'||mode==='expert-practice';}
function isExpertMode(){return mode==='expert'||mode==='expert-practice';}
function requiredLength(){const goals=isExpertMode()?expertGoals:trailGoals;return isPracticeMode()?goals[practiceIndex]:(mode==='trail'||mode==='expert')?goals[Math.min(round,goals.length-1)]:3;}
function practiceHref(index,expert){return '/play/?'+(expert?'demo-expert':'demo-practice')+'='+(index+1)+'#mini-demo';}
function validDate(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const parsed=new Date(value+'T00:00:00Z');
 return Number.isFinite(parsed.getTime())&&parsed.toISOString().slice(0,10)===value;
}
try{const params=new URL(window.location.href).searchParams;const requested=params.get('demo-date');if(validDate(requested))setDaily(requested);else if(practiceNumber(params.get('demo-practice'))!==null)setMode('practice',null,practiceNumber(params.get('demo-practice')));else if(practiceNumber(params.get('demo-expert'))!==null)setMode('expert-practice',null,practiceNumber(params.get('demo-expert')));else if(params.get('demo-mode')==='expert')setMode('expert');else if(params.get('demo-mode')==='trail')setMode('trail');}catch{}
dailyButton.addEventListener('click',()=>{
 setDaily(dailyDate?null:new Date().toISOString().slice(0,10));
 root.querySelector('[data-reset]').click();
 if(dailyDate)status.textContent='Daily remix '+dailyDate+' (UTC). Existing puzzles in a different arrangement. '+status.textContent;
});
trailButton.addEventListener('click',()=>{setMode(mode==='trail'?'classic':'trail');root.querySelector('[data-reset]').click();status.textContent=mode==='trail'?'Festival trail: six puzzles with rising chain targets. '+status.textContent:status.textContent;});
expertButton.addEventListener('click',()=>{setMode(mode==='expert'?'classic':'expert');root.querySelector('[data-reset]').click();if(mode==='expert')status.textContent='Expert trail: six longer-chain puzzles. '+status.textContent;});
function adjacent(a,b){return Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)===1}
let round=0, selected=[], done=false, hints=[], totalLit=0, longest=0, hintUses=0,hintsAtBoardStart=0,roundResults=[];
let dragEnabled=false, activeDrag=null, showChoices=false;
/* BEGIN PURE DRAG PATH */
function dragStep(board,path,index) {
 if(!Array.isArray(board)||board.length!==16||!Array.isArray(path)||!Number.isInteger(index)||index<0||index>=16)return path;
 if(!path.length)return [index];
 const last=path[path.length-1];
 if(index===last)return path;
 if(path.length>1&&index===path[path.length-2])return path.slice(0,-1);
 const near=Math.abs(Math.floor(last/4)-Math.floor(index/4))+Math.abs(last%4-index%4)===1;
 if(!near||path.includes(index)||board[last]!==board[index])return path;
 return [...path,index];
}
/* END PURE DRAG PATH */
const hintButton=root.querySelector('[data-hint]'),result=root.querySelector('[data-demo-result]');const recap=document.createElement('p'),roundRecap=document.createElement('ol');roundRecap.className='demo-round-recap';roundRecap.setAttribute('aria-label','Puzzle results');result.querySelector('h4').after(recap,roundRecap);
/* Explicit practice helpers; no automatic moves or stored preferences. */
const practiceTools=document.createElement('div'),choicesButton=document.createElement('button'),clearButton=document.createElement('button'),choicesStatus=document.createElement('p');
practiceTools.className='demo-practice-tools';choicesButton.type='button';choicesButton.textContent='Show playable choices';choicesButton.setAttribute('aria-pressed','false');
clearButton.type='button';clearButton.textContent='Clear chain';clearButton.disabled=true;
choicesStatus.className='demo-choices-status';choicesStatus.id='demo-choices-status';choicesStatus.textContent='Optional guidance highlights choices that can reach the current chain target.';
choicesButton.setAttribute('aria-describedby',choicesStatus.id);const focusHintButton=document.createElement('button');focusHintButton.type='button';focusHintButton.className='demo-focus-hint';focusHintButton.textContent='Focus hinted lantern';focusHintButton.disabled=true;
focusHintButton.addEventListener('click',()=>{if(!done&&!activeDrag&&hints.length)cells[hints[0]].focus();});
practiceTools.append(choicesButton,clearButton,focusHintButton,choicesStatus);
root.querySelector('.web-demo-board').before(practiceTools);
const modePanel=document.createElement('div'),modeLabel=document.createElement('p'),modeButtons=document.createElement('div');
modePanel.className='demo-mode-panel';modeLabel.className='demo-mode-label';modeButtons.className='demo-mode-buttons';
modePanel.setAttribute('role','group');modePanel.setAttribute('aria-label','Puzzle modes');modePanel.append(modeLabel,modeButtons);
const actions=root.querySelector('.web-demo-actions');practiceTools.before(modePanel);modeButtons.append(dailyButton,trailButton,expertButton);
const classicButton=document.createElement('button'),practiceLink=document.createElement('a');classicButton.type='button';classicButton.textContent='Start classic puzzles (resets puzzles)';classicButton.addEventListener('click',()=>{setMode('classic');root.querySelector('[data-reset]').click();});practiceLink.setAttribute('href','/play/#practice-library');practiceLink.textContent='Choose an individual practice board';practiceLink.className='demo-practice-link';modeButtons.append(classicButton,practiceLink);
const expertPracticeLink=document.createElement('a');expertPracticeLink.setAttribute('href','/play/#expert-library');expertPracticeLink.textContent='Choose an expert practice board';expertPracticeLink.className='demo-practice-link';modeButtons.append(expertPracticeLink);
/* UTC remix archive. Date selection alone never resets the run. */
const dateDetails=document.createElement('details'),dateSummary=document.createElement('summary'),dateLabel=document.createElement('label'),dateInput=document.createElement('input'),dateStart=document.createElement('button'),dateFeedback=document.createElement('p');
dateDetails.className='demo-remix-archive';dateSummary.textContent='Replay a daily remix by UTC date';dateLabel.textContent='UTC date';dateInput.type='date';dateInput.min='2000-01-01';dateInput.max='2100-12-31';dateInput.value=dailyDate||new Date().toISOString().slice(0,10);dateInput.setAttribute('aria-label','Daily remix UTC date');dateLabel.append(dateInput);dateStart.type='button';dateStart.textContent='Start selected UTC remix (resets puzzles)';dateFeedback.setAttribute('role','status');dateFeedback.textContent='Classic boards are rearranged by date; some dates repeat layouts.';dateDetails.append(dateSummary,dateLabel,dateStart,dateFeedback);modePanel.append(dateDetails);
/* A board selector uses the same verified data as the two practice libraries. */
const quickPractice=document.createElement('details'),quickTitle=document.createElement('summary'),quickLabel=document.createElement('label'),quickSelect=document.createElement('select'),quickStart=document.createElement('button');
quickPractice.className='demo-quick-practice';quickTitle.textContent='Choose a practice board in place';quickLabel.textContent='Practice board';quickSelect.setAttribute('aria-label','Choose practice board');
for(const [group,goals] of [['trail',trailGoals],['expert',expertGoals]])for(let i=0;i<goals.length;i++){const option=document.createElement('option');option.value=group+':'+(i+1);option.textContent=(group==='expert'?'Expert':'Festival')+' '+(i+1)+' · '+goals[i]+' links';quickSelect.append(option);}
quickSelect.value=isPracticeMode()?(isExpertMode()?'expert':'trail')+':'+(practiceIndex+1):'trail:1';quickLabel.append(quickSelect);
quickStart.type='button';quickStart.textContent='Start selected practice (resets puzzles)';quickPractice.append(quickTitle,quickLabel,quickStart);modePanel.append(quickPractice);
quickStart.addEventListener('click',()=>{const match=/^(trail|expert):([1-6])$/.exec(quickSelect.value);if(!match)return;setMode(match[1]==='expert'?'expert-practice':'practice',null,Number(match[2])-1);root.querySelector('[data-reset]').click();});
let lastPracticeSelection='';
/* Optional compact and high-contrast layouts; preferences are page-local. */
const viewControls=document.createElement('div'),compactButton=document.createElement('button'),contrastButton=document.createElement('button'),coordsButton=document.createElement('button'),boardFocus=document.createElement('button');
viewControls.className='demo-view-controls';viewControls.setAttribute('role','group');viewControls.setAttribute('aria-label','Browser puzzle display and navigation');
for(const [button,label] of [[compactButton,'Compact play layout'],[contrastButton,'High contrast board'],[coordsButton,'Show tile coordinates']]){button.type='button';button.textContent=label;button.setAttribute('aria-pressed','false');}
boardFocus.type='button';boardFocus.textContent='Focus puzzle board';viewControls.append(compactButton,contrastButton,coordsButton,boardFocus);
modePanel.before(viewControls);
const toggleView=(button,key)=>{const enabled=root.dataset[key]!=='true';root.dataset[key]=String(enabled);button.setAttribute('aria-pressed',String(enabled));return enabled;};
compactButton.addEventListener('click',()=>{const compact=toggleView(compactButton,'compactPlay');modePanel.hidden=compact;for(const cls of ['.demo-play-guide','.demo-personal-records']){const panel=root.querySelector(cls);if(panel)panel.hidden=compact;}});
contrastButton.addEventListener('click',()=>toggleView(contrastButton,'contrastBoard'));
coordsButton.addEventListener('click',()=>toggleView(coordsButton,'showCoordinates'));
boardFocus.addEventListener('click',()=>{if(done)resultHeading.focus();else cells[selected.length?selected[selected.length-1]:0].focus();});
for(const [i,cell] of cells.entries()){const coordinate=document.createElement('small');coordinate.className='demo-coordinate-label';coordinate.setAttribute('aria-hidden','true');coordinate.textContent='R'+(Math.floor(i/4)+1)+' C'+(i%4+1);cell.append(coordinate);}
const runStats=document.createElement('p');runStats.className='demo-live-run-stats';modePanel.before(runStats);
const analysisPanel=document.createElement('details'),analysisTitle=document.createElement('summary'),analysisText=document.createElement('p');
analysisPanel.className='demo-prefix-analysis';analysisTitle.textContent='Analyze selected path (practice only)';analysisPanel.append(analysisTitle,analysisText);analysisPanel.hidden=true;practiceTools.before(analysisPanel);
function refreshAnalysis(){analysisPanel.hidden=!isPracticeMode()||done;if(analysisPanel.hidden)return;if(!analysisPanel.open)return;const a=analyzePrefix(boards[round],selected);analysisText.textContent=a?'Selected '+a.length+' · longest possible from this path '+a.longest+' · '+a.choices+' immediate matching '+(a.choices===1?'choice':'choices')+'. '+(a.longest>=requiredLength()?'The target is reachable from here.':'Try undoing or clearing your chain; this path cannot reach the target.'):'Select a starting lantern to analyze your path. No tiles are selected automatically.';}
analysisPanel.addEventListener('toggle',refreshAnalysis);
dateStart.addEventListener('click',()=>{const date=dateInput.value;if(!validDate(date)||date<'2000-01-01'||date>'2100-12-31'){dateFeedback.textContent='Choose a valid UTC date from 2000 to 2100.';return;}setDaily(date);root.querySelector('[data-reset]').click();dateFeedback.textContent='Started UTC remix '+date+'.';status.textContent='Daily remix '+date+' (UTC). '+status.textContent;});
choicesButton.addEventListener('click',()=>{if(activeDrag)return;showChoices=!showChoices;choicesButton.setAttribute('aria-pressed',String(showChoices));choicesButton.textContent=showChoices?'Hide playable choices':'Show playable choices';render(showChoices?'Playable choice guidance on.':'Playable choice guidance off.');});
function clearSelection(){if(done||activeDrag||!selected.length)return;selected=[];hints=[];render('Chain cleared. Choose a new starting lantern.');}
clearButton.addEventListener('click',()=>{clearSelection();if(!done)cells[0].focus();});
/* Optional text representation of the same board. No automatic selection. */
const boardInspector=document.createElement('details'),boardInspectorTitle=document.createElement('summary'),boardInspectorGoal=document.createElement('p'),boardInspectorRows=document.createElement('ol'),boardInspectorSelection=document.createElement('p');
boardInspector.className='demo-board-inspector';boardInspectorTitle.textContent='Read the board';boardInspectorRows.setAttribute('aria-label','Lantern colors by row');boardInspector.append(boardInspectorTitle,boardInspectorGoal,boardInspectorRows,boardInspectorSelection);root.querySelector('.web-demo-board').before(boardInspector);
for(let r=0;r<4;r++)boardInspectorRows.append(document.createElement('li'));
function inspectBoard(board,goal){boardInspectorGoal.textContent=done?'Run finished. Last board, target '+goal+'.':'Current target: '+goal+' matching lanterns.';for(let r=0;r<4;r++)boardInspectorRows.children[r].textContent='Row '+(r+1)+': '+board.slice(r*4,r*4+4).map((kind,c)=>names[kind.charCodeAt(0)-65]+' C'+(c+1)).join(', ');boardInspectorSelection.textContent=selected.length?'Selected path: '+pathLabel(board,selected):'Selected path: none.';}
function pathDiagram(board,path,label){const block=document.createElement('div'),heading=document.createElement('strong'),grid=document.createElement('div');block.className='demo-path-diagram';block.setAttribute('aria-hidden','true');heading.textContent=label;grid.className='demo-review-grid';board.forEach((kind,i)=>{const tile=document.createElement('span'),order=path.indexOf(i);tile.dataset.kind=kind;tile.dataset.pathStep=order<0?'':String(order+1);tile.textContent=symbols[kind.charCodeAt(0)-65];if(order>=0){const number=document.createElement('small');number.textContent=String(order+1);tile.append(number);}grid.append(tile);});block.append(heading,grid);return block;}

function render(message){
  const b=boards[Math.min(round,boards.length-1)],goal=requiredLength(),available=showChoices&&!done?possibleChoices(b,selected,goal):[];
  cells.forEach((cell,i)=>{const k=b[i],n=k.charCodeAt(0)-65;cell.dataset.kind=k;cell.querySelector('span').textContent=symbols[n];cell.setAttribute('aria-label',names[n]+', row '+(Math.floor(i/4)+1)+', column '+(i%4+1)+(selected.includes(i)?', link '+(selected.indexOf(i)+1)+' of '+selected.length:''));cell.setAttribute('aria-pressed',String(selected.includes(i)));cell.dataset.possible=String(available.includes(i));if(available.includes(i))cell.setAttribute('aria-label',cell.getAttribute('aria-label')+', playable choice');cell.disabled=done;cell.dataset.hint=String(hints.includes(i));const order=selected.indexOf(i);cell.dataset.order=order>=0?String(order+1):'';});
  const practiceSelection=isPracticeMode()?mode+':'+practiceIndex:'';if(practiceSelection&&lastPracticeSelection!==practiceSelection)quickSelect.value=(isExpertMode()?'expert':'trail')+':'+(practiceIndex+1);lastPracticeSelection=practiceSelection;
  runStats.textContent='Run: '+totalLit+' lanterns lit · '+hintUses+' '+(hintUses===1?'hint':'hints')+' used'+(!done?' · '+(hintUses-hintsAtBoardStart)+' on this board':'')+'.';
  refreshAnalysis();
  root.querySelector('[data-chain-meter]').textContent=(selected.length>=goal?selected.length+' linked · ready':selected.length+' / '+goal+' linked');root.dataset.chain=String(Math.min(3,Math.floor(3*selected.length/goal)));
  hintButton.disabled=done;result.hidden=!done;choicesButton.disabled=done;clearButton.disabled=done||!selected.length;focusHintButton.disabled=done||!hints.length;nextPracticeButton.hidden=!done||!isPracticeMode()||practiceIndex>=5;nextPracticeButton.textContent='Practice next '+(isExpertMode()?'expert ':'')+'board';choicesStatus.textContent=done?'Run complete.':!showChoices?'Optional guidance highlights choices that can reach the current chain target.':available.length?available.length+' playable '+(available.length===1?'choice':'choices')+' highlighted.':selected.length>=goal?'Your chain meets the target. Light it when ready.':'No target-reaching choice from this path. Undo or clear the chain to try again.';classicButton.disabled=mode==='classic';modeLabel.textContent=(isPracticeMode()?(isExpertMode()?'Expert practice board ':'Practice board ')+(practiceIndex+1)+' · no run records':mode==='expert'?'Expert trail':mode==='trail'?'Festival trail':mode==='remix'?'Daily remix · '+dailyDate:'Classic puzzles')+' · '+boards.length+(boards.length===1?' board':' boards');if(done){const best=roundResults.reduce((sum,value)=>sum+value.possible,0);recap.textContent='You lit '+totalLit+' of '+best+' possible lanterns across '+boards.length+' puzzles. Longest chain: '+longest+'. Hints used: '+hintUses+'. '+(totalLit===best?'You found the longest chain on every board!':'Replay and try a different path.');roundRecap.replaceChildren();roundResults.forEach((value,i)=>{const li=document.createElement('li');li.textContent='Puzzle '+(i+1)+': '+value.length+' / '+value.possible+' possible · target '+value.target+' · '+value.hints+' '+(value.hints===1?'hint':'hints');const review=document.createElement('details'),summary=document.createElement('summary'),chosen=document.createElement('p'),optimal=document.createElement('p');review.className='demo-path-review';summary.textContent='Review paths';chosen.textContent='Your path: '+pathLabel(value.board,value.path);optimal.textContent='One longest path: '+pathLabel(value.board,value.bestPath);const diagrams=document.createElement('div');diagrams.className='demo-path-diagrams';diagrams.append(pathDiagram(value.board,value.path,'Your route'),pathDiagram(value.board,value.bestPath,'Longest route'));review.append(summary,chosen,optimal,diagrams);li.append(review);if(mode==='trail'||mode==='expert'||isPracticeMode()){const replay=document.createElement('a');replay.className='demo-practice-link';replay.setAttribute('href',practiceHref(isPracticeMode()?practiceIndex:i,isExpertMode()));replay.textContent='Practice this board';li.append(replay);}roundRecap.append(li);});}
  progress.textContent=done?'All puzzles complete':isPracticeMode()?(isExpertMode()?'Expert practice board ':'Practice board ')+(practiceIndex+1)+' of 6':(mode==='expert'?'Expert trail · ':mode==='trail'?'Festival trail · ':'')+'Puzzle '+(round+1)+' / '+boards.length;
  score.textContent=round+' / '+boards.length+' solved'; status.textContent=message;
  root.querySelector('[data-light]').disabled=done||selected.length<goal;root.querySelector('[data-undo]').disabled=done||selected.length===0;
  inspectBoard(b,goal);
  updatePathOverlay();
}
function advance(){finishDrag(false);const board=boards[round].slice(),possible=maximumChain(board);roundResults.push({length:selected.length,target:requiredLength(),possible,board,path:selected.slice(),bestPath:solve(board,[],possible)||[],hints:hintUses-hintsAtBoardStart});hintsAtBoardStart=hintUses;totalLit+=selected.length;longest=Math.max(longest,selected.length);round++;selected=[];hints=[];done=round===boards.length;if(done&&!isPracticeMode())personalRecords.record(mode,totalLit,hintUses);render(done?'Wonderful! You solved every puzzle. Restart to play again.':'Great! Next puzzle is ready.'); if(done)resultHeading.focus();else cells[0].focus();}
root.querySelector('[data-reset]').addEventListener('click',()=>{finishDrag(false);round=0;selected=[];hints=[];done=false;roundResults=[];totalLit=longest=hintUses=hintsAtBoardStart=0;render('Select a lantern to begin your chain. Target: '+requiredLength()+' matching lanterns.');cells[0].focus();});
cells.forEach((cell,i)=>cell.addEventListener('click',event=>{if(done||activeDrag||(dragEnabled&&event.detail>0))return;hints=[];if(!selected.length){selected=[i];render('Choose a matching neighboring lantern.');return}const last=selected[selected.length-1];if(i===last||(selected.length>1&&i===selected[selected.length-2])){selected.pop();render('Removed the last lantern.');return}if(selected.includes(i)||!adjacent(last,i)||boards[round][last]!==boards[round][i]){render('Choose an unused neighboring lantern of the same color.');return}selected.push(i);render(selected.length>=requiredLength()?'Chain ready! Light it or connect more lanterns.':selected.length+' linked. Keep going.');}));
root.querySelector('[data-undo]').addEventListener('click',()=>{if(activeDrag)return;if(selected.length){const wasFocused=document.activeElement===root.querySelector('[data-undo]');hints=[];selected.pop();render('Removed the last lantern.');if(!selected.length&&wasFocused)cells[0].focus();}});
root.querySelector('[data-light]').addEventListener('click',()=>{if(activeDrag)return;if(selected.length>=requiredLength()&&!done)advance();});
cells.forEach((cell,i)=>cell.addEventListener('keydown',event=>{if(done||activeDrag||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;if(event.key==='Escape'){event.preventDefault();clearSelection();return;}if(event.key==='Backspace'){event.preventDefault();root.querySelector('[data-undo]').click();return;}if(event.key.toLowerCase()==='l'){if(selected.length>=requiredLength()){event.preventDefault();root.querySelector('[data-light]').focus();}return;}const delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-4,ArrowDown:4}[event.key];if(event.key==='Home'||event.key==='End'){event.preventDefault();cells[event.key==='Home'?0:15].focus();return;}if(delta===undefined)return;event.preventDefault();const n=i+delta;if(n>=0&&n<16&&adjacent(i,n))cells[n].focus();}));
function findPath(board,prefix){return solve(board,prefix,requiredLength());}
hintButton.addEventListener('click',()=>{if(done||activeDrag)return;if(selected.length>=requiredLength()){hints=[];render('Your chain is ready. Choose Light chain.');return;}const b=boards[round],path=findPath(b,selected);if(!path){hints=[];render('This chain cannot reach the target. Undo the last lantern, then ask for another hint.');return;}const n=path[selected.length];hintUses++;hints=[n];render('Hint: choose '+names[b[n].charCodeAt(0)-65]+' at row '+(Math.floor(n/4)+1)+', column '+(n%4+1)+'.');});


/* Opt-in pointer drawing. Tap and keyboard mode remain the default. */
const dragBoard=root.querySelector('.web-demo-board');
/* A non-interactive SVG path follows the selected tile centers. */
const svgNS='http://www.w3.org/2000/svg';
let pathOverlay=null;
if(dragBoard&&typeof document.createElementNS==='function'){
 pathOverlay=document.createElementNS(svgNS,'svg');pathOverlay.setAttribute('class','demo-path-overlay');pathOverlay.setAttribute('aria-hidden','true');pathOverlay.setAttribute('focusable','false');dragBoard.append(pathOverlay);
 if(typeof window.ResizeObserver==='function'){const observer=new window.ResizeObserver(()=>updatePathOverlay());observer.observe(dragBoard);}
 else window.addEventListener('resize',updatePathOverlay);
}
function updatePathOverlay(){
 if(!pathOverlay)return;
 pathOverlay.replaceChildren();if(done||selected.length<2)return;
 const bounds=dragBoard.getBoundingClientRect(),width=dragBoard.clientWidth,height=dragBoard.clientHeight;
 if(!width||!height)return;
 pathOverlay.setAttribute('viewBox','0 0 '+width+' '+height);
 const points=selected.map(index=>{const box=cells[index].getBoundingClientRect();return [box.left-bounds.left-dragBoard.clientLeft+box.width/2,box.top-bounds.top-dragBoard.clientTop+box.height/2];});
 const line=document.createElementNS(svgNS,'polyline');line.setAttribute('points',points.map(p=>p.join(',')).join(' '));line.setAttribute('fill','none');line.setAttribute('stroke','#fff0ad');line.setAttribute('stroke-width','4');line.setAttribute('stroke-linejoin','round');line.setAttribute('stroke-linecap','round');pathOverlay.append(line);
}
function finishDrag(restore){
 const current=activeDrag;if(!current)return;
 activeDrag=null;
 try{if(dragBoard?.hasPointerCapture(current.id))dragBoard.releasePointerCapture(current.id);}catch{}
 if(restore&&current.round===round&&!done){selected=current.before;hints=current.hints;render('Drawing canceled. Your earlier selection is restored.');}
}
if(dragBoard&&typeof window.PointerEvent==='function'&&typeof dragBoard.setPointerCapture==='function'){
 const controls=document.createElement('div'),toggle=document.createElement('button'),help=document.createElement('p');
 controls.className='demo-draw-controls';toggle.type='button';toggle.textContent='Draw with finger or mouse';toggle.setAttribute('aria-pressed','false');
 help.id='demo-draw-help';help.textContent='Optional drawing mode. Drag across neighboring matching lanterns, then choose Light chain. Tap mode and keyboard controls remain available; turn drawing off to scroll over the board.';
 toggle.setAttribute('aria-describedby',help.id);controls.append(toggle,help);dragBoard.before(controls);
 toggle.addEventListener('click',()=>{finishDrag(true);dragEnabled=!dragEnabled;toggle.setAttribute('aria-pressed',String(dragEnabled));dragBoard.dataset.drawMode=String(dragEnabled);toggle.textContent=dragEnabled?'Drawing mode on — switch to taps':'Draw with finger or mouse';status.textContent=dragEnabled?'Drawing mode on. Start on a lantern and drag to its matching neighbors.':'Tap mode on. Choose matching neighboring lanterns.';});
 function indexAt(x,y){const el=document.elementFromPoint(x,y)?.closest('[data-cell]');if(!el||!dragBoard.contains(el))return -1;return cells.indexOf(el);}
 dragBoard.addEventListener('pointerdown',event=>{
  if(!dragEnabled||done||activeDrag||!event.isPrimary||event.button!==0)return;
  const i=indexAt(event.clientX,event.clientY);if(i<0)return;
  try{dragBoard.setPointerCapture(event.pointerId);}catch{return;}
  event.preventDefault();
  activeDrag={id:event.pointerId,round,before:selected.slice(),hints:hints.slice(),lastHit:i};
  // Every gesture starts a new path; cancellation restores the previous one.
  selected=[i];hints=[];cells[i].focus({preventScroll:true});render('Drawing started. Move through matching neighbors.');
 });
 dragBoard.addEventListener('pointermove',event=>{
  if(!activeDrag||activeDrag.id!==event.pointerId||activeDrag.round!==round||done)return;
  const i=indexAt(event.clientX,event.clientY);
  if(i<0){activeDrag.lastHit=-1;return;}
  if(i===activeDrag.lastHit)return;activeDrag.lastHit=i;
  const next=dragStep(boards[round],selected,i);if(next===selected)return;
  selected=next;hints=[];render(selected.length>=requiredLength()?'Chain ready. Keep drawing or release, then Light chain.':selected.length+' linked. Keep drawing.');
 });
 dragBoard.addEventListener('pointerup',event=>{
  if(!activeDrag||activeDrag.id!==event.pointerId)return;
  finishDrag(false);render(selected.length>=requiredLength()?'Chain ready! Choose Light chain.':'Draw '+requiredLength()+' matching lanterns, or continue with the keyboard.');
 });
 dragBoard.addEventListener('pointercancel',event=>{if(activeDrag?.id===event.pointerId)finishDrag(true);});
 dragBoard.addEventListener('lostpointercapture',event=>{if(activeDrag?.id===event.pointerId)finishDrag(true);});
 window.addEventListener('blur',()=>finishDrag(true));
}

/* Keep the result and retry action in a natural keyboard reading order. */
const resultHeading=result.querySelector('h4');
resultHeading.tabIndex=-1;
const replayButton=document.createElement('button');replayButton.type='button';replayButton.className='demo-replay-button';replayButton.textContent='Play again';
replayButton.addEventListener('click',()=>root.querySelector('[data-reset]').click());
result.append(replayButton);
const nextPracticeButton=document.createElement('button');nextPracticeButton.type='button';nextPracticeButton.className='demo-replay-button';nextPracticeButton.textContent='Practice next board';nextPracticeButton.hidden=true;
nextPracticeButton.addEventListener('click',()=>{if(!done||!isPracticeMode()||practiceIndex>=5)return;setMode(mode,null,practiceIndex+1);root.querySelector('[data-reset]').click();});result.append(nextPracticeButton);

/* Personal demo records. Fixed, anonymous numeric summaries only. */
function makeDemoRecords(mount){
 const rules={"classic":{"label":"Classic puzzle","single":"trail solved","plural":"trails solved","min":9,"max":48,"direction":"max","metric":" lanterns","detail":" hints","detailMax":1000000},"remix":{"label":"Daily remix","single":"trail solved","plural":"trails solved","min":9,"max":48,"direction":"max","metric":" lanterns","detail":" hints","detailMax":1000000},"trail":{"label":"Festival trail","single":"trail solved","plural":"trails solved","min":27,"max":96,"direction":"max","metric":" lanterns","detail":" hints","detailMax":1000000},"expert":{"label":"Expert trail","single":"trail solved","plural":"trails solved","min":48,"max":96,"direction":"max","metric":" lanterns","detail":" hints","detailMax":1000000}};
 const storageKey="glowfall.web-demo.records.v1";
 const persistent=true;
 let records=Object.create(null), saving=false;
 const panel=document.createElement('section'), heading=document.createElement('h3'), note=document.createElement('p'), summary=document.createElement('div'), feedback=document.createElement('p'), clear=document.createElement('button');
 panel.className='demo-personal-records';summary.className='demo-record-grid';
 heading.textContent="Skyward milestones";
 note.textContent=persistent?'Records stay in this page unless you choose to save them in this browser. No account, uploads or native rewards.':'Records are only kept in this open page. No browser storage or native rewards.';
 summary.setAttribute('aria-live','polite');feedback.setAttribute('role','status');
 clear.type='button';clear.textContent=persistent?'Clear records and turn off saving':'Clear page records';
 const save=document.createElement('button');save.type='button';save.textContent='Save records on this device';
 panel.append(heading,note,summary);
 if(persistent)panel.append(save);
 panel.append(clear,feedback);mount.append(panel);
 const bounded=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 function clean(value){
  const next=Object.create(null);
  if(!value||typeof value!=='object'||Array.isArray(value))return next;
  for(const name of Object.keys(rules)){
   const v=value[name], rule=rules[name];
   if(Array.isArray(v)&&v.length===3&&bounded(v[0],1,1000000)&&bounded(v[1],rule.min,rule.max)&&bounded(v[2],0,rule.detailMax))next[name]=v.slice();
  }
  return next;
 }
 function load(){
  try{
   const raw=window.localStorage.getItem(storageKey);
   if(!raw)return null;
   const data=JSON.parse(raw);
   return data?.version===1&&data.optIn===true?clean(data.records):null;
  }catch{return null;}
 }
 function write(){
  try{window.localStorage.setItem(storageKey,JSON.stringify({version:1,optIn:true,records}));return true;}catch{return false;}
 }
 function render(){
  const entries=Object.keys(rules).filter(name=>records[name]);
  summary.replaceChildren();
  const milestones=["First light","Lantern keeper","Sky traveler"];
  for(const name of Object.keys(rules)){
   const rule=rules[name], record=records[name], count=record?.[0]||0;
   const card=document.createElement('div'), title=document.createElement('strong'), detail=document.createElement('span'), track=document.createElement('div');
   card.className='demo-record-card';title.className='demo-record-title';title.textContent=rule.label;detail.className='demo-record-detail';
   let text=count?count+' '+(count===1?rule.single:rule.plural):'Not completed yet';
   if(record&&rule.metric){const best=record[1], extra=record[2];text+=' · best '+best+rule.metric+(rule.detail?' ('+extra+rule.detail+')':'');}
   detail.textContent=text;track.className='demo-milestone-track';
   [1,3,10].forEach((target,i)=>{
    const stamp=document.createElement('span');stamp.className='demo-milestone';stamp.dataset.earned=String(count>=target);
    stamp.textContent=(count>=target?'✓ ':'○ ')+milestones[i]+' · '+Math.min(count,target)+'/'+target;
    stamp.setAttribute('aria-label',milestones[i]+': '+(count>=target?'earned':count+' of '+target+' completions'));
    track.append(stamp);
   });
   card.append(title,detail,track);summary.append(card);
  }
  save.hidden=saving;clear.disabled=!entries.length&&!saving&&!persistent;
  note.textContent=persistent?(saving?'Saving enabled: these anonymous records are stored in this browser until you clear them.':'Records stay in this page unless you choose to save them in this browser. No account, uploads or native rewards.'):'Records are only kept in this open page. No browser storage or native rewards.';
 }
 function record(name,best=0,detail=0){
  if(!Object.hasOwn(rules,name))return;
  const rule=rules[name];
  if(!bounded(best,rule.min,rule.max)||!bounded(detail,0,rule.detailMax))return;
  if(saving&&load()===null){saving=false;feedback.textContent='Saved records are no longer available. Continuing in this page only.';}
  const old=records[name], improved=!old||(rule.direction==='min'?best<old[1]:best>old[1])||(best===old[1]&&detail<old[2]);
  records[name]=[Math.min(1000000,(old?.[0]||0)+1),improved?best:old[1],improved?detail:old[2]];
  if(saving&&!write()){saving=false;feedback.textContent='Could not save this result. It remains in this page; a previous saved copy may still exist.';}
  else if(improved&&rule.metric)feedback.textContent=old?'New personal best for '+rule.label+'!':'First personal best for '+rule.label+'!';
  else feedback.textContent='';
  render();
 }
 if(persistent){
  const loaded=load();if(loaded!==null){records=loaded;saving=true;}
  save.addEventListener('click',()=>{saving=write();feedback.textContent=saving?'Saving enabled on this device.':'Browser storage is unavailable. Records stay in this page.';render();});
  window.addEventListener('storage',event=>{
   if(event.key!==storageKey&&event.key!==null)return;
   if(!saving)return;
   const loaded=load();
   if(loaded===null){saving=false;records=Object.create(null);feedback.textContent='Saved records were cleared in another tab.';}
   else records=loaded;
   render();
  });
 }
 clear.addEventListener('click',()=>{
  let removed=true;
  if(persistent){try{window.localStorage.removeItem(storageKey);}catch{removed=false;}}
  saving=false;records=Object.create(null);feedback.textContent=removed?'Records cleared.':'Page records cleared; browser storage could not be cleared. Use your browser site-data settings.';render();
 });
 render();return {record};
}

const personalRecords=makeDemoRecords(root);

/* Optional guided-play knowledge check: independent of the actual demo. */
function makePlayGuide(mount){
 const lessons=[["Two adjacent gold lanterns and one diagonal gold lantern.","The browser puzzle links matching side-by-side neighbors.",["Link the diagonal next","Choose a neighboring gold lantern","Switch to any color"],1,"Horizontal and vertical neighbors of the same color can form a chain; diagonals cannot."],["You have linked two lanterns.","A chain needs at least three matching lanterns.",["Light the chain now","Reset the puzzle","Connect a third matching neighbor"],2,"When at least three are linked, the Light chain button becomes available."],["You selected a lantern that leaves no path forward.","You can change a chain before lighting it.",["Undo the last lantern","Light two lanterns","Change the entire board"],0,"Undo removes the last selection. You can also ask for a hint."]];
 const guide=document.createElement('details'), title=document.createElement('summary'), body=document.createElement('div'), label=document.createElement('p'), question=document.createElement('h3'), context=document.createElement('p'), choices=document.createElement('div'), feedback=document.createElement('p'), next=document.createElement('button'), restart=document.createElement('button');
 guide.className='demo-play-guide';title.textContent="Lantern keeper lessons · 3 quick lessons";body.className='demo-guide-body';label.className='demo-guide-label';question.tabIndex=-1;choices.className='demo-guide-choices';feedback.className='demo-guide-feedback';feedback.setAttribute('role','status');next.type=restart.type='button';restart.textContent='Restart lessons';
 guide.append(title,body);body.append(label,question,context,choices,feedback,next,restart);mount.prepend(guide);
 let index=0,answered=false;
 function render(){
  answered=false;feedback.textContent='';choices.replaceChildren();restart.hidden=index===0;next.hidden=true;
  if(index===lessons.length){label.textContent='3 / 3 complete';question.textContent='Ready to play';context.textContent='Try the browser demo below. These lessons do not change your current game or records.';restart.hidden=false;return;}
  const [prompt,description,options,correct,explanation]=lessons[index];
  label.textContent='Lesson '+(index+1)+' of '+lessons.length;question.textContent=prompt;context.textContent=description;
  options.forEach((option,i)=>{
   const button=document.createElement('button');button.type='button';button.textContent=option;
   button.addEventListener('click',()=>{
    if(answered||button.disabled)return;
    if(i!==correct){feedback.textContent='Not quite. '+description+' Try another choice.';return;}
    answered=true;choices.querySelectorAll('button').forEach(b=>{b.disabled=true;});
    button.dataset.correct='true';feedback.textContent='Correct! '+explanation;next.hidden=false;next.textContent=index===lessons.length-1?'Finish lessons':'Next lesson';next.focus();
   });choices.append(button);
  });
 }
 next.addEventListener('click',()=>{if(!answered||index>=lessons.length)return;index++;render();question.focus();});
 restart.addEventListener('click',()=>{index=0;render();question.focus();});
 render();
}
makePlayGuide(root);

/* Explicit, local challenge sharing. Never publish automatically. */
{
 const button=document.createElement('button'), feedback=document.createElement('p'), fallback=document.createElement('textarea');
 button.type='button';button.textContent="Share lantern challenge";button.className="demo-hint";
 feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 fallback.readOnly=true;fallback.rows=4;fallback.hidden=true;fallback.setAttribute('aria-label',"Lantern challenge text");
 fallback.style.width='100%';fallback.style.boxSizing='border-box';
 result.append(button,feedback,fallback);
 let busy=false;
 button.addEventListener('click',async()=>{
   if(busy)return;busy=true;fallback.hidden=true;feedback.textContent='';
   try{
     let text=(()=>'Glowfall browser puzzle: '+totalLit+' lanterns lit, longest chain '+longest+', '+hintUses+' hints. '+(dailyDate?'Daily remix '+dailyDate+' UTC. Open this link to try the same remix.':isPracticeMode()?(isExpertMode()?'Expert practice board ':'Practice board ')+(practiceIndex+1)+' of 6. Can you find a longer chain?':mode==='expert'?'Expert trail: six longer-chain puzzles. Can you beat my total?':mode==='trail'?'Festival trail: six puzzles. Can you beat my total?':'Classic puzzles. Can you light a longer chain?'))();
     const url=new URL(window.location.href);url.search='';if(dailyDate)url.searchParams.set('demo-date',dailyDate);else if(isPracticeMode())url.searchParams.set(isExpertMode()?'demo-expert':'demo-practice',String(practiceIndex+1));else if(mode==='expert')url.searchParams.set('demo-mode','expert');else if(mode==='trail')url.searchParams.set('demo-mode','trail');url.hash="#mini-demo";text+='\n'+url.href;
     if(typeof navigator.share==='function'){try{await navigator.share({text});feedback.textContent='Share completed.';return;}catch(error){if(error?.name==='AbortError'){feedback.textContent='Share canceled.';return;}}}
     try{if(!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');await navigator.clipboard.writeText(text);feedback.textContent='Copied. You can paste it into a message.';}
     catch{fallback.value=text;fallback.hidden=false;fallback.focus();fallback.select();feedback.textContent='Copy the selected text manually.';}
   }catch{feedback.textContent='Sharing is unavailable. Please try again.';}
   finally{busy=false;}
 });
}
render((dailyDate?'Daily remix '+dailyDate+' (UTC). ':isPracticeMode()?(isExpertMode()?'Expert practice board ':'Practice board ')+(practiceIndex+1)+' · no run records. ':mode==='expert'?'Expert trail · six puzzles. ':mode==='trail'?'Festival trail · six puzzles. ':'')+'Select a lantern to begin your chain. Target: '+requiredLength()+' matching lanterns.');
})();
/* Accessible screenshot viewer; original links remain the fallback. */
(() => {
  'use strict';
  const dialog=document.getElementById("shot-viewer"),links=[...document.querySelectorAll(".lantern-gallery a")],defaultDescription="App screenshot";
  if(!dialog||typeof dialog.showModal!=='function'||!links.length)return;
  const get=n=>dialog.querySelector('[data-shot-'+n+']');
  const image=get('image'),caption=get('caption'),count=get('count'),previous=get('prev'),next=get('next'),close=get('close'),original=get('original');
  if(![image,caption,count,previous,next,close,original].every(Boolean))return;
  const frames=[],byHref=new Map();
  for(const link of links){
    if(!byHref.has(link.href)){byHref.set(link.href,frames.length);frames.push(link);}
  }
  let index=-1,opener=null,description='';
  const stage=image.parentElement;
  if(!stage)return;
  const toolbar=document.createElement('div'), label=document.createElement('label'), picker=document.createElement('select'), zoom=document.createElement('button'), help=document.createElement('p');
  toolbar.className='shot-detail-tools';
  label.textContent='Choose screenshot';picker.setAttribute('aria-label','Choose screenshot');
  zoom.type='button';zoom.className='shot-zoom-button';zoom.textContent='Enlarge details';zoom.setAttribute('aria-pressed','false');zoom.setAttribute('aria-disabled','true');
  help.id=dialog.id+'-detail-help';help.className='shot-detail-help';help.hidden=true;
  help.textContent='Scroll the enlarged image to read its details. Keyboard: Tab to the image area and use the arrow keys to scroll.';
  zoom.setAttribute('aria-describedby',help.id);
  for(const [i,link] of frames.entries()){
    const option=document.createElement('option');
    option.value=String(i);
    option.textContent=(i+1)+'. '+(link.querySelector('img')?.alt||link.getAttribute('aria-label')||defaultDescription);
    picker.append(option);
  }
  label.append(picker);toolbar.append(label,zoom,help);stage.before(toolbar);
  let enlarged=false;
  function setEnlarged(value){
    enlarged=!!value;
    stage.dataset.shotEnlarged=String(enlarged);
    zoom.setAttribute('aria-pressed',String(enlarged));
    zoom.textContent=enlarged?'Fit screenshot':'Enlarge details';
    help.hidden=!enlarged;
    if(enlarged){
      stage.setAttribute('tabindex','0');stage.setAttribute('role','region');
      stage.setAttribute('aria-label','Enlarged screenshot');stage.setAttribute('aria-describedby',help.id);
    }else{
      stage.removeAttribute('tabindex');stage.removeAttribute('role');
      stage.removeAttribute('aria-label');stage.removeAttribute('aria-describedby');
    }
    stage.scrollLeft=0;stage.scrollTop=0;
  }
  function refreshZoom(){
    zoom.setAttribute('aria-disabled',String(!(dialog.open&&index>=0&&image.complete&&image.naturalWidth>0)));
  }
  picker.addEventListener('change',()=>{
    const chosen=Number(picker.value);
    if(dialog.open&&Number.isInteger(chosen)&&chosen>=0&&chosen<frames.length)show(chosen);
  });
  zoom.addEventListener('click',()=>{
    if(zoom.getAttribute('aria-disabled')==='true'||!dialog.open)return;
    setEnlarged(!enlarged);
  });

  previous.disabled=next.disabled=false;
  count.setAttribute('aria-atomic','true');
  caption.setAttribute('aria-live','polite');
  image.loading='eager';
  image.removeAttribute('src');
  image.removeAttribute('width');
  image.removeAttribute('height');
  function show(i){
    const target=Math.max(0,Math.min(frames.length-1,i));
    if(index===target)return;
    index=target;
    setEnlarged(false);picker.value=String(index);zoom.setAttribute('aria-disabled','true');
    const link=frames[index],thumb=link.querySelector('img');
    description=thumb?.alt||link.getAttribute('aria-label')||defaultDescription;
    image.alt=description;
    caption.textContent=description;
    count.textContent=(index+1)+' / '+frames.length;
    previous.setAttribute('aria-disabled',String(index===0));
    next.setAttribute('aria-disabled',String(index===frames.length-1));
    original.href=link.href;
    image.src=link.href;refreshZoom();
  }
  image.addEventListener('error',()=>{
    if(dialog.open&&index>=0&&image.complete&&image.naturalWidth===0){
      setEnlarged(false);refreshZoom();
      caption.textContent=description+' — Preview unavailable. Try the original image link.';
    }
  });
  image.addEventListener('load',()=>{
    if(dialog.open&&index>=0&&image.naturalWidth>0){caption.textContent=description;refreshZoom();}
  });
  for(const link of links){
    link.addEventListener('click',event=>{
      if(event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
      if(link.hasAttribute('download'))return;
      try{if(!dialog.open)dialog.showModal();}catch{return;}
      event.preventDefault();
      opener=link;
      show(byHref.get(link.href));
      close.focus();
    });
  }
  previous.addEventListener('click',()=>{if(dialog.open&&index>0)show(index-1);});
  next.addEventListener('click',()=>{if(dialog.open&&index<frames.length-1)show(index+1);});
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('keydown',event=>{
    if(!dialog.open||event.defaultPrevented||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    if(event.target===picker||picker.contains(event.target)||(enlarged&&stage.contains(event.target)))return;
    const destinations={ArrowLeft:index-1,ArrowRight:index+1,Home:0,End:frames.length-1};
    if(!Object.hasOwn(destinations,event.key))return;
    event.preventDefault();
    show(destinations[event.key]);
  });
  dialog.addEventListener('close',()=>{
    if(dialog.open)return;
    setEnlarged(false);image.removeAttribute('src');
    index=-1;refreshZoom();
    const target=opener;opener=null;
    if(target?.isConnected)target.focus();
  });
})();


/* Accessible mobile disclosure; the original navigation stays available without JavaScript. */
(() => {
  'use strict';
  const header=document.querySelector(".site-header");
  const menu=document.getElementById('website-primary-links');
  const toggle=document.getElementById('website-menu-toggle');
  if(!header||!menu||!toggle)return;
  const media=window.matchMedia('(max-width: 1000px)');
  let open=false;
  const measure=()=>{
    const style=window.getComputedStyle(header);
    if(style.position!=='fixed'&&style.position!=='sticky')return;
    const top=Math.max(0,Number.parseFloat(style.top)||0);
    const offset=Math.ceil(header.getBoundingClientRect().height+top+12);
    document.documentElement.style.setProperty('--website-nav-offset',offset+'px');
    document.documentElement.classList.add('website-nav-measured');
  };
  function render(){
    const narrow=media.matches, expanded=narrow&&open;
    toggle.hidden=!narrow;
    menu.hidden=narrow&&!expanded;
    toggle.setAttribute('aria-expanded',String(expanded));
    toggle.textContent=expanded?'Close navigation':'Explore menu';
    header.classList.toggle('website-menu-open',expanded);
    measure();
  }
  function close(restoreFocus=false){
    open=false;render();
    if(restoreFocus&&media.matches)toggle.focus({preventScroll:true});
  }
  function destination(anchor){
    try{
      const url=new URL(anchor.href,window.location.href), current=new URL(window.location.href);
      if(url.origin!==current.origin||url.pathname!==current.pathname||url.search!==current.search||!url.hash)return null;
      return document.getElementById(decodeURIComponent(url.hash.slice(1)));
    }catch{return null;}
  }
  toggle.addEventListener('click',()=>{if(media.matches){open=!open;render();}});
  menu.addEventListener('click',event=>{
    if(!media.matches||!open||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    const anchor=event.target instanceof Element?event.target.closest('a[href]'):null;
    if(!anchor||!menu.contains(anchor))return;
    const target=destination(anchor);
    close(!target&&menu.contains(document.activeElement));
    if(target){
      if(!target.hasAttribute('tabindex'))target.setAttribute('tabindex','-1');
      target.focus({preventScroll:true});
    }
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&open&&header.contains(document.activeElement)){event.preventDefault();close(true);}
  });
  document.addEventListener('click',event=>{
    if(open&&event.target instanceof Node&&!header.contains(event.target))close(menu.contains(document.activeElement));
  });
  const changed=()=>{
    const focused=document.activeElement, inMenu=menu.contains(focused), onToggle=focused===toggle;
    close(media.matches&&inMenu);
    if(!media.matches&&onToggle)menu.querySelector('a[href]')?.focus({preventScroll:true});
  };
  if(media.addEventListener)media.addEventListener('change',changed);
  else media.addListener(changed);
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(measure).observe(header);
  window.addEventListener('resize',measure,{passive:true});
  header.classList.add('website-menu-ready');
  render();
})();
