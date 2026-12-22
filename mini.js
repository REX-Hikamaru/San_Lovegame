const area=document.getElementById('area'),$=id=>document.getElementById(id);
let loop=null,act=()=>{};
let seAudio;

function stopMiniGame(){
 if(loop!==null){clearInterval(loop);loop=null;}
}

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
 stopMiniGame();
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
  $('info').textContent=`スコア ${score}${hit?'　ゲームオーバー':''}`;if(hit)stopMiniGame();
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
 loop=setInterval(()=>{if(over){stopMiniGame();return;}if(++t%Math.max(2,12-(score/500|0))===0){down();draw();}},50);
}

// 5. フルーツを落として同じ種類を合体させるスイカゲーム。
function suika(){
 stopMiniGame();
 area.innerHTML='<p id="info">タップした場所にフルーツを落とそう。同じフルーツを合わせてスイカを作ろう！</p><canvas id="cv" width="320" height="480" aria-label="スイカゲーム。タップした場所にフルーツを落とします。"></canvas><div class="row" id="suika-controls"><button id="left">左へ</button><button id="drop">落とす</button><button id="right">右へ</button></div><button id="again">最初から</button>';
 const gameCanvas=$('cv'),g=gameCanvas.getContext('2d');
 const width=gameCanvas.width,height=gameCanvas.height;
 const fruits=[
  {name:'さくらんぼ',emoji:'🍒',r:13,color:'#ef476f'},
  {name:'いちご',emoji:'🍓',r:18,color:'#ff5d73'},
  {name:'ぶどう',emoji:'🍇',r:24,color:'#9b5de5'},
  {name:'デコポン',emoji:'🍊',r:31,color:'#ff9f1c'},
  {name:'かき',emoji:'柿',r:38,color:'#ff6b35'},
  {name:'りんご',emoji:'🍎',r:46,color:'#e63946'},
  {name:'なし',emoji:'🍐',r:55,color:'#b7c957'},
  {name:'もも',emoji:'🍑',r:65,color:'#ff8fab'},
  {name:'パイナップル',emoji:'🍍',r:76,color:'#f9c74f'},
  {name:'メロン',emoji:'🍈',r:89,color:'#80b918'},
  {name:'スイカ',emoji:'🍉',r:103,color:'#43aa55'}
 ];
 let balls=[],score=0,fruitLevel=0,nextLevel=0,dropX=width/2,dropCooldown=0,gameOver=false;
 const randomStartLevel=()=>rnd(4);
 const clampX=(x,level)=>Math.max(fruits[level].r,Math.min(width-fruits[level].r,x));
 const reset=()=>{
  stopMiniGame();balls=[];score=0;fruitLevel=randomStartLevel();nextLevel=randomStartLevel();
  dropX=width/2;dropCooldown=0;gameOver=false;draw();
  loop=setInterval(tick,1000/30);
 };
 const drop=()=>{
  if(gameOver||dropCooldown>0)return;
  const fruit=fruits[fruitLevel];
  balls.push({x:clampX(dropX,fruitLevel),y:58,vy:0,level:fruitLevel,highSince:0});
  fruitLevel=nextLevel;nextLevel=randomStartLevel();dropCooldown=.45;
 };
 const draw=()=>{
  g.clearRect(0,0,width,height);
  g.fillStyle='#11182c';g.fillRect(0,0,width,height);
  g.strokeStyle='#f8f4e3';g.lineWidth=4;g.beginPath();g.moveTo(2,0);g.lineTo(2,height-2);g.lineTo(width-2,height-2);g.lineTo(width-2,0);g.stroke();
  g.setLineDash([6,6]);g.strokeStyle='#ffffff70';g.lineWidth=1;g.beginPath();g.moveTo(5,105);g.lineTo(width-5,105);g.stroke();g.setLineDash([]);
  const preview=fruits[fruitLevel];
  if(!gameOver){g.globalAlpha=.6;g.fillStyle=preview.color;g.beginPath();g.arc(clampX(dropX,fruitLevel),58,preview.r,0,Math.PI*2);g.fill();g.globalAlpha=1;}
  balls.forEach(ball=>{
   const fruit=fruits[ball.level],gradient=g.createRadialGradient(ball.x-fruit.r*.35,ball.y-fruit.r*.4,2,ball.x,ball.y,fruit.r);
   gradient.addColorStop(0,'#ffffffaa');gradient.addColorStop(.28,fruit.color);gradient.addColorStop(1,'#11111155');
   g.fillStyle=gradient;g.beginPath();g.arc(ball.x,ball.y,fruit.r,0,Math.PI*2);g.fill();
   g.font=`${fruit.r*.9}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`;g.textAlign='center';g.textBaseline='middle';
   g.fillText(fruit.emoji,ball.x,ball.y+1);
  });
  g.textAlign='left';g.textBaseline='alphabetic';g.fillStyle='#fff';g.font='bold 16px sans-serif';g.fillText(`スコア ${score}`,12,24);
  g.font='13px sans-serif';g.fillText(`次：${fruits[nextLevel].emoji} ${fruits[nextLevel].name}`,12,44);
  $('info').textContent=gameOver?`ゲームオーバー　スコア ${score}（最初からで再挑戦）`:`スコア ${score}　次のフルーツ：${fruits[nextLevel].name}`;
 };
 const tick=()=>{
  dropCooldown=Math.max(0,dropCooldown-1/30);
  const gravity=.34;
  balls.forEach(ball=>{
   ball.vy=Math.min(ball.vy+gravity,9);ball.y+=ball.vy;
   const r=fruits[ball.level].r;
   if(ball.x<r){ball.x=r;}if(ball.x>width-r)ball.x=width-r;
   if(ball.y>height-r){ball.y=height-r;ball.vy*=-.2;if(Math.abs(ball.vy)<.7)ball.vy=0;}
  });
  const removed=new Set(),merged=[];
  for(let pass=0;pass<2;pass++){
   for(let i=0;i<balls.length;i++){
    const a=balls[i];if(removed.has(a))continue;
    for(let j=i+1;j<balls.length;j++){
     const b=balls[j];if(removed.has(b))continue;
     const dx=b.x-a.x,dy=b.y-a.y,distance=Math.hypot(dx,dy),minDistance=fruits[a.level].r+fruits[b.level].r;
     if(distance>=minDistance)continue;
     if(a.level===b.level&&a.level<fruits.length-1){
      removed.add(a);removed.add(b);
      const level=a.level+1;score+=level*10;
      merged.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,vy:-1.5,level,highSince:0});
      break;
     }
     const nx=distance?dx/distance:1,ny=distance?dy/distance:0,overlap=(minDistance-distance)/2;
     a.x-=nx*overlap;a.y-=ny*overlap;b.x+=nx*overlap;b.y+=ny*overlap;
     if(ny<0){a.vy=Math.min(a.vy,0);b.vy=Math.max(0,b.vy);}
    }
   }
  }
  if(removed.size)balls=balls.filter(ball=>!removed.has(ball));
  balls.push(...merged);
  for(const ball of balls){
   if(ball.y-fruits[ball.level].r<102&&Math.abs(ball.vy)<.5){
    if(!ball.highSince)ball.highSince=Date.now();
    else if(Date.now()-ball.highSince>1200)gameOver=true;
   }else ball.highSince=0;
  }
  if(gameOver)stopMiniGame();
  draw();
 };
 const updatePointer=event=>{
  const rect=gameCanvas.getBoundingClientRect();
  dropX=clampX((event.clientX-rect.left)*width/rect.width,fruitLevel);
 };
 gameCanvas.addEventListener('pointermove',updatePointer);
 gameCanvas.addEventListener('pointerdown',event=>{event.preventDefault();updatePointer(event);drop();});
 $('left').onclick=()=>{dropX=clampX(dropX-28,fruitLevel);draw();};
 $('right').onclick=()=>{dropX=clampX(dropX+28,fruitLevel);draw();};
 $('drop').onclick=drop;
 $('again').onclick=reset;
 act=k=>{if(k==='l')dropX=clampX(dropX-28,fruitLevel);if(k==='r')dropX=clampX(dropX+28,fruitLevel);if(k==='f'||k==='d')drop();draw();};
 reset();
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
for(const [name,f] of [['シューティング',()=>falling(true)],['掲示板',board],['障害物よけ',()=>falling(false)],['カラフルテトリス',tetris],['スイカゲーム',suika],['神経衰弱',memory]]){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>{stopMiniGame();act=()=>{};f();};$('menu').append(b);
}
