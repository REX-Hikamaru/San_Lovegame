// BGMの順番: オープニング、正解、不正解、エンディング。
const files=['music/bgm1.mp3','music/bgm2.mp3','music/bgm3.mp3','music/bgm4.mp3'];
const tunes=[[[262,330,392,330],600,'sine'],[[294,370,440,554],450,'triangle'],[[220,277,330,415],800,'sine'],[[392,440,523,587,523,440],250,'square']];

// ゲームの状態と画面要素を取得する共通関数。
let ctx,timer,audio,track=0,sound=true,love=30,si=0,qi=0;
let endingNumber=0,endingImageIndex=0,endingImageKey='';
let bgmVolume=1,seVolume=.5,seAudio;
let settingsReturnTo='title';
const $=id=>document.getElementById(id);

// BGMの停止・再生と音量切り替え。
function stop(){clearInterval(timer);if(audio)audio.pause();}
function bgm(n){
 track=n;stop();if(!sound)return;
 if(files[n]){audio=new Audio(files[n]);audio.loop=true;audio.volume=bgmVolume;audio.play();return;}
 ctx??=new AudioContext();ctx.resume();
 const [notes,ms,type]=tunes[n];let i=0;
 timer=setInterval(()=>{const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
  o.type=type;o.frequency.value=notes[i++%notes.length];
  g.gain.setValueAtTime(.05*bgmVolume,t);
  if(bgmVolume)g.gain.exponentialRampToValueAtTime(.001,t+ms/1000);
  else g.gain.setValueAtTime(0,t+ms/1000);
  o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+ms/1000);},ms);
}
function toggleSound(){sound=!sound;sound?bgm(track):stop();}
function setBgmVolume(value){
 bgmVolume=Number(value);
 if(audio)audio.volume=bgmVolume;
 $('bgm-volume-value').textContent=`${Math.round(bgmVolume*100)}%`;
}
function setSeVolume(value){
 seVolume=Number(value);
 if(seAudio)seAudio.volume=seVolume;
 $('se-volume-value').textContent=`${Math.round(seVolume*100)}%`;
}
function setBrightness(value){
 const percent=Number(value);
 document.body.style.setProperty('--brightness',percent/100);
 $('brightness-value').textContent=`${percent}%`;
}
function setTheme(theme){document.body.classList.toggle('light',theme==='light');}
function playSE(){
 if(!seAudio)seAudio=new Audio('music/se.mp3');
 seAudio.currentTime=0;seAudio.volume=seVolume;seAudio.play();
}
document.addEventListener('click',event=>{
 const target=event.target;
 if(target instanceof Element&&target.closest('button'))playSE();
},true);

// 画面表示・モード選択。
let adult=false;
const show=k=>$('pic').src=art(k);
function go(id){for(const s of ['title','mode','age-confirm','game','settings'])$(s).hidden=s!==id;}
function openSettings(returnTo){settingsReturnTo=returnTo;go('settings');}
function closeSettings(){go(settingsReturnTo);}
function quit(){stop();go('title');document.body.classList.remove('adult');}

// ゲーム開始、好感度表示、選択肢の描画。
function start(a){
 if(a){go('age-confirm');return;}
 beginGame(false);
}
function startAdult(){beginGame(true);}
function beginGame(a){
 adult=a;love=30;si=0;qi=0;document.body.classList.toggle('adult',a);go('game');bgm(0);ask();
}
function update(){$('meter').value=love;$('status').textContent=`${adult?'R18版':'健全版'}｜${scenes[si].name}｜好感度 ${love}`;}
function buttons(list){$('choices').replaceChildren(...list.map(([t,f])=>{const b=document.createElement('button');b.textContent=t;b.onclick=f;return b;}));}
function ask(){
 const s=scenes[si],now=s.qs[qi];update();show(`s${si+1}_smile`);$('text').textContent=now.text;
 buttons([...now.choices].sort(()=>Math.random()-.5).map(([t,d,face,reply])=>[t,()=>{
  love=Math.max(0,Math.min(100,love+d));bgm(d>0?1:2);update();show(`s${si+1}_${face}`);
  $('text').textContent=`${reply}（好感度 ${d>0?'+':''}${d}）`;buttons([['次へ',next]]);}]));
}

// 質問・シーンを進め、最後に好感度に応じたエンディングを表示。
function next(){
 if(si>=scenes.length)return;
 if(++qi<scenes[si].qs.length)return ask();
 qi=0;if(++si<scenes.length)return ask();
 const n=love>=80?1:love>=60?5:love>=40?4:love>=20?3:2,mode=adult?'adult':'normal';
 const ending=endings[mode][n-1];
 if(!ending)throw new Error(`Missing ${mode} ending ${n}`);
 const [title,body,imageKey]=ending;
 if(!imageKey)throw new Error(`Missing image key for ${mode} ending ${n}`);
 bgm(3);endingNumber=n;endingImageIndex=0;endingImageKey=imageKey;
 $('text').textContent=`「${title}」 ${body}`;
 showEndingImage();
}

function showEndingImage(){
 const hasGallery=endingImageKey==='adult1';
 show(endingImageIndex===0?endingImageKey:`${endingImageKey}_${endingImageIndex+1}`);
 $('status').textContent=`${adult?'R18版':'健全版'}　エンディング${endingNumber}／5${hasGallery?`　画像 ${endingImageIndex+1}／3`:''}　好感度 ${love}`;
 const actions=[];
 if(hasGallery&&endingImageIndex<2)actions.push(['次の画像',()=>{endingImageIndex++;showEndingImage();}]);
 actions.push(['もう一度遊ぶ',()=>go('mode')]);
 buttons(actions);
}
