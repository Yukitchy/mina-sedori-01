// 全案共通データ。1件目だけ実データ（2026-12-07 Muse調べ）。2〜5件目は画面確認用のサンプル値
const RATE=150; // 円/ドル（仮）
const FEE={ebay:{rate:.13,ship:2500,label:'eBay'},merc:{rate:.10,ship:520,label:'メルカリ'}}; // 送料は目安（仮）
const ITEMS=[
{id:1,real:true,name:'ポケットモンスター 緑',hw:'ゲームボーイ',code:'DMG-APBJ-JPN',cond:'状態良好・動作未確認',acc:['箱','取説','タウンマップ'],cost:9900,shop:'トレファク',date:'2026-12-07',status:'在庫',col:'#3E8E5A',
 ebay:{med:120,lo:100,hi:169,n:'完品の典型'},merc:{med:14000,lo:13000,hi:15000,n:'完品の成約'},pc:null,days:{ebay:'未計測',merc:'未計測'},
 note:'初期ロット（刻印00・バーコード大）は別格で高値。出品前に刻印を確認',
 draft:{ebay:'Pokemon Green Game Boy DMG-APBJ-JPN Japan CIB Box Manual Town Map Untested',merc:'ポケットモンスター 緑 ゲームボーイ 箱・説明書・タウンマップ付き 動作未確認'}},
{id:2,name:'ゲームボーイポケット 本体 シルバー',hw:'ゲームボーイ',code:'MGB-001',cond:'動作確認済・小傷あり',acc:['本体のみ'],cost:3300,shop:'ブックオフ',date:'2026-12-01',status:'出品中',col:'#8A9099',
 ebay:{med:65,lo:50,hi:90},merc:{med:5500,lo:4500,hi:6500},pc:{usd:58},days:{ebay:'約10日',merc:'約4日'},draft:{ebay:'Nintendo Game Boy Pocket Silver MGB-001 Console Tested Working Japan',merc:'ゲームボーイポケット シルバー 本体 動作確認済み'}},
{id:3,name:'たまごっち 初代 白',hw:'玩具',code:'—',cond:'未使用に近い',acc:['箱','説明書'],cost:2200,shop:'ハードオフ',date:'2026-11-28',status:'在庫',col:'#D9A441',
 ebay:{med:55,lo:40,hi:80},merc:{med:4800,lo:3800,hi:5800},pc:null,days:{ebay:'約14日',merc:'約6日'},draft:{ebay:'Bandai Tamagotchi Original 1996 White CIB Japan',merc:'初代 たまごっち 白 箱・説明書付き'}},
{id:4,name:'MOTHER2 ギーグの逆襲',hw:'スーパーファミコン',code:'SHVC-MB',cond:'良好・動作確認済',acc:['箱','説明書'],cost:6600,shop:'駿河屋',date:'2026-11-20',status:'売却済',sold:{ch:'merc',price:9500},col:'#B84A3A',
 ebay:{med:95,lo:75,hi:130},merc:{med:9800,lo:8500,hi:11000},pc:{usd:88},days:{ebay:'約12日',merc:'約3日'},draft:{ebay:'Mother 2 Super Famicom SHVC-MB CIB Japan',merc:'MOTHER2 ギーグの逆襲 スーパーファミコン 箱説付き'}},
{id:5,name:'ロックマン2',hw:'ファミコン',code:'CAP-XR',cond:'ソフトのみ・端子清掃済',acc:['ソフトのみ'],cost:1100,shop:'ブックオフ',date:'2026-12-03',status:'在庫',col:'#3B6FB6',
 ebay:{med:30,lo:22,hi:45},merc:{med:2400,lo:1800,hi:3000},pc:{usd:26},days:{ebay:'約20日',merc:'約8日'},draft:{ebay:'Rockman 2 Famicom CAP-XR Cartridge Only Japan',merc:'ロックマン2 ファミコン ソフトのみ'}}
];
const yen=n=>(n<0?'−':'')+'¥'+Math.abs(Math.round(n)).toLocaleString('ja-JP');
const usd=n=>'$'+n;
function calc(it){const o={};
 for(const ch of ['ebay','merc']){const m=it[ch],g=ch=='ebay'?m.med*RATE:m.med,lo=ch=='ebay'?m.lo*RATE:m.lo,hi=ch=='ebay'?m.hi*RATE:m.hi,f=Math.round(g*FEE[ch].rate),s=FEE[ch].ship;
  o[ch]={gross:g,lo,hi,fee:f,ship:s,profit:g-f-s-it.cost,label:FEE[ch].label,days:it.days[ch]}}
 o.best=o.ebay.profit>=o.merc.profit?'ebay':'merc';return o}
function totals(){let stock=0,cost=0,exp=0,real=0;for(const it of ITEMS){const c=calc(it);if(it.status==='売却済'){const s=it.sold;real+=s.price-Math.round(s.price*FEE[s.ch].rate)-FEE[s.ch].ship-it.cost}else{stock++;cost+=it.cost;exp+=c[c.best].profit}}return{stock,cost,exp,real}}
// 写真の代わりの絵（実写真は登録時に差し替わる）
const art=(it)=>`<svg viewBox="0 0 100 100" role="img" aria-label="${it.name}の写真（仮）"><rect x="22" y="12" width="56" height="76" rx="3" fill="${it.col}"/><rect x="30" y="22" width="40" height="30" fill="#fff" opacity=".85"/><rect x="30" y="58" width="40" height="3" fill="#000" opacity=".25"/><rect x="30" y="64" width="26" height="3" fill="#000" opacity=".25"/></svg>`;
function pick(){const id=+(new URLSearchParams(location.search).get('id')||1);return ITEMS.find(i=>i.id===id)||ITEMS[0]}
function boot(L,D){const l=document.getElementById('list'),d=document.getElementById('detail');
 const draw=()=>{const it=pick();d.innerHTML=D(it,calc(it));l.querySelectorAll('[data-id]').forEach(a=>a.setAttribute('aria-current',+a.dataset.id===it.id))};
 l.innerHTML=L();draw();
 l.onclick=e=>{const a=e.target.closest('[data-id]');if(!a)return;e.preventDefault();history.replaceState(0,'','?id='+a.dataset.id);draw();if(innerWidth<900)d.scrollIntoView({behavior:'smooth'})};
 document.addEventListener('click',e=>{const b=e.target.closest('[data-copy]');if(!b)return;navigator.clipboard?.writeText(b.dataset.copy);const t=b.textContent;b.textContent='コピーしました';setTimeout(()=>b.textContent=t,1200)})}
const draftEN=(it,c)=>`${it.draft.ebay}\n\nCondition: ${it.real?'Good. Not tested.':'See photos.'}\nIncluded: ${it.acc.join(', ')}\nShips from Japan with tracking.`;
const draftJA=(it,c)=>`${it.draft.merc}\n\n状態：${it.cond}\n付属品：${it.acc.join('・')}\n${it.real?'動作は未確認のためジャンク扱いでお願いします。':''}`;
// 一覧に出す1つの数字。売却済は確定利益、それ以外は良い方の見込み利益
function head(it,c){if(it.sold){const s=it.sold;return{profit:s.price-Math.round(s.price*FEE[s.ch].rate)-FEE[s.ch].ship-it.cost,label:FEE[s.ch].label+'・確定',done:1}}return c[c.best]}
