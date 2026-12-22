const area=document.getElementById('area'),$=id=>document.getElementById(id);
let loop,act=()=>{};
let seAudio;

function playSE(){
 if(!seAudio)seAudio=new Audio('music/se.mp3');
 seAudio.currentTime=0;seAudio.volume=.5;seAudio.play();
}

document.addEventListener('click',event=>{
 const target=event.target;
 if(target instanceof Element&&target.closest('button'))playSE();
},true);

const hero=new Image();
hero.src='image/game.png';
const rnd=n=>Math.random()*n|0;

// 各ゲーム共通のキャンバス・操作ボタンを作成。
function canvas(labels){
 area.innerHTML='<p id="info"></p><canvas id="cv" width="300" height="400"></canvas><div class="row" id="pad"></div><button id="again">最初から</button>';
 for(const [t,k] of labels){const b=document.createElement('button');b.textContent=t;b.onclick=()=>act(k);$('pad').append(b);}
 return $('cv').getContext('2d');
}

// キーボード操作を各ゲームの操作関数へ渡す。
addEventListener('keydown',e=>{const k={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',' ':'f'}[e.key];if(k&&e.target.tagName!=='INPUT'&&$('cv')){e.preventDefault();act(k);}});

// 1. シューティング／3. 障害物よけ
function falling(shoot){
 const g=canvas(shoot?[['←','l'],['発射','f'],['→','r']]:[['←','l'],['→','r']]);
 let x=130,foes=[],shots=[],score=0,t=0;
 act=k=>{if(k==='l')x=Math.max(0,x-26);if(k==='r')x=Math.min(260,x+26);if(k==='f'&&shoot)shots.push({x:x+17,y:350});};
 $('again').onclick=()=>falling(shoot);
 loop=setInterval(()=>{
  if(++t%Math.max(12,35-(t/100|0))===0)foes.push({x:rnd(270),y:-30});
  foes.forEach(f=>f.y+=2+t/600);shots.forEach(s=>s.y-=8);
  for(const f of foes)for(const s of shots)if(!f.dead&&!s.dead&&s.x>f.x-4&&s.x<f.x+34&&s.y<f.y+30&&s.y>f.y){f.dead=s.dead=true;score+=10;}
  foes=foes.filter(f=>!f.dead&&f.y<400);shots=shots.filter(s=>!s.dead&&s.y>0);
  if(!shoot)score=t/30|0;
  g.clearRect(0,0,300,400);
  if(hero.complete&&hero.naturalWidth){
   const scale=Math.min(40/hero.naturalWidth,40/hero.naturalHeight),w=hero.naturalWidth*scale,h=hero.naturalHeight*scale;
   g.drawImage(hero,x+(40-w)/2,350+(40-h)/2,w,h);
  }
  g.fillStyle=shoot?'#ff5d8f':'#ffb703';foes.forEach(f=>g.fillRect(f.x,f.y,30,30));
  g.fillStyle='#fff';shots.forEach(s=>g.fillRect(s.x,s.y,6,12));
  const hit=foes.some(f=>f.x<x+34&&f.x+30>x+6&&f.y+30>355&&f.y<390);
  $('info').textContent=`スコア ${score}${hit?'　ゲームオーバー':''}`;if(hit)clearInterval(loop);
 },30);
}

// 2. 端末内だけで遊ぶ疑似掲示板。
function board(){
 area.innerHTML='<p>この端末内だけの疑似掲示板です。返信は自動です。</p><div class="box" id="log"></div><input id="name" placeholder="名前" maxlength="20"><input id="msg" placeholder="本文" maxlength="200"><button id="send">書き込む</button>';
 let posts=[];try{posts=JSON.parse(localStorage.getItem('posts'))||[];}catch{}
 const draw=()=>{$('log').replaceChildren(...posts.map((p,i)=>{const d=document.createElement('div');d.textContent=`${i+1} ${p[0]}：${p[1]}`;return d;}));$('log').scrollTop=1e6;};
 const add=(n,m)=>{posts.push([n,m]);posts=posts.slice(-100);try{localStorage.setItem('posts',JSON.stringify(posts));}catch{}if($('log'))draw();};
 $('send').onclick=()=>{const m=$('msg').value.trim();if(!m)return;add($('name').value||'名無し',m);$('msg').value='';
  setTimeout(()=>add(['凛','美咲','香奈'][rnd(3)],['それ分かる！','詳しく聞きたい','今年の花火楽しみだね','いいね'][rnd(4)]),900);};
 draw();
}

// 4. カラフルテトリス。
function tetris(){
 const g=canvas([['←','l'],['回転','u'],['→','r'],['↓','d'],['落下','f']]);
 const shapes=[['1111'],['11','11'],['010','111'],['100','111'],['001','111'],['110','011'],['011','110']];
 const colors=['#00d4ff','#ffd60a','#b15eff','#3a86ff','#ff8c42','#ff4d6d','#52d273'];
 let grid=Array.from({length:20},()=>Array(10).fill(0)),p,score=0,over=false,t=0;
 const spawn=()=>{const i=rnd(7);p={s:shapes[i].map(r=>[...r].map(Number)),c:colors[i],x:3,y:0};if(bad(p.s,p.x,p.y))over=true;};
 const bad=(s,x,y)=>s.some((r,j)=>r.some((v,i)=>v&&(x+i<0||x+i>9||y+j>19||grid[y+j][x+i])));
 const down=()=>{if(!bad(p.s,p.x,p.y+1)){p.y++;return true;}
  p.s.forEach((r,j)=>r.forEach((v,i)=>{if(v)grid[p.y+j][p.x+i]=p.c;}));
  const rest=grid.filter(r=>r.some(v=>!v)),n=20-rest.length;score+=n*n*100;
  grid=[...Array.from({length:n},()=>Array(10).fill(0)),...rest];spawn();return false;};
 const draw=()=>{g.clearRect(0,0,300,400);g.strokeStyle='#fff';g.strokeRect(50,0,200,400);
  const cell=(x,y,c)=>{g.fillStyle=c;g.fillRect(51+x*20,y*20+1,18,18);};
  grid.forEach((r,y)=>r.forEach((c,x)=>c&&cell(x,y,c)));p.s.forEach((r,j)=>r.forEach((v,i)=>v&&cell(p.x+i,p.y+j,p.c)));
  $('info').textContent=`スコア ${score}${over?'　ゲームオーバー':''}`;};
 act=k=>{if(over)return;
  if(k==='l'&&!bad(p.s,p.x-1,p.y))p.x--;if(k==='r'&&!bad(p.s,p.x+1,p.y))p.x++;
  if(k==='u'){const s=p.s[0].map((_,i)=>p.s.map(r=>r[i]).reverse());if(!bad(s,p.x,p.y))p.s=s;}
  if(k==='d')down();if(k==='f')while(down());draw();};
 $('again').onclick=tetris;spawn();draw();
 loop=setInterval(()=>{if(!over&&++t%Math.max(2,12-(score/500|0))===0){down();draw();}},50);
}

// 5. ゲーム内コインを使うライブバトル。
function live(){
 area.innerHTML='<p>コインもギフトもゲーム内だけのもので、お金はかかりません。</p><h3 id="time">5:00</h3><p id="vs"></p><meter id="bar" min="0" max="100" value="50"></meter><p id="coin"></p><div id="gifts" class="row"></div><button id="more">コインを増やす（+10000）</button><button id="go">バトル開始</button><div class="box" id="feed">開始を待っています</div>';
 let coins=1000,me=0,you=0,left=300,on=false;
 const draw=()=>{$('time').textContent=`${left/60|0}:${String(left%60).padStart(2,'0')}`;$('vs').textContent=`あなたの推し ${me} pt ／ 相手 ${you} pt`;$('bar').value=me+you?me/(me+you)*100:50;$('coin').textContent=`所持コイン ${coins}`;};
 for(const [n,v] of [['バラ',1],['ハート',99],['花火',500],['城',3000]]){const b=document.createElement('button');b.textContent=`${n} ${v}`;
  b.onclick=()=>{if(!on||coins<v)return;coins-=v;me+=left<=30?v*2:v;$('feed').textContent=`${n}を贈りました${left<=30?'（2倍）':''}`;draw();};$('gifts').append(b);}
 $('more').onclick=()=>{coins+=10000;draw();};
 $('go').onclick=()=>{clearInterval(loop);me=you=0;left=300;on=true;draw();
  loop=setInterval(()=>{left--;
   if(Math.random()<.35)you+=[1,5,99,99,500][rnd(5)];
   if(Math.random()<.2){const v=[1,5,99][rnd(3)];me+=v;$('feed').textContent=`視聴者が応援 +${v}`;}
   if(left<=0){on=false;clearInterval(loop);$('feed').textContent=me>you?'勝利！':me<you?'敗北…':'引き分け';}
   draw();},1000);};
 draw();
}

// 6. 神経衰弱。
function memory(){
 area.innerHTML='<p id="info">同じ絵を2枚そろえよう</p><div class="cards" id="cards"></div><button id="again">最初から</button>';
 const list=[...'🌸🎆🍧🐚📷🎐🍉⭐'],deck=[...list,...list].sort(()=>Math.random()-.5);let open=[],moves=0,found=0;
 $('again').onclick=memory;
 for(const v of deck){const b=document.createElement('button');b.textContent='？';
  b.onclick=()=>{if(open.length===2||b.textContent!=='？')return;b.textContent=v;open.push(b);if(open.length<2)return;moves++;
   if(open[0].textContent===v){open=[];if(++found===8)$('info').textContent=`クリア！ ${moves}手`;}
   else setTimeout(()=>{open.forEach(c=>c.textContent='？');open=[];},700);};$('cards').append(b);}
}

// ミニゲーム選択メニューを作成し、選択時に前のゲームを停止。
for(const [name,f] of [['シューティング',()=>falling(true)],['掲示板',board],['障害物よけ',()=>falling(false)],['カラフルテトリス',tetris],['ライブバトル',live],['神経衰弱',memory]]){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>{clearInterval(loop);act=()=>{};f();};$('menu').append(b);
}
