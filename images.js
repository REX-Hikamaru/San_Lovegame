// 自分の画像はここに指定（パスは index.html からの相対パス）。
// s1〜s4 は会話中のサンの画像：1=図書館、2=カフェ、3=海辺、4=夏祭り。
// 表情キーは joy=喜び、smile=笑顔、sad=悲しみ、angry=怒り。
// 例: s1_joy は図書館で喜んでいるサン。会話で表示するキーだけ指定すればOK。
// normal1〜normal5 は健全版のエンディング画像、adult1〜adult5 はR18版のエンディング画像。
// エンディング番号: 1=結婚、2=別れ、3=乗り換え、4=男性との浮気、5=女性への恋。
const custom={
 s1_joy:'image/stage1_happy.jpg',
 s1_smile:'image/stage1_usually.jpg',
 s1_sad:'image/stage1_disappointed.jpg',
 s1_angry:'image/stage1_angry.jpg',

 s2_joy:'image/stage2_happy.jpg',
 s2_smile:'image/stage2_usually.jpg',
 s2_sad:'image/stage2_disappointed.jpg',
 s2_angry:'image/stage2_angry.jpg',

 s3_joy:'image/stage3_happy.jpg',
 s3_smile:'image/stage3_usually.jpg',
 s3_sad:'image/stage3_disappointed.jpg',
 s3_angry:'image/stage3_angry.jpg',

 s4_joy:'image/stage4_happy.jpg',
 s4_smile:'image/stage4_usually.jpg',
 s4_sad:'image/stage4_disappointed.jpg',
 s4_angry:'image/stage4_angry.jpg',

 normal1:'image/ending1.PNG',
 normal2:'image/ending2.PNG',
  normal3:'image/ending5.PNG',
normal4:'image/ending3.PNG',
normal5:'image/ending4.png',

 adult1:'image/ending1_R18.PNG',
 adult1_2:'image/ending1_R18_2.PNG',
 adult1_3:'image/ending1_R18_3.jpg',
 adult2:'image/ending2_R18.PNG',
 adult3:'image/ending5_R18.PNG',
 adult4:'image/ending3_R18.PNG',
 adult5:'image/ending4_R18.PNG'
};

// キーに登録した画像を使い、未登録キーは下の自動生成画像にする。
function art(key){
 if(custom[key])return custom[key];

 // 会話中の画像はシーン番号と表情から背景・表情を決める。
 let sky,face,label,ground='#453a52';
 if(key[0]==='s'){const [s,f]=key.slice(1).split('_');face=f;
  [sky,ground,label]=[['#9cc9e8','#8a6b4f','図書館'],['#e9c6a0','#6b4636','カフェ'],['#f28f7c','#386fa4','海辺'],['#1d1b4c','#2b2440','夏祭り']][s-1];}

 // エンディング画像はモードとエンディング番号で色・表情を決める。
 else{const n=+key.slice(-1),adult=key.startsWith('adult');
  sky=(adult?['#a8456f','#2f2a44','#6d2e5b','#1f2540','#59346b']:['#ff9ebb','#8d99ae','#ffc971','#4a5a7a','#b8a1e3'])[n-1];
  face=['joy','sad','smile','angry','smile'][n-1];label=`エンディング${n}`;}

 // SVGの目・口の形を表情キーから選択。
 const [eye,mouth]={joy:['M352 232q14-18 28 0M420 232q14-18 28 0','M376 270q24 34 48 0z'],smile:['M366 225v14M434 225v14','M378 274q22 18 44 0'],
  sad:['M354 232q12 10 26 0M420 232q14 10 26 0','M380 284q20-18 40 0'],angry:['M350 212l32 12M450 212l-32 12M366 232v10M434 232v10','M382 280h36']}[face];

 // 生成したSVGを画像として返す。
 return 'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">
<rect width="800" height="500" fill="${sky}"/><rect y="370" width="800" height="130" fill="${ground}"/>
<path d="M300 500q0-170 100-170t100 170z" fill="#3d5a80"/><path d="M300 340q-20-230 100-230t100 230z" fill="#4a2f35"/>
<ellipse cx="400" cy="235" rx="75" ry="88" fill="#ffe0cc"/><path d="M322 225q0-105 78-105t80 105q-60-10-90-65-20 50-68 65z" fill="#4a2f35"/>
<path d="${eye}${mouth}" stroke="#32202a" stroke-width="5" fill="none"/><text x="24" y="44" font-size="28" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${label}</text></svg>`);
}
