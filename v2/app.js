// 第2弾 全案共通: 5画面と下メニューの切り替え。各案は下メニューのCSSだけ持つ
(()=>{
const IC={research:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
stock:'<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
add:'<path d="M12 5v14M5 12h14"/>',
sell:'<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
set:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const TABS=[['research','調査'],['stock','在庫'],['add','追加'],['sell','販売'],['set','設定']];
const REAL=ITEMS[0];
const S={tab:(location.hash.slice(1)||'stock'),open:1,seg:'出品中',pre:0,flash:''};
if(!TABS.some(t=>t[0]===S.tab))S.tab='stock';
const $=s=>document.querySelector(s);
const has=it=>!!it.ebay;
const best=it=>{const c=calc(it);return c[c.best]};
const pct=ch=>Math.round(FEE[ch].rate*100)+'%';
function sums(){const o={n:0,cost:0,exp:0,real:0,listed:0};
 for(const it of ITEMS){if(it.status==='売却済'){o.real+=head(it,calc(it)).profit;continue}
  if(it.status==='出品中')o.listed++;else{o.n++;o.cost+=it.cost}if(has(it))o.exp+=best(it).profit}return o}
const row=it=>{const h=has(it)?head(it,calc(it)):null;
 return `<button class="r" data-open="${it.id}" aria-current="${S.open===it.id}"><div class="ph">${art(it)}</div><div><b>${it.name}</b><p>${it.shop}・${it.date.slice(5).replace('-','/')}</p></div><div class="v${h?'':' pend'}">${h?yen(h.profit):'調査中'}<small>${h?h.label:'相場まだ'}</small></div></button>`};
function receipt(it){
 if(!has(it))return `<div class="rc"><h2>${it.name}</h2><p class="sub">仕入れ ${yen(it.cost)}・${it.shop}</p><div class="hr"></div><p class="note">相場はまだ調べていません。</p><button class="btn" data-go="research">調査タブで相場を見る</button></div>`;
 const c=calc(it);
 return `<div class="rc"><h2>${it.name}</h2><p class="sub">${it.code}　${it.cond}<br>${it.acc.join('・')}　${it.real?'2026-12-07 実測':'サンプル値'}</p>
<div class="ln"><span>仕入れ ${it.shop} ${it.date}</span><b>${yen(it.cost)}</b></div>
${['ebay','merc'].map(ch=>{const x=c[ch];return `<div class="hr"></div><p class="sec">${x.label.toUpperCase()}${c.best==ch?'　★おすすめ':''}</p>
<div class="ln"><span>相場 ${ch=='ebay'?usd(it.ebay.med)+'（'+usd(it.ebay.lo)+'〜'+usd(it.ebay.hi)+'）':'（'+yen(it.merc.lo)+'〜'+yen(it.merc.hi)+'）'}</span><b>${yen(x.gross)}</b></div>
<div class="ln"><span>手数料 ${pct(ch)}</span><b>${yen(-x.fee)}</b></div><div class="ln"><span>送料目安</span><b>${yen(-x.ship)}</b></div><div class="ln"><span>仕入れ</span><b>${yen(-it.cost)}</b></div>
<div class="tot ${c.best==ch?'best':''}"><span>利益</span><b>${yen(x.profit)}</b></div><div class="ln"><span>売れるまで</span><span>${x.days}</span></div>`}).join('')}
${it.note?`<div class="hr"></div><p class="note">${it.note}</p>`:''}
${it.draft?`<div class="dr"><button data-copy="${draftEN(it)}">eBay用をコピー</button><button data-copy="${draftJA(it)}">メルカリ用をコピー</button></div>`:''}
${it.status==='在庫'?`<button class="btn" data-mv="出品中">出品した → 販売へ</button>`:it.status==='出品中'?`<button class="btn" data-mv="売却済">売れた → 売却済へ</button>`:''}</div>`}
const V={
research(){const it=REAL,c=calc(it);
 return `<div class="one"><form class="srch" data-search><input name="q" value="ポケモン 緑 DMG-APBJ-JPN" aria-label="商品名か型番で調べる"><button>調べる</button></form>
<div class="rc"><h2>相場調査</h2><p class="sub">${it.name}（${it.hw}）${it.code}<br>${it.acc.join('・')}付き　2026-12-07 実測</p>
<p class="sec">売れている値段</p>
<div class="ln"><span>eBay ${usd(it.ebay.med)}（${usd(it.ebay.lo)}〜${usd(it.ebay.hi)}）</span><b>${yen(c.ebay.gross)}</b></div>
<div class="ln"><span>メルカリ（${yen(it.merc.lo)}〜${yen(it.merc.hi)}）</span><b>${yen(c.merc.gross)}</b></div>
<div class="ln"><span>PriceCharting</span><b>未取得</b></div>
${['ebay','merc'].map(ch=>{const x=c[ch];return `<div class="hr"></div><p class="sec">${x.label}で売るなら</p>
<div class="ln"><span>相場</span><b>${yen(x.gross)}</b></div><div class="ln"><span>手数料 ${pct(ch)}</span><b>${yen(-x.fee)}</b></div><div class="ln"><span>送料目安</span><b>${yen(-x.ship)}</b></div>
<div class="tot"><span>ここまでなら買える</span><b>${yen(x.gross-x.fee-x.ship)}</b></div>`}).join('')}
<div class="hr dbl"></div><div class="ln"><span>店頭の値段（${it.shop}）</span><b>${yen(it.cost)}</b></div>
<div class="tot best"><span>買えば利益（${c[c.best].label}）</span><b>${yen(c[c.best].profit)}</b></div>
<button class="btn" data-go="add" data-pre="1">この値段で仕入れる → 追加へ</button></div></div>`},
stock(){const L=ITEMS.filter(i=>i.status==='在庫');const it=L.find(i=>i.id===S.open)||L[0];if(it)S.open=it.id;
 return `${S.flash?`<p class="flash">${S.flash}</p>`:''}<div class="app"><section><p class="cap">在庫 <span class="n">${L.length}</span>点・仕入れ <span class="n">${yen(L.reduce((t,i)=>t+i.cost,0))}</span></p><p class="sample">1件目だけ実データ。2件目以降は画面確認用のサンプル値</p>${L.length?L.map(row).join(''):'<p class="empty">在庫はありません</p>'}</section><section id="detail">${it?receipt(it):''}</section></div>`},
add(){const p=S.pre?REAL:null;
 return `<div class="one"><form class="rc" data-add novalidate><h2>仕入れ伝票</h2><p class="sub">買ったものを在庫に入れる</p>
<label class="shot"><input type="file" accept="image/*" capture="environment" name="ph"><span id="shotv">${ico('add')}</span><b>写真を撮る／選ぶ</b></label>
<label class="f"><span>商品名</span><input name="name" value="${p?p.name:''}" placeholder="例：ポケットモンスター 緑"></label>
<label class="f"><span>型番</span><input name="code" value="${p?p.code:''}" placeholder="DMG-APBJ-JPN"></label>
<div class="f2"><label class="f"><span>仕入れ値</span><input name="cost" inputmode="numeric" value="${p?p.cost.toLocaleString('ja-JP'):''}" placeholder="¥9,900"></label><label class="f"><span>仕入れ先</span><input name="shop" value="${p?p.shop:''}" placeholder="トレファク"></label></div>
<label class="f"><span>買った日</span><input type="date" name="date" value="2026-12-07"></label>
<p class="err" id="err"></p><button class="btn" id="go">在庫に入れる</button></form></div>`},
sell(){const L=ITEMS.filter(i=>i.status===S.seg),it=L.find(i=>i.id===S.open),s=sums();
 const pend=ITEMS.filter(i=>i.status==='出品中').reduce((t,i)=>t+best(i).profit,0);
 return `<div class="app"><section><div class="seg" role="tablist">${['出品中','売却済'].map(k=>`<button role="tab" data-seg="${k}" aria-selected="${S.seg===k}">${k}<span>${ITEMS.filter(i=>i.status===k).length}</span></button>`).join('')}</div>
<div class="rc"><div class="ln"><span>確定した利益</span><b>${yen(s.real)}</b></div><div class="ln"><span>出品中がぜんぶ売れたら</span><b>${yen(pend)}</b></div></div>
${L.length?L.map(row).join(''):'<p class="empty">まだありません</p>'}</section><section id="detail">${it?receipt(it):''}</section></div>`},
set(){return `<div class="one"><div class="rc"><h2>設定</h2><p class="sub">利益の計算に使う数字</p>
<p class="sec">為替</p><div class="ln"><span>1ドル</span><b>¥${RATE}</b></div>
<div class="hr"></div><p class="sec">手数料</p><div class="ln"><span>eBay</span><b>${pct('ebay')}</b></div><div class="ln"><span>メルカリ</span><b>${pct('merc')}</b></div>
<div class="hr"></div><p class="sec">送料の目安</p><div class="ln"><span>eBay（海外発送）</span><b>${yen(FEE.ebay.ship)}</b></div><div class="ln"><span>メルカリ</span><b>${yen(FEE.merc.ship)}</b></div>
<div class="hr"></div><p class="sec">お知らせ</p><label class="tg"><span>出品から14日売れなかったら知らせる</span><input type="checkbox" checked></label><label class="tg"><span>相場が10%以上動いたら知らせる</span><input type="checkbox"></label>
<div class="hr"></div><p class="note">数字はすべて仮の値。本実装で毎日更新する</p></div></div>`}};
function render(){const s=sums(),T=TABS.find(t=>t[0]===S.tab);document.body.dataset.tab=S.tab;
 $('#top').innerHTML=`<div class="wrap"><div><span class="brand">うりどき</span><h1>${T[1]}</h1></div><p>見込み利益<b>${yen(s.exp)}</b></p></div>`;
 const sc=$('#scr');sc.innerHTML=`<div class="wrap">${V[S.tab]()}</div>`;sc.classList.remove('in');void sc.offsetWidth;sc.classList.add('in');
 $('#strip').innerHTML=`<span>在庫 <b>${s.n}</b>点</span><span>見込み <b>${yen(s.exp)}</b></span><span>出品中 <b>${s.listed}</b></span><span>確定 <b>${yen(s.real)}</b></span>`;
 $('#nav').innerHTML=TABS.map(([k,l])=>{const n=k==='stock'?s.n:k==='sell'?s.listed:null;
  return `<button data-tab="${k}" class="t-${k}"${S.tab===k?' aria-current="page"':''}><i>${ico(k)}</i><span>${l}</span>${n!=null?`<em class="bd" aria-label="${n}件">${n}</em>`:''}</button>`}).join('');
 S.flash=''}
function go(k){S.tab=k;history.replaceState(null,'','#'+k);render();scrollTo(0,0)}
document.body.insertAdjacentHTML('afterbegin','<header id="top"></header><main id="scr"></main><div id="strip"></div><nav id="nav" aria-label="メインメニュー"></nav>');
document.addEventListener('click',e=>{const t=e.target;
 const tb=t.closest('#nav [data-tab]');if(tb){if(tb.dataset.tab==='add')S.pre=0;go(tb.dataset.tab);return}
 const g=t.closest('[data-go]');if(g){S.pre=+(g.dataset.pre||0);go(g.dataset.go);return}
 const o=t.closest('[data-open]');if(o){S.open=+o.dataset.open;render();if(innerWidth<900)$('#detail').scrollIntoView({behavior:'smooth'});return}
 const sg=t.closest('[data-seg]');if(sg){S.seg=sg.dataset.seg;render();return}
 const mv=t.closest('[data-mv]');if(mv){const it=ITEMS.find(i=>i.id===S.open),c=calc(it);it.status=mv.dataset.mv;
  if(it.status==='売却済')it.sold={ch:c.best,price:c[c.best].gross};S.seg=it.status;go('sell');return}
 const cp=t.closest('[data-copy]');if(cp){navigator.clipboard?.writeText(cp.dataset.copy);const x=cp.textContent;cp.textContent='コピーしました';setTimeout(()=>cp.textContent=x,1200)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
 if(f.matches('[data-search]'))return;
 const n=f.name.value.trim(),cost=+f.cost.value.replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\D/g,'');
 if(!n||!cost){$('#err').textContent=!n?'商品名を入れてください':'仕入れ値を入れてください';return}
 const p=S.pre?REAL:{};const id=Date.now()%1e6;
 ITEMS.unshift({...p,id,real:!!S.pre,name:n,code:f.code.value||'型番なし',cost,shop:f.shop.value||'未入力',date:f.date.value||'2026-12-07',status:'在庫',col:'#8A9099',cond:p.cond||'未入力',acc:p.acc||['未入力'],note:''});
 S.open=id;S.pre=0;S.flash=`「${n}」を在庫に入れました`;go('stock')});
document.addEventListener('change',e=>{if(e.target.name==='ph'&&e.target.files[0])$('#shotv').innerHTML=`<img src="${URL.createObjectURL(e.target.files[0])}" alt="撮った写真">`});
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(TABS.some(t=>t[0]===k)&&k!==S.tab){S.tab=k;render()}});
render()})();
