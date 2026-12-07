// うりどき 本実装。土台は第2弾 案3（v2/app.js）。データは localStorage に保存
(()=>{
const KEY='uridoki-v1';
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
// 在庫1号（2026-12-07 Muse調べの実データ）
// 同梱写真はパスのまま持つ（データURL化すると localStorage を圧迫する）
const GREEN=[1,2,3,4,5,6].map(n=>`img/green-${n}.jpg`),ACC1=['箱','取説','タウンマップ','内トレイ','スーパーゲームボーイ案内'];
const SEED={cfg:{rate:150,fee:{ebay:13,merc:10},ship:{ebay:2500,merc:520}},items:[
{id:1,name:'ポケットモンスター 緑',en:'Pokemon Green Game Boy',hw:'ゲームボーイ',code:'DMG-APBJ-JPN',cond:'状態良好・動作未確認',acc:ACC1,photos:GREEN,cost:9900,shop:'トレファク',date:'2026-12-07',status:'在庫',col:'#3E8E5A',
 ebay:{med:120,lo:100,hi:169},merc:{med:14000,lo:13000,hi:15000},mdate:'2026-12-07',days:{ebay:'未計測',merc:'未計測'},
 memo:'初期ロット（刻印00・バーコード大）は別格で高値。刻印は写真で判読できず、通常ロット前提'}]};
let DB;try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){}
if(!DB||!Array.isArray(DB.items))DB=JSON.parse(JSON.stringify(SEED));
// 一度きりの補完: 既存DBの在庫1号に同梱写真と写真で確かめた付属品・メモを届ける（photos があれば何もしない）
{const g=DB.items.find(i=>i.id===1&&i.name==='ポケットモンスター 緑');if(g&&!g.photos){g.photos=GREEN;
 if(g.acc.join()==='箱,取説,タウンマップ')g.acc=ACC1;if(g.memo==='初期ロット（刻印00・バーコード大）は別格で高値。出品前に刻印を確認')g.memo='初期ロット（刻印00・バーコード大）は別格で高値。刻印は写真で判読できず、通常ロット前提';
 try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}}
// 容量超過を握りつぶさない（食べメモの教訓）
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB));return true}catch(e){alert('保存できませんでした。端末の保存容量がいっぱいです。古い商品の写真を消してから、もう一度試してください。');return false}}
const ITEMS=()=>DB.items,C=()=>DB.cfg;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const yen=n=>(n<0?'−':'')+'¥'+Math.abs(Math.round(n)).toLocaleString('ja-JP');
const usd=n=>'$'+n;
const num=v=>+String(v??'').replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/[^\d.]/g,'')||0;
const LBL={ebay:'eBay',merc:'メルカリ'};
const pct=ch=>C().fee[ch]+'%';
const has=it=>!!(it.ebay&&it.merc);
const toYen=(ch,v)=>ch==='ebay'?v*C().rate:v;
function calc(it){const o={};
 for(const ch of ['ebay','merc']){const m=it[ch],g=toYen(ch,m.med),f=Math.round(g*C().fee[ch]/100),s=C().ship[ch];
  o[ch]={gross:g,lo:toYen(ch,m.lo),fee:f,ship:s,profit:g-f-s-it.cost,low:toYen(ch,m.lo)-Math.round(toYen(ch,m.lo)*C().fee[ch]/100)-s-it.cost,label:LBL[ch],days:it.days?.[ch]||'未計測'}}
 o.best=o.ebay.profit>=o.merc.profit?'ebay':'merc';return o}
const soldProfit=it=>{const s=it.sold;return s.price-Math.round(s.price*C().fee[s.ch]/100)-s.ship-it.cost};
function head(it){if(it.sold)return{profit:soldProfit(it),label:LBL[it.sold.ch]+'・確定'};const c=calc(it);return c[c.best]}
const best=it=>{const c=calc(it);return c[c.best]};
const stale=it=>it.mdate&&(Date.parse(today())-Date.parse(it.mdate))/864e5>=7;
const pics=it=>it.photos?.length?it.photos:it.photo?[it.photo]:[];
const art=it=>pics(it).length?`<img src="${pics(it)[0]}" alt="${esc(it.name)}の写真">`:`<svg viewBox="0 0 100 100" role="img" aria-label="${esc(it.name)}（写真なし）"><rect x="22" y="12" width="56" height="76" rx="3" fill="${it.col||'#8A9099'}"/><rect x="30" y="22" width="40" height="30" fill="#fff" opacity=".85"/><rect x="30" y="58" width="40" height="3" fill="#000" opacity=".25"/><rect x="30" y="64" width="26" height="3" fill="#000" opacity=".25"/></svg>`;
// 出品下書き（売り先別）
const ACC_EN={'箱':'Box','取説':'Manual','説明書':'Manual','タウンマップ':'Town Map','ソフトのみ':'Cartridge Only','本体のみ':'Console Only'};
const fit=(words,max)=>words.reduce((t,w)=>w&&(t+' '+w).trim().length<=max&&!t.includes(w)?(t+' '+w).trim():t,'');
function drafts(it){const untested=/未確認|ジャンク/.test(it.cond),accEn=it.acc.map(a=>ACC_EN[a]||a),code=it.code&&it.code!=='型番なし'?it.code:'';
 const cib=it.acc.includes('箱')&&(it.acc.includes('取説')||it.acc.includes('説明書'));
 const et=fit([it.en||it.name,code,cib?'CIB':'','Japan',...accEn,untested?'Untested':''],80);
 const eb=`${et}\n\nCondition: ${untested?'Good cosmetic condition. Not tested. Sold as is, no returns for function.':'See photos for condition.'}\nIncluded: ${accEn.join(', ')}${code?'\nModel: '+code:''}\nShips from Japan with tracking.`;
 const mt=fit([it.name,it.hw,it.acc.length&&!/のみ/.test(it.acc.join(''))?it.acc.join('・')+'付き':it.acc.join(''),untested?'動作未確認':''],40);
 const mb=`状態：${it.cond}\n付属品：${it.acc.join('・')}\n${untested?'動作は未確認です。ジャンク扱いでお願いします。\n':''}\n${it.name}（${it.hw||'分類なし'}）${code?'\n型番：'+code:''}`;
 return{ebay:{t:et,b:eb,p:it.ebay?usd(it.ebay.med):'',noEn:!it.en},merc:{t:mt,b:mb,p:it.merc?String(it.merc.med):''}}}

const IC={research:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.4-4.4"/>',
stock:'<path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/>',
add:'<path d="M12 5v14M5 12h14"/>',
sell:'<path d="M3 12.5V4h8.5L21 13.5 13.5 21z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
set:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'};
const ico=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>`;
const TABS=[['research','調査'],['stock','在庫'],['add','追加'],['sell','販売'],['set','設定']];
const S={tab:(location.hash.slice(1)||'home'),open:ITEMS()[0]?.id,seg:'出品中',flash:'',photo:null};
const isTab=k=>k==='home'||TABS.some(t=>t[0]===k);
if(!isTab(S.tab))S.tab='home';
const $=s=>document.querySelector(s);
const byId=id=>ITEMS().find(i=>i.id===id);
function sums(){const o={n:0,cost:0,exp:0,real:0,listed:0,pend:0,mon:{}};
 for(const it of ITEMS()){if(it.status==='売却済'){const p=soldProfit(it),m=(it.sold.date||'').slice(0,7);o.real+=p;o.mon[m]=(o.mon[m]||0)+p;continue}
  if(it.status==='出品中'){o.listed++;if(has(it))o.pend+=best(it).profit}else{o.n++;o.cost+=it.cost}if(has(it))o.exp+=best(it).profit}return o}
const row=it=>{const h=has(it)||it.sold?head(it):null;
 return `<button class="r" data-open="${it.id}" aria-current="${S.open===it.id}"><div class="ph">${art(it)}</div><div><b>${esc(it.name)}</b><p>${esc(it.shop)}・${it.date.slice(5).replace('-','/')}</p></div><div class="v${h?'':' pend'}">${h?yen(h.profit):'調査中'}<small>${h?h.label:'相場まだ'}</small></div></button>`};
const flash=()=>S.flash?`<p class="flash">${esc(S.flash)}</p>`:'';
function receipt(it){
 const ps=pics(it),top=`${ps.length?`<img class="pic" id="pic" src="${ps[0]}" alt="${esc(it.name)}の写真 1/${ps.length}">${ps.length>1?`<div class="thumbs">${ps.map((p,i)=>`<button data-pi="${i}" aria-label="写真${i+1}" aria-current="${!i}"><img src="${p}" alt=""></button>`).join('')}</div>`:''}`:''}<h2>${esc(it.name)}</h2><p class="sub">${[it.hw,it.code].filter(Boolean).map(esc).join('　')}<br>${esc(it.cond)}　${esc(it.acc.join('・'))}</p>
<div class="ln"><span>仕入れ ${esc(it.shop)} ${it.date}</span><b>${yen(it.cost)}</b></div>`;
 if(it.sold){const s=it.sold,f=Math.round(s.price*C().fee[s.ch]/100);
  return `<div class="rc">${top}<div class="hr"></div><p class="sec">${LBL[s.ch].toUpperCase()}で売却　${s.date||''}</p>
<div class="ln"><span>売値</span><b>${yen(s.price)}</b></div><div class="ln"><span>手数料 ${pct(s.ch)}</span><b>${yen(-f)}</b></div><div class="ln"><span>送料（実費）</span><b>${yen(-s.ship)}</b></div><div class="ln"><span>仕入れ</span><b>${yen(-it.cost)}</b></div>
<div class="hr dbl"></div><div class="tot best"><span>確定した利益</span><b>${yen(soldProfit(it))}</b></div>
<button class="btn ghost" data-mv="出品中">取り消して出品中に戻す</button></div>`}
 if(!has(it))return `<div class="rc">${top}<div class="hr"></div><p class="note">相場はまだ調べていません。</p><button class="btn" data-go="research">調査タブで相場を入れる</button>${act(it)}</div>`;
 const c=calc(it),d=drafts(it);
 return `<div class="rc">${top}
${['ebay','merc'].map(ch=>{const x=c[ch],m=it[ch];return `<div class="hr"></div><p class="sec">${x.label.toUpperCase()}${c.best==ch?'　★おすすめ':''}</p>
<div class="ln"><span>相場 ${ch=='ebay'?usd(m.med)+'（'+usd(m.lo)+'〜'+usd(m.hi)+'）':'（'+yen(m.lo)+'〜'+yen(m.hi)+'）'}</span><b>${yen(x.gross)}</b></div>
<div class="ln"><span>手数料 ${pct(ch)}</span><b>${yen(-x.fee)}</b></div><div class="ln"><span>送料目安</span><b>${yen(-x.ship)}</b></div><div class="ln"><span>仕入れ</span><b>${yen(-it.cost)}</b></div>
<div class="tot ${c.best==ch?'best':''}"><span>利益</span><b>${yen(x.profit)}</b></div>
<div class="ln"><span>下限で売れたら</span><span class="${x.low<0?'warn':''}">${yen(x.low)}${x.low<0?'（赤字）':''}</span></div><div class="ln"><span>売れるまで</span><span>${esc(x.days)}</span></div>`}).join('')}
<div class="hr"></div><p class="note">相場 ${it.mdate||''} 調べ　1ドル＝¥${C().rate}${stale(it)?'<span class="old">古い</span>':''}</p>
${it.memo?`<p class="note">${esc(it.memo)}</p>`:''}
${['ebay','merc'].map(ch=>`<details class="dft"><summary>${LBL[ch]}の出品下書き（${ch=='ebay'?'英語':'日本語'}）</summary>${ch=='ebay'&&d.ebay.noEn?'<p class="note warn">英語の商品名が未入力です。タイトルに日本語が残ります</p>':''}<pre>${esc(d[ch].t)}</pre><pre>${esc(d[ch].b)}</pre><div class="dr"><button data-copy="${ch}.t">タイトル</button><button data-copy="${ch}.b">説明文</button><button data-copy="${ch}.p">価格 ${esc(d[ch].p)}</button></div></details>`).join('')}
${act(it)}</div>`}
function act(it){
 if(it.status==='在庫')return `<button class="btn" data-mv="出品中">出品した → 販売へ</button><button class="btn del" data-del>この商品を消す</button>`;
 const c=has(it)?calc(it):null,b=c?c.best:'merc';
 return `<form class="sold" data-sold><div class="hr"></div><p class="sec">売れたら</p><div class="f3"><label class="f"><span>売り先</span><select name="ch">${['ebay','merc'].map(ch=>`<option value="${ch}"${ch===b?' selected':''}>${LBL[ch]}</option>`).join('')}</select></label>
<label class="f"><span>売値（円）</span><input name="price" inputmode="numeric" value="${c?c[b].gross:''}"></label><label class="f"><span>送料（実費）</span><input name="ship" inputmode="numeric" value="${C().ship[b]}"></label></div>
<p class="err" id="err"></p><button class="btn">売れた → 売却済へ</button><button type="button" class="btn ghost" data-mv="在庫">取り下げて在庫に戻す</button></form>`}
const V={
home:()=>`<div class="home">${window.UHOME(DB)}</div>`,
research(){const L=ITEMS().filter(i=>i.status!=='売却済'),it=L.find(i=>i.id===S.open)||L[0];
 if(!it)return `<div class="one"><div class="rc"><h2>相場調査</h2><p class="note">調べる商品がありません。追加から在庫に入れてください。</p><button class="btn" data-go="add">追加へ</button></div></div>`;
 S.open=it.id;const e=it.ebay||{},m=it.merc||{},qE=encodeURIComponent([it.en||it.name,it.code&&it.code!=='型番なし'?it.code:''].join(' ').trim()),qM=encodeURIComponent(it.name);
 const inp=(n,v,ph)=>`<label class="f"><span>${ph}</span><input name="${n}" inputmode="decimal" value="${v??''}"></label>`;
 let calcBlock='';if(has(it)){const c=calc(it);calcBlock=['ebay','merc'].map(ch=>{const x=c[ch];return `<div class="hr"></div><p class="sec">${x.label}で売るなら</p>
<div class="ln"><span>相場</span><b>${yen(x.gross)}</b></div><div class="ln"><span>手数料 ${pct(ch)}</span><b>${yen(-x.fee)}</b></div><div class="ln"><span>送料目安</span><b>${yen(-x.ship)}</b></div>
<div class="tot"><span>ここまでなら買える</span><b>${yen(x.gross-x.fee-x.ship)}</b></div>`}).join('')+`<div class="hr dbl"></div><div class="ln"><span>仕入れ値（${esc(it.shop)}）</span><b>${yen(it.cost)}</b></div>
<div class="tot best"><span>利益（${c[c.best].label}）</span><b>${yen(c[c.best].profit)}</b></div>`}
 return `<div class="one">${flash()}<div class="pick"><select data-pick aria-label="調べる商品">${L.map(i=>`<option value="${i.id}"${i.id===it.id?' selected':''}>${esc(i.name)}（${i.status}）</option>`).join('')}</select></div>
<form class="rc" data-mkt><h2>相場調査</h2><p class="sub">${esc(it.name)}${it.hw?'（'+esc(it.hw)+'）':''} ${esc(it.code||'')}<br>${it.mdate?it.mdate+' 調べ':'まだ調べていません'}${stale(it)?'<span class="old">古い</span>':''}</p>
${!it.code||it.code==='型番なし'?'<p class="note warn">型番が無いので、相場の精度が落ちます</p>':''}
<p class="sec">売り切れの一覧を開く</p><div class="lk"><a href="https://www.ebay.com/sch/i.html?_nkw=${qE}&LH_Sold=1&LH_Complete=1" target="_blank" rel="noopener">eBay 成約</a><a href="https://jp.mercari.com/search?keyword=${qM}&status=sold_out" target="_blank" rel="noopener">メルカリ 売り切れ</a></div>
<p class="sec">eBay（ドル）</p><div class="f3">${inp('e_med',e.med,'よくある値')}${inp('e_lo',e.lo,'下限')}${inp('e_hi',e.hi,'上限')}</div>
<p class="sec">メルカリ（円）</p><div class="f3">${inp('m_med',m.med,'よくある値')}${inp('m_lo',m.lo,'下限')}${inp('m_hi',m.hi,'上限')}</div>
<div class="f2"><label class="f"><span>eBay 売れるまで</span><input name="d_ebay" value="${esc(it.days?.ebay||'')}" placeholder="未計測"></label><label class="f"><span>メルカリ 売れるまで</span><input name="d_merc" value="${esc(it.days?.merc||'')}" placeholder="未計測"></label></div>
<p class="err" id="err"></p><button class="btn">相場を保存する</button>${calcBlock}
${has(it)?'<button type="button" class="btn ghost" data-go="stock">在庫で利益を見る</button>':''}</form></div>`},
stock(){const L=ITEMS().filter(i=>i.status==='在庫'),it=L.find(i=>i.id===S.open)||L[0];if(it)S.open=it.id;
 return `${flash()}<div class="app"><section><p class="cap">在庫 <span class="n">${L.length}</span>点・仕入れ <span class="n">${yen(L.reduce((t,i)=>t+i.cost,0))}</span></p>${L.length?L.map(row).join(''):'<p class="empty">在庫はありません</p>'}</section><section id="detail">${it?receipt(it):''}</section></div>`},
add(){const shops=[...new Set(ITEMS().map(i=>i.shop).filter(Boolean))],last=ITEMS()[0]?.shop||'';
 return `<div class="one"><form class="rc" data-add novalidate><h2>仕入れ伝票</h2><p class="sub">買ったものを在庫に入れる</p>
<label class="shot"><input type="file" accept="image/*" name="ph"><span id="shotv">${S.photo?`<img src="${S.photo}" alt="選んだ写真">`:ico('add')}</span><b>写真を撮る／選ぶ</b></label>
<label class="f"><span>商品名</span><input name="name" placeholder="例：ポケットモンスター 緑"></label>
<label class="f"><span>英語の商品名（eBayの下書き用・空欄可）</span><input name="en" placeholder="Pokemon Green Game Boy"></label>
<div class="f2"><label class="f"><span>ハード・分類</span><input name="hw" placeholder="ゲームボーイ"></label><label class="f"><span>型番</span><input name="code" placeholder="DMG-APBJ-JPN"></label></div>
<label class="f"><span>状態</span><input name="cond" list="conds" placeholder="状態良好・動作未確認"><datalist id="conds"><option value="状態良好・動作未確認"><option value="動作確認済"><option value="動作確認済・小傷あり"><option value="未使用に近い"><option value="ジャンク"></datalist></label>
<div class="f"><span>付属品</span><div class="chk">${['箱','取説','ソフトのみ','本体のみ'].map(a=>`<label><input type="checkbox" name="acc" value="${a}">${a}</label>`).join('')}</div><input name="acc2" placeholder="ほか（タウンマップ など）"></div>
<div class="f2"><label class="f"><span>仕入れ値</span><input name="cost" inputmode="numeric" placeholder="¥9,900"></label><label class="f"><span>仕入れ先</span><input name="shop" list="shops" value="${esc(last)}"><datalist id="shops">${shops.map(s=>`<option value="${esc(s)}">`).join('')}</datalist></label></div>
<label class="f"><span>買った日</span><input type="date" name="date" value="${today()}"></label>
<label class="f"><span>メモ</span><input name="memo" placeholder="初期ロットか要確認"></label>
<p class="err" id="err"></p><button class="btn" id="go">在庫に入れて相場を調べる</button></form></div>`},
sell(){const L=ITEMS().filter(i=>i.status===S.seg),it=L.find(i=>i.id===S.open)||L[0],s=sums();if(it)S.open=it.id;
 const mon=Object.entries(s.mon).sort().reverse();
 return `${flash()}<div class="app"><section><div class="seg" role="tablist">${['出品中','売却済'].map(k=>`<button role="tab" data-seg="${k}" aria-selected="${S.seg===k}">${k}<span>${ITEMS().filter(i=>i.status===k).length}</span></button>`).join('')}</div>
<div class="rc"><div class="ln"><span>確定した利益</span><b>${yen(s.real)}</b></div><div class="ln"><span>出品中がぜんぶ売れたら</span><b>${yen(s.pend)}</b></div>${mon.map(([m,p])=>`<div class="ln"><span>${m.replace('-','年')}月の確定</span><b>${yen(p)}</b></div>`).join('')}</div>
${L.length?L.map(row).join(''):'<p class="empty">まだありません</p>'}</section><section id="detail">${it?receipt(it):''}</section></div>`},
set(){const c=C(),i=(n,v,l)=>`<label class="f"><span>${l}</span><input name="${n}" inputmode="decimal" value="${v}"></label>`;
 return `<div class="one">${flash()}<form class="rc" data-set><h2>設定</h2><p class="sub">利益の計算に使う数字</p>
<p class="sec">為替</p>${i('rate',c.rate,'1ドルは何円か')}
<div class="hr"></div><p class="sec">手数料（%）</p><div class="f2">${i('fee_ebay',c.fee.ebay,'eBay')}${i('fee_merc',c.fee.merc,'メルカリ')}</div>
<div class="hr"></div><p class="sec">送料の目安（円）</p><div class="f2">${i('ship_ebay',c.ship.ebay,'eBay（海外発送）')}${i('ship_merc',c.ship.merc,'メルカリ')}</div>
<button class="btn">保存する</button>
<div class="hr"></div><p class="note">データはこの端末のブラウザに保存しています。別の端末とは同期しません。</p>
<button type="button" class="btn del" data-reset>最初の状態（在庫1号だけ）に戻す</button></form></div>`}};
function render(){const s=sums();document.body.dataset.tab=S.tab;
 $('#top').innerHTML=`<div class="wrap"><h1 class="brand"><img src="img/logo/u4-h96.png" alt="" width="23" height="20"><img src="img/logo/w4-h72.png" alt="ウリドキ" width="62" height="17"></h1><div class="hd-r"><p>見込み利益<b>${yen(s.exp)}</b></p><button class="rl" data-reload aria-label="再読み込み"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg></button></div></div>`;
 const sc=$('#scr');sc.innerHTML=`<div class="wrap">${V[S.tab]()}</div>`;sc.classList.remove('in');void sc.offsetWidth;sc.classList.add('in');
 $('#nav').innerHTML=TABS.map(([k,l])=>`<button data-tab="${k}" class="t-${k}"${S.tab===k?' aria-current="page"':''} aria-label="${l}"><i>${ico(k)}</i><span>${l}</span></button>`).join('');
 S.flash=''}
function go(k){S.tab=k;history.replaceState(null,'','#'+k);render();scrollTo(0,0)}
function shrink(file){return new Promise((ok,ng)=>{const img=new Image();img.onload=()=>{const k=Math.min(1,640/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(img.src);ok(c.toDataURL('image/jpeg',.72))};img.onerror=ng;img.src=URL.createObjectURL(file)})}
document.body.insertAdjacentHTML('afterbegin','<header id="top"></header><main id="scr"></main><nav id="nav" aria-label="メインメニュー"></nav>');
document.addEventListener('click',e=>{const t=e.target;
 if(t.closest('#top .brand')){go('home');return}
 if(t.closest('[data-reload]')){location.reload();return}
 const tb=t.closest('#nav [data-tab]');if(tb){go(tb.dataset.tab);return}
 const g=t.closest('[data-go]');if(g){go(g.dataset.go);return}
 const o=t.closest('[data-open]');if(o){S.open=+o.dataset.open;render();if(innerWidth<900)$('#detail').scrollIntoView({behavior:'smooth'});return}
 const sg=t.closest('[data-seg]');if(sg){S.seg=sg.dataset.seg;S.open=null;render();return}
 const mv=t.closest('[data-mv]');if(mv){const it=byId(S.open);it.status=mv.dataset.mv;delete it.sold;if(!save())return;
  if(it.status==='在庫'){S.flash=`「${it.name}」を在庫に戻しました`;go('stock')}else{S.seg='出品中';S.flash=`「${it.name}」を出品中にしました`;go('sell')}return}
 if(t.closest('[data-del]')){const it=byId(S.open);if(confirm(`「${it.name}」を消します。元に戻せません。`)){DB.items=ITEMS().filter(i=>i!==it);save();S.open=ITEMS()[0]?.id;render()}return}
 if(t.closest('[data-reset]')){if(confirm('登録した商品と設定をすべて消して、在庫1号だけの状態に戻します。')){DB=JSON.parse(JSON.stringify(SEED));save();S.open=1;S.flash='最初の状態に戻しました';render()}return}
 const pi=t.closest('[data-pi]');if(pi){const i=+pi.dataset.pi,ps=pics(byId(S.open)),m=$('#pic');m.src=ps[i];m.alt=m.alt.replace(/\d+\/\d+$/,`${i+1}/${ps.length}`);pi.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b===pi));return}
 const cp=t.closest('[data-copy]');if(cp){const [ch,k]=cp.dataset.copy.split('.'),v=drafts(byId(S.open))[ch][k];navigator.clipboard?.writeText(v);const x=cp.textContent;cp.textContent='コピーしました';setTimeout(()=>cp.textContent=x,1200)}});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,err=m=>{$('#err').textContent=m};
 if(f.matches('[data-add]')){const n=f.name.value.trim(),cost=num(f.cost.value);
  if(!n||!cost)return err(!n?'商品名を入れてください':'仕入れ値を入れてください');
  const acc=[...f.querySelectorAll('[name=acc]:checked')].map(x=>x.value).concat(f.acc2.value.split(/[、,・\s]+/).filter(Boolean));
  const id=Math.max(0,...ITEMS().map(i=>i.id))+1;
  ITEMS().unshift({id,name:n,en:f.en.value.trim(),hw:f.hw.value.trim(),code:f.code.value.trim()||'型番なし',cond:f.cond.value.trim()||'未入力',acc:acc.length?acc:['未入力'],cost,shop:f.shop.value.trim()||'未入力',date:f.date.value||today(),status:'在庫',col:'#8A9099',photo:S.photo,memo:f.memo.value.trim(),ebay:null,merc:null,days:{}});
  if(!save()){ITEMS().shift();return}
  S.photo=null;S.open=id;S.flash=`「${n}」を在庫に入れました。次は相場を入れてください`;go('research');return}
 if(f.matches('[data-mkt]')){const it=byId(S.open),v=k=>num(f[k].value),e={med:v('e_med'),lo:v('e_lo'),hi:v('e_hi')},m={med:v('m_med'),lo:v('m_lo'),hi:v('m_hi')};
  if(!e.med||!m.med)return err('eBayとメルカリの「よくある値」を入れてください');
  for(const x of [e,m]){x.lo=x.lo||x.med;x.hi=x.hi||x.med}
  Object.assign(it,{ebay:e,merc:m,mdate:today(),days:{ebay:f.d_ebay.value.trim()||'未計測',merc:f.d_merc.value.trim()||'未計測'}});
  if(save()){S.flash='相場を保存しました';render()}return}
 if(f.matches('[data-sold]')){const it=byId(S.open),price=num(f.price.value);if(!price)return err('売値を入れてください');
  it.status='売却済';it.sold={ch:f.ch.value,price,ship:num(f.ship.value),date:today()};if(!save())return;S.seg='売却済';S.flash=`「${it.name}」を売却済にしました`;render();return}
 if(f.matches('[data-set]')){const v=k=>num(f[k].value);
  DB.cfg={rate:v('rate')||150,fee:{ebay:v('fee_ebay'),merc:v('fee_merc')},ship:{ebay:v('ship_ebay'),merc:v('ship_merc')}};if(save()){S.flash='保存しました';render()}}});
document.addEventListener('change',async e=>{
 if(e.target.name==='ph'&&e.target.files[0]){try{S.photo=await shrink(e.target.files[0]);$('#shotv').innerHTML=`<img src="${S.photo}" alt="選んだ写真">`}catch(x){$('#err').textContent='この写真は読み込めませんでした'}}
 if(e.target.matches('[data-pick]')){S.open=+e.target.value;render()}
 if(e.target.name==='ch'&&e.target.form?.matches('[data-sold]')){const it=byId(S.open),ch=e.target.value;e.target.form.ship.value=C().ship[ch];if(has(it))e.target.form.price.value=calc(it)[ch].gross}});
addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(isTab(k)&&k!==S.tab){S.tab=k;render()}});
render()})();
