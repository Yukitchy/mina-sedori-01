// 全案共通: 在庫データ・利益計算・出品下書き・絞り込み・詳細の開閉・撮って登録シート。
// 各案は S.start({head,list,detail}) で「描き方」だけ渡す。
const S=(()=>{
const RATE=150;                       // ponytail: 為替は固定値。本実装で日次レートに差し替え
const FEE={ebay:.13,mer:.10};
const CH={ebay:'eBay',mer:'メルカリ'};
const ST={stock:'在庫',listed:'出品中',sold:'売却済'};
// 1号だけ実データ（2026-12-07 Muse実測）。2号以降は見た目確認用のサンプル値
const I=[
{id:1,real:1,img:'gb',name:'ポケットモンスター 緑',en:'Pokemon Green Version',hw:'ゲームボーイ',model:'DMG-APBJ-JPN',cond:'状態良好・動作未確認',acc:['箱','取説','タウンマップ'],cost:9900,src:'トレファク',date:'2026-12-07',st:'stock',
 ship:{ebay:2000,mer:230},mk:{ebay:{med:120,lo:100,hi:169,n:'完品の典型価格',days:null},mer:{med:14000,lo:13000,hi:15000,n:'完品の成約',days:null},pc:null},
 memo:'初期ロット（刻印00・バーコード大）は別格の高値。箱の裏と刻印を撮って確認する'},
{id:2,img:'gbc',name:'ゼルダの伝説 夢をみる島DX',en:"Zelda Link's Awakening DX",hw:'ゲームボーイカラー',model:'CGB-AZLJ-JPN',cond:'状態良好・動作確認済',acc:['箱','取説'],cost:3300,src:'ブックオフ',date:'2026-12-03',st:'listed',lch:'ebay',
 ship:{ebay:2000,mer:230},mk:{ebay:{med:55,lo:40,hi:75,days:9},mer:{med:4800,lo:4000,hi:5800,days:5},pc:{med:38}}},
{id:3,img:'pocket',name:'ゲームボーイポケット 本体 シルバー',en:'Game Boy Pocket Console Silver',hw:'本体',model:'MGB-001',cond:'小傷あり・動作確認済',acc:['本体のみ'],cost:4400,src:'ハードオフ',date:'2026-12-01',st:'stock',
 ship:{ebay:2600,mer:750},mk:{ebay:{med:70,lo:55,hi:95,days:6},mer:{med:6500,lo:5500,hi:7800,days:3},pc:{med:62}}},
{id:4,img:'sfc',name:'ロックマンX',en:'Mega Man X',hw:'スーパーファミコン',model:'SHVC-RX',cond:'状態良好・動作確認済',acc:['箱','取説'],cost:2200,src:'駿河屋',date:'2026-11-24',st:'sold',sold:{ch:'mer',price:4200},
 ship:{ebay:2600,mer:230},mk:{ebay:{med:60,lo:45,hi:80,days:12},mer:{med:3900,lo:3200,hi:4600,days:4},pc:{med:52}}},
{id:5,img:'egg',name:'たまごっち 初代 白',en:'Tamagotchi 1996 Original White',hw:'玩具',model:'1996年版',cond:'電池蓋に擦れ・動作確認済',acc:['本体のみ'],cost:1650,src:'トレファク',date:'2026-11-30',st:'stock',
 ship:{ebay:2000,mer:230},mk:{ebay:{med:45,lo:30,hi:60,days:14},mer:{med:3000,lo:2400,hi:3600,days:6},pc:null}},
{id:6,img:'disk',name:'ディスクシステム 本体',en:'Famicom Disk System',hw:'本体',model:'HVC-022',cond:'ベルト交換済・動作確認済',acc:['本体','RAMアダプタ'],cost:3850,src:'ハードオフ',date:'2026-11-20',st:'listed',lch:'mer',
 ship:{ebay:3500,mer:1050},mk:{ebay:{med:65,lo:50,hi:90,days:15},mer:{med:5500,lo:4500,hi:6800,days:7},pc:{med:70}}},
{id:7,img:'pad',name:'NINTENDO64 コントローラー グレー',en:'Nintendo 64 Controller Gray',hw:'周辺機器',model:'NUS-005',cond:'スティック良好',acc:['本体のみ'],cost:880,src:'ブックオフ',date:'2026-11-18',st:'sold',sold:{ch:'ebay',price:22},
 ship:{ebay:2000,mer:750},mk:{ebay:{med:18,lo:12,hi:26,days:8},mer:{med:1500,lo:1100,hi:2000,days:3},pc:{med:17}}},
];
// 商品写真の代わりの線画（本実装では撮った写真）
const IMG={
gb:'<rect x="15" y="5" width="34" height="54" rx="2"/><path d="M15 12h34"/><rect x="21" y="17" width="22" height="22" rx="1"/><path d="M27 28l4 4 6-8"/><path d="M21 48h22M21 53h14"/>',
gbc:'<rect x="15" y="5" width="34" height="54" rx="2"/><path d="M15 12h34"/><rect x="21" y="17" width="22" height="22" rx="1"/><circle cx="32" cy="28" r="6"/><path d="M21 48h22"/>',
pocket:'<rect x="14" y="4" width="36" height="56" rx="3"/><rect x="19" y="9" width="26" height="22" rx="1"/><path d="M20 42h8M24 38v8"/><circle cx="39" cy="44" r="2.5"/><circle cx="45" cy="40" r="2.5"/><path d="M26 54h4M34 54h4"/>',
sfc:'<path d="M8 16h48v30H8z"/><path d="M8 22h48"/><rect x="16" y="27" width="32" height="14" rx="1"/><path d="M12 46v6h40v-6"/>',
egg:'<path d="M32 5c13 0 21 15 21 30s-9 24-21 24-21-9-21-24S19 5 32 5z"/><rect x="22" y="20" width="20" height="16" rx="2"/><circle cx="25" cy="46" r="2.5"/><circle cx="32" cy="49" r="2.5"/><circle cx="39" cy="46" r="2.5"/>',
disk:'<rect x="6" y="18" width="52" height="32" rx="2"/><path d="M14 24h22v4H14z"/><path d="M6 42h52"/><circle cx="50" cy="26" r="2"/>',
pad:'<path d="M10 22h44l4 12-6 4-8-6-6 22h-12l-6-22-8 6-6-4z"/><circle cx="32" cy="30" r="4"/><path d="M15 28h6M18 25v6"/><circle cx="45" cy="27" r="1.6"/><circle cx="49" cy="30" r="1.6"/>'};
const pic=k=>`<svg class="pic" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IMG[k]||IMG.gb}</svg>`;
const yen=n=>(n<0?'−':'')+'¥'+Math.abs(Math.round(n)).toLocaleString('ja-JP');
const sgn=n=>(n>=0?'+':'')+yen(n);
const usd=n=>'$'+n;
// 1チャネルの手取り = 売値 − 手数料 − 送料 − 仕入れ値
function net(it,ch,raw){const y=raw*(ch==='ebay'?RATE:1),fee=Math.round(y*FEE[ch]),ship=it.ship[ch];return{price:y,fee,ship,profit:y-fee-ship-it.cost}}
function calc(it){
 const r={};for(const ch of ['ebay','mer']){const m=it.mk[ch];if(!m)continue;
  r[ch]={...net(it,ch,m.med),lo:net(it,ch,m.lo).profit,hi:net(it,ch,m.hi).profit,m,
   rec:ch==='ebay'?Math.round(m.med*(/未確認/.test(it.cond)?.95:1))+'.00':Math.round(m.med*(/未確認/.test(it.cond)?.95:1)/100)*100}}
 r.best=!r.mer||(r.ebay&&r.ebay.profit>r.mer.profit)?'ebay':'mer';
 r.exp=it.sold?net(it,it.sold.ch,it.sold.price).profit:r[it.st==='listed'?it.lch:r.best].profit;
 return r}
function drafts(it,c){
 const untested=/未確認/.test(it.cond),accEn=it.acc.filter(a=>a!=='本体のみ').map(a=>({箱:'Box',取説:'Manual',タウンマップ:'Town Map',本体:'Console',RAMアダプタ:'RAM Adapter'}[a]||a));
 const et=`${it.en} ${it.model} ${accEn.length>=2?'CIB '+accEn.join(' '):accEn.join(' ')} Japan${untested?' Untested':''}`.replace(/\s+/g,' ').slice(0,80);
 const ed=`${it.en} (${it.hw==='ゲームボーイ'?'Game Boy':it.hw==='ゲームボーイカラー'?'Game Boy Color':it.hw==='スーパーファミコン'?'Super Famicom':''}) - Japanese version, model ${it.model}.\nIncluded: ${accEn.join(', ')||'Item only'}.\nCondition: ${untested?'Good. Not tested - sold as is.':'Tested and working.'}\nShips from Japan with tracking.`;
 const mt=`${it.name} ${it.hw!=='本体'&&it.hw!=='玩具'&&it.hw!=='周辺機器'?it.hw+' ':''}${it.acc.filter(a=>a!=='本体のみ').join('・')}${it.acc.length>1?'付き':''} ${untested?'動作未確認':''}`.trim().slice(0,40);
 const md=`${it.name}（${it.model}）です。\n付属品：${it.acc.join('・')}\n状態：${it.cond}${untested?'。動作は確認していないため、ジャンク扱いでお願いします':''}\n写真に写っているものがすべてです。`;
 return{ebay:{t:et,d:ed,p:c.ebay?usd(c.ebay.rec):''},mer:{t:mt,d:md,p:c.mer?yen(c.mer.rec):''}}}
// 詳細の部品。並べ方は各案が決める
function parts(it){const c=calc(it),d=drafts(it,c);
 const src=it.real?'<span class="src real">2026-12-07 実測</span>':'<span class="src">サンプル値</span>';
 const days=m=>m.days?`売れるまで 約${m.days}日`:'売れるまでの日数 未計測';
 return{c,d,src,
  photo:`<div class="ph">${pic(it.img)}</div>`,
  title:`<h2 class="nm">${it.name}</h2><p class="md num">${it.hw} ／ ${it.model}</p>`,
  spec:`<dl class="spec"><dt>状態</dt><dd>${it.cond}</dd><dt>付属品</dt><dd>${it.acc.join('・')}</dd><dt>仕入れ</dt><dd class="num">${yen(it.cost)}（${it.src}・${it.date}）</dd></dl>`,
  market:`<table class="mkt num"><thead><tr><th></th><th>中央値</th><th>レンジ</th></tr></thead><tbody>${['ebay','mer'].map(ch=>{const m=it.mk[ch];return m?`<tr><th>${CH[ch]}${m.n?`<small>${m.n}</small>`:''}</th><td>${ch==='ebay'?usd(m.med)+'<small>'+yen(m.med*RATE)+'</small>':yen(m.med)}</td><td>${ch==='ebay'?usd(m.lo)+'〜'+usd(m.hi):yen(m.lo)+'〜'+yen(m.hi)}<small>${days(m)}</small></td></tr>`:''}).join('')}<tr><th>PriceCharting</th><td>${it.mk.pc?usd(it.mk.pc.med):'未計測'}</td><td></td></tr></tbody></table>`,
  profit:['ebay','mer'].filter(ch=>c[ch]).map(ch=>({ch,name:CH[ch],best:c.best===ch,...c[ch]})),
  memo:it.memo?`<p class="memo">${it.memo}</p>`:'',
  draft:`<div class="dr"><div class="drt" role="tablist">${['ebay','mer'].map((ch,i)=>`<button role="tab" data-dr="${ch}" aria-selected="${i===0}">${CH[ch]}${ch==='ebay'?'（英語）':'（日本語）'}</button>`).join('')}</div>${['ebay','mer'].map((ch,i)=>`<div class="drb" data-drb="${ch}"${i?' hidden':''}><p class="drl">タイトル</p><p class="drv">${d[ch].t}</p><p class="drl">説明文</p><p class="drv pre">${d[ch].d}</p><p class="drl">推奨価格</p><p class="drv num">${d[ch].p}</p><button class="cp" data-cp="${ch}">${ch==='mer'?'まとめてコピー（メルカリに貼る）':'eBayに下書きを送る'}</button></div>`).join('')}</div>`,
  status:`<div class="sts" role="group" aria-label="ステータス">${Object.entries(ST).map(([k,t])=>`<button data-set="${k}" aria-pressed="${it.st===k}">${t}</button>`).join('')}</div>`}}
const $=s=>document.querySelector(s);
const st={f:'all',open:0};
let V;
function sum(){const a=I.filter(i=>i.st!=='sold'),s=I.filter(i=>i.st==='sold');
 return{n:a.length,cost:a.reduce((t,i)=>t+i.cost,0),exp:a.reduce((t,i)=>t+calc(i).exp,0),sold:s.length,got:s.reduce((t,i)=>t+calc(i).exp,0),
  cnt:{all:I.length,stock:I.filter(i=>i.st==='stock').length,listed:I.filter(i=>i.st==='listed').length,sold:s.length}}}
function draw(){const L=st.f==='all'?I:I.filter(i=>i.st===st.f);
 $('#head').innerHTML=V.head(sum());
 $('#list').innerHTML=L.length?V.list(L):'<p class="empty">この中には商品がありません</p>';
 document.querySelectorAll('#flt button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.f===st.f));
 document.querySelectorAll('[data-id]').forEach(e=>e.setAttribute('aria-current',+e.dataset.id===st.open));
 const it=I.find(i=>i.id===st.open);document.body.classList.toggle('open',!!it);$('#dt').innerHTML=it?V.detail(it,parts(it)):(V.blank||'')}
function filters(){const c=sum().cnt;return`<div id="flt" class="flt" role="group" aria-label="ステータス">${[['all','すべて'],...Object.entries(ST)].map(([k,t])=>`<button data-f="${k}">${t}<span class="num">${c[k]}</span></button>`).join('')}</div>`}
function sheet(){document.body.insertAdjacentHTML('beforeend',`<dialog id="add"><form id="addf" method="dialog"><div class="grab"></div><h2 id="addh">撮って在庫に登録</h2>
<label class="shot"><input type="file" accept="image/*" capture="environment" name="ph"><span id="shotv">${pic('gb')}<b>商品を撮る／写真を選ぶ</b><small>箱・裏面・型番の3枚まで</small></span></label>
<p class="rec" id="rec" hidden>写真から読み取った内容です。違っていたら直してください。</p>
<label class="f"><span>商品名</span><input class="fi" name="name" placeholder="例：ポケットモンスター 緑"></label>
<div class="f2"><label class="f"><span>型番</span><input class="fi" name="model" placeholder="DMG-APBJ-JPN"></label><label class="f"><span>仕入れ値</span><span class="yen"><i>¥</i><input class="fi num" name="cost" inputmode="numeric" placeholder="9,900"></span></label></div>
<label class="f"><span>仕入れ先</span><input class="fi" name="src" placeholder="トレファク"></label>
<p class="err" id="err"></p><div class="act"><button class="cancel" value="x" formnovalidate>やめる</button><button class="go" id="go" value="ok">登録して相場を調べる</button></div></form></dialog>`);
 const d=$('#add'),f=$('#addf');
 f.ph.onchange=()=>{const x=f.ph.files[0];if(!x)return;$('#shotv').innerHTML=`<img src="${URL.createObjectURL(x)}" alt="撮った写真">`;$('#rec').hidden=false;
  // ponytail: 画像認識は仮。本実装でVision APIに置き換え
  if(!f.name.value){f.name.value='ポケットモンスター 緑';f.model.value='DMG-APBJ-JPN'}};
 f.cost.oninput=()=>{const n=f.cost.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\D/g,'');f.cost.value=n?(+n).toLocaleString('ja-JP'):''};
 $('#go').onclick=e=>{const n=f.name.value.trim(),cost=+f.cost.value.replace(/\D/g,'');
  if(!n||!cost){e.preventDefault();$('#err').textContent=!n?'商品名を入れてください':'仕入れ値を入れてください';return}
  I.unshift({id:Date.now()%1e6,img:'gb',name:n,en:n,hw:'',model:f.model.value||'型番なし',cond:'未入力',acc:['未入力'],cost,src:f.src.value||'未入力',date:'2026-12-07',st:'stock',ship:{ebay:2000,mer:230},mk:{ebay:null,mer:null,pc:null},fresh:1});
  st.f='all';draw()};
 d.onclose=()=>{f.reset();$('#err').textContent='';$('#rec').hidden=true;$('#shotv').innerHTML=`${pic('gb')}<b>商品を撮る／写真を選ぶ</b><small>箱・裏面・型番の3枚まで</small>`};
 d.onclick=e=>{if(e.target===d)d.close()}}
function start(v){V=v;
 document.body.insertAdjacentHTML('afterbegin',`<header id="head"></header>${v.noFilter?'':filters()}<main id="wrap"><div id="list"></div><aside id="dt" aria-live="polite"></aside></main><button class="cam" id="cam" aria-label="撮って登録"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg><span>撮って登録</span></button>`);
 sheet();
 document.addEventListener('click',e=>{const t=e.target;
  const f=t.closest('#flt button');if(f){st.f=f.dataset.f;draw();return}
  const s=t.closest('[data-set]');if(s){const it=I.find(i=>i.id===st.open);it.st=s.dataset.set;if(it.st==='listed'&&!it.lch)it.lch=calc(it).best;if(it.st==='sold'&&!it.sold){const c=calc(it);it.sold={ch:it.lch||c.best,price:c[it.lch||c.best].m.med}}if(it.st!=='sold')delete it.sold;draw();return}
  const r=t.closest('[data-dr]');if(r){r.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b===r));document.querySelectorAll('[data-drb]').forEach(b=>b.hidden=b.dataset.drb!==r.dataset.dr);return}
  const c=t.closest('[data-cp]');if(c){const b=c.parentNode;navigator.clipboard?.writeText([...b.querySelectorAll('.drv')].map(x=>x.textContent).join('\n\n'));c.textContent=c.dataset.cp==='mer'?'コピーしました':'下書きを送りました（デモ）';return}
  if(t.closest('[data-close]')){st.open=0;draw();return}
  const it=t.closest('[data-id]');if(it){const id=+it.dataset.id;const m=I.find(i=>i.id===id);if(!m.mk.ebay&&!m.mk.mer)return;st.open=id;draw();if(innerWidth<v.paneAt)scrollTo(0,0);return}
  if(t.closest('#cam'))$('#add').showModal()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&st.open&&!$('#add').open){st.open=0;draw()}});
 const q=new URLSearchParams(location.search);if(q.has('d'))st.open=+q.get('d')||1;if(q.has('f'))st.f=q.get('f');
 draw();if(q.has('add'))$('#add').showModal()}
return{start,I,yen,sgn,usd,pic,calc,ST,CH,RATE,sum}})();
