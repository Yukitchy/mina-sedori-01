# 5案を書き出す。python3 tools/mk.py（各案は CSS と描き方だけ持つ。データ・計算・シートは shared/）
import os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
ARCH='<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..100,600..800&display=swap" rel="stylesheet">'
COMMON_JS='const {yen,sgn,usd,pic,calc,ST,CH}=S;const has=it=>it.mk.ebay||it.mk.mer;\n'
V={}

# 1 利益バッジのリスト。詳細は下から出るシート
V[1]=dict(font='',css='''
.hd{max-width:var(--max);margin:0 auto;padding:18px 16px 4px}
.hd h1{font-size:20px;font-weight:900;letter-spacing:.02em}.hd h1 small{font-size:12px;color:var(--sub);font-weight:700}
.kpi{display:grid;grid-template-columns:auto 1fr 1fr;gap:18px;margin-top:12px;padding:14px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.kpi b{display:block;font-size:20px;font-weight:800;line-height:1.2}.kpi span{font-size:12px;color:var(--sub);font-weight:700}.kpi .g b{color:var(--ac)}
#list{max-width:var(--max);margin:0 auto;padding:0 16px}
.row{display:grid;grid-template-columns:64px 1fr auto;gap:14px;align-items:center;padding:14px 0;border-bottom:1px solid var(--line)}
.th{width:64px;height:64px;background:var(--tile);border-radius:10px;padding:10px;color:#444}
.nm{font-size:15px;font-weight:700;line-height:1.35}.mt{font-size:12px;color:var(--sub)}
.tg{font-size:12px;color:var(--sub);margin-top:4px;display:flex;gap:6px;align-items:center}
.sb{font-weight:800;font-size:12px;padding:1px 7px;border-radius:4px;background:var(--tile);color:var(--ink)}.sb.listed{background:#fff3cf}.sb.sold{background:var(--ink);color:#fff}
.pf{text-align:right}.pf b{display:block;font-size:19px;font-weight:800;color:var(--ac);line-height:1.2}.pf b.neg{color:var(--neg)}.pf span{font-size:12px;color:var(--sub);font-weight:700}
#dt{display:none}body.open #dt{display:block;position:fixed;inset:0;z-index:30;overflow:auto;overscroll-behavior:contain}
.bk{position:fixed;inset:0;background:rgba(16,18,22,.5)}
.dsh{position:relative;background:#fff;max-width:600px;margin:56px auto 0;border-radius:20px 20px 0 0;padding:10px 20px 40px;min-height:calc(100% - 56px)}
@media(min-width:700px){.dsh{margin:40px auto;border-radius:20px;min-height:0}}
.dsh .grab{margin-bottom:10px}
.x{position:absolute;right:10px;top:10px;width:44px;height:44px;font-size:24px;color:var(--sub)}
.dtop{display:grid;grid-template-columns:96px 1fr;gap:16px;align-items:center;padding-right:30px}
.ph{width:96px;height:96px;background:var(--tile);border-radius:14px;padding:16px;color:#444}
.nm{font-size:17px}.dtop .nm{font-size:19px;font-weight:800}.md{font-size:13px;color:var(--sub);margin-bottom:6px}
.pfs{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:20px 0 6px}
.pc{border:1px solid var(--line);border-radius:14px;padding:14px}.pc.best{border:2px solid var(--ac);background:var(--ac-l)}
.pc p{font-size:13px;font-weight:800;display:flex;justify-content:space-between;align-items:center}.pc em{font-style:normal;font-size:12px;color:#fff;background:var(--ac);padding:1px 6px;border-radius:4px}
.pc>b{display:block;font-size:28px;font-weight:800;line-height:1.25;margin-top:4px}.pc.best>b{color:var(--ac)}
.pc>small{font-size:12px;color:var(--sub)}
.pc ul{list-style:none;margin-top:10px;padding-top:8px;border-top:1px solid var(--line);font-size:12px;color:var(--sub)}.pc li{display:flex;justify-content:space-between}
.dsh h3{font-size:15px;font-weight:800;margin:24px 0 8px}
.dsh .memo{margin-top:10px}
''',js='''
S.start({paneAt:0,
head:s=>`<div class="hd"><h1>うりどき<small>（仮）</small></h1><div class="kpi num"><div><b>${s.n}件</b><span>手元の在庫</span></div><div><b>${yen(s.cost)}</b><span>仕入れ合計</span></div><div class="g"><b>${sgn(s.exp)}</b><span>見込み利益</span></div></div></div>`,
list:L=>L.map(it=>{const c=has(it)&&calc(it);return`<article class="row" data-id="${it.id}"><div class="th">${pic(it.img)}</div><div><p class="nm">${it.name}</p><p class="mt num">${it.model}・仕入れ ${yen(it.cost)}</p><p class="tg"><span class="sb ${it.st}">${ST[it.st]}</span>${!c?'':it.st==='sold'?CH[it.sold.ch]+'で売却':it.st==='listed'?CH[it.lch]+'に出品中':CH[c.best]+'がおすすめ'}</p></div><div class="pf num">${c?`<b class="${c.exp<0?'neg':''}">${sgn(c.exp)}</b><span>${it.st==='sold'?'利益':'見込み'}</span>`:'<span>相場を<br>調べています</span>'}</div></article>`}).join(''),
detail:(it,p)=>`<div class="bk" data-close></div><div class="dsh" role="dialog" aria-label="${it.name}"><div class="grab"></div><button class="x" data-close aria-label="閉じる">×</button>
<div class="dtop">${p.photo}<div>${p.title}${p.src}</div></div>
<div class="pfs num">${p.profit.map(x=>`<div class="pc ${x.best?'best':''}"><p>${x.name}${x.best?'<em>おすすめ</em>':''}</p><b>${sgn(x.profit)}</b><small>${sgn(x.lo)}〜${sgn(x.hi)}</small><ul><li>売値<span>${yen(x.price)}</span></li><li>手数料<span>−${yen(x.fee)}</span></li><li>送料<span>−${yen(x.ship)}</span></li><li>仕入れ<span>−${yen(it.cost)}</span></li></ul></div>`).join('')}</div>
<h3>相場</h3>${p.market}${p.memo}<h3>商品</h3>${p.spec}<h3>出品の下書き</h3>${p.draft}<h3>ステータス</h3>${p.status}</div>`});''')

# 2 台帳。数字を縦に揃える。PCは右に詳細ペア、スマホは詳細へ切り替え
V[2]=dict(font=ARCH,css='''
:root{--bg:#f7f6f2;--line:#d9d6cc;--ac:#1b5e3f;--max:1180px;--tile:#ecebe5}
.A{font-family:Archivo,sans-serif;font-stretch:80%}
.hd{max-width:var(--max);margin:0 auto;padding:20px 16px 12px;display:flex;justify-content:space-between;align-items:flex-end;gap:16px;border-bottom:2px solid var(--ink)}
.hd h1{font-size:18px;font-weight:900}.hd h1 small{display:block;font-size:12px;color:var(--sub);font-weight:700}
.tot{display:flex;gap:18px;text-align:right}.tot span{display:block;font-size:12px;color:var(--sub);font-weight:700}.tot b{font-size:22px;font-weight:800;line-height:1.1}.tot .g{color:var(--ac)}
.flt{max-width:var(--max)}.flt button{border-radius:4px;background:transparent}
#wrap{max-width:var(--max);margin:0 auto;padding:0 16px}
.tr{display:grid;grid-template-columns:1fr 76px 88px;gap:10px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line)}
.tr.h{font-size:12px;color:var(--sub);font-weight:700;padding:6px 0;border-bottom:1px solid var(--ink);cursor:default}
.tr>:not(:first-child){text-align:right}
.tr .nm{font-size:14px;font-weight:700;line-height:1.35;display:flex;gap:8px;align-items:baseline}
.tr .md{font-size:12px;color:var(--sub)}
.st{flex:0 0 auto;width:8px;height:8px;border-radius:2px;background:#b8b4a8;transform:translateY(-1px)}.st.listed{background:#d9a400}.st.sold{background:var(--ink)}
.n{font-size:17px;font-weight:700}.n.g{color:var(--ac);font-weight:800}.n.neg{color:var(--neg)}
.c-mk,.c-ch{display:none}
.tr[aria-current=true]{background:#fff;box-shadow:-16px 0 0 #fff,16px 0 0 #fff}
#dt{display:none}
body.open #list,body.open .flt{display:none}body.open #dt{display:block}
.bk2{display:inline-flex;align-items:center;min-height:44px;font-weight:800;font-size:14px;margin:4px 0 8px}
.dh{display:grid;grid-template-columns:72px 1fr;gap:14px;align-items:center;padding-bottom:14px;border-bottom:1px solid var(--line)}
.ph{width:72px;height:72px;background:var(--tile);padding:12px;color:#444}
.dh .nm{font-size:18px;font-weight:800;line-height:1.35}.md{font-size:13px;color:var(--sub)}
.sec{padding:18px 0;border-bottom:1px solid var(--line)}.sec h3{font-size:13px;font-weight:800;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center}
.calc{width:100%;border-collapse:collapse;font-size:14px}.calc th,.calc td{padding:7px 0;border-bottom:1px dotted var(--line);text-align:right}.calc th:first-child{text-align:left;font-weight:700;color:var(--sub)}
.calc thead th{font-size:13px;color:var(--ink);border-bottom:1px solid var(--ink)}
.calc tr.r td,.calc tr.r th{border-top:2px solid var(--ink);border-bottom:0;font-size:22px;font-weight:800;color:var(--ink);padding-top:10px}.calc tr.r td.b{color:var(--ac)}
.calc .rg td{font-size:12px;color:var(--sub);border:0;padding-top:0}
.calc .b{background:transparent}.calc thead th.b::after{content:" おすすめ";color:var(--ac);font-size:12px}
@media(min-width:900px){
 .c-mk,.c-ch{display:block}.tr{grid-template-columns:1fr 92px 120px 100px 110px}
 #wrap{display:grid;grid-template-columns:1fr 420px;gap:32px;align-items:start}
 body.open #list{display:block}body.open .flt{display:flex}#dt{display:block;position:sticky;top:0;max-height:100vh;overflow:auto;padding:12px 4px 120px}
 .bk2{display:none}
 .blank{padding:60px 20px;text-align:center;color:var(--sub);font-size:14px;border:1px dashed var(--line);margin-top:16px}}
''',js='''
S.start({paneAt:900,blank:'<p class="blank">左の行を押すと、ここに相場と利益の計算書が出ます</p>',
head:s=>`<div class="hd"><h1>うりどき 台帳<small>在庫 ${s.n}件・売却済 ${s.sold}件</small></h1><div class="tot num A"><div><span>仕入れ合計</span><b>${yen(s.cost)}</b></div><div><span>見込み利益</span><b class="g">${sgn(s.exp)}</b></div></div></div>`,
list:L=>`<div class="tr h"><span>商品</span><span>仕入れ</span><span class="c-mk">相場</span><span class="c-ch">売り先</span><span>利益</span></div>`+L.map(it=>{const c=has(it)&&calc(it),ch=it.sold?it.sold.ch:it.lch||(c&&c.best);return`<div class="tr" data-id="${it.id}"><div><p class="nm"><i class="st ${it.st}" title="${ST[it.st]}"></i>${it.name}</p><p class="md num">${ST[it.st]}・${it.model}</p></div><span class="n num A">${yen(it.cost)}</span><span class="c-mk num">${c&&it.mk[ch]?(ch==='ebay'?usd(it.mk.ebay.med):yen(it.mk.mer.med)):'—'}</span><span class="c-ch">${c?CH[ch]:'調査中'}</span><span class="n num A ${c?(c.exp<0?'neg':'g'):''}">${c?sgn(c.exp):'—'}</span></div>`}).join(''),
detail:(it,p)=>{const P=p.profit;return`<button class="bk2" data-close>‹ 台帳に戻る</button><div class="dh">${p.photo}<div>${p.title}${p.src}</div></div>
<div class="sec"><h3>利益の計算書</h3><table class="calc num A"><thead><tr><th></th>${P.map(x=>`<th class="${x.best?'b':''}">${x.name}</th>`).join('')}</tr></thead><tbody>
<tr><th>相場（中央値）</th>${P.map(x=>`<td>${yen(x.price)}</td>`).join('')}</tr><tr><th>手数料</th>${P.map(x=>`<td>−${yen(x.fee)}</td>`).join('')}</tr><tr><th>送料</th>${P.map(x=>`<td>−${yen(x.ship)}</td>`).join('')}</tr><tr><th>仕入れ値</th>${P.map(()=>`<td>−${yen(it.cost)}</td>`).join('')}</tr>
<tr class="r"><th>利益</th>${P.map(x=>`<td class="${x.best?'b':''}">${sgn(x.profit)}</td>`).join('')}</tr><tr class="rg"><th></th>${P.map(x=>`<td>${sgn(x.lo)}〜${sgn(x.hi)}</td>`).join('')}</tr></tbody></table></div>
<div class="sec"><h3>相場</h3>${p.market}${p.memo?'<div style="margin-top:10px">'+p.memo+'</div>':''}</div><div class="sec"><h3>商品</h3>${p.spec}</div><div class="sec"><h3>出品の下書き</h3>${p.draft}</div><div class="sec"><h3>ステータス</h3>${p.status}</div>`}});''')

# 3 写真グリッド。利益は写真の下端の帯。詳細は1枚のページ＋下に固定の出品ボタン
V[3]=dict(font=ARCH,css='''
:root{--max:1120px;--ac:#0b7a55}
.A{font-family:Archivo,sans-serif}
.hd{max-width:var(--max);margin:0 auto;padding:16px 16px 0;display:flex;justify-content:space-between;align-items:center}
.hd h1{font-size:20px;font-weight:900}.hd p{font-size:13px;color:var(--sub);text-align:right;line-height:1.35}.hd p b{display:block;font-size:20px;color:var(--ac);font-weight:800}
.flt{max-width:var(--max)}
#list{max-width:var(--max);margin:0 auto;padding:0 16px;display:grid;grid-template-columns:1fr 1fr;gap:14px 12px}
@media(min-width:760px){#list{grid-template-columns:repeat(4,1fr);gap:24px 18px}}
.cd{min-width:0}
.im{position:relative;aspect-ratio:1;background:var(--tile);border-radius:10px;overflow:hidden;color:#3b3f44}
.im .pic{position:absolute;inset:22% 22% 26%;width:auto;height:auto}
.lb{position:absolute;left:8px;top:8px;font-size:12px;font-weight:800;background:#fff;padding:2px 8px;border-radius:4px}.lb.sold{background:var(--ink);color:#fff}
.band{position:absolute;left:0;right:0;bottom:0;background:var(--ac);color:#fff;padding:6px 10px;display:flex;justify-content:space-between;align-items:baseline;font-size:12px;font-weight:700}
.band b{font-size:18px;font-weight:800}.band.neg{background:var(--neg)}.band.wait{background:#8a9197}
.cd .nm{font-size:14px;font-weight:700;line-height:1.35;margin-top:8px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.cd .mt{font-size:12px;color:var(--sub)}
#dt{display:none}body.open #list,body.open .flt,body.open #head,body.open .cam{display:none}body.open #dt{display:block}
.pg{max-width:720px;margin:0 auto;padding-bottom:40px}
.hero{position:relative;background:var(--tile);aspect-ratio:4/3;max-height:52vh;width:100%;color:#3b3f44}
.hero .pic{position:absolute;inset:18% 30%;width:auto;height:auto}
.bk3{position:absolute;left:12px;top:12px;width:44px;height:44px;border-radius:50%;background:#fff;font-size:22px;font-weight:800;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.hero .src{position:absolute;right:12px;top:22px;background:#fff}
.in{padding:16px}
.in .nm{font-size:21px;font-weight:800;line-height:1.35}.md{font-size:13px;color:var(--sub)}
.big{display:grid;grid-template-columns:1fr 1fr;margin:18px 0 4px;border-top:2px solid var(--ink);border-bottom:1px solid var(--line)}
.big>div{padding:12px 0}.big>div+div{padding-left:16px;border-left:1px solid var(--line)}
.big p{font-size:13px;font-weight:800}.big b{display:block;font-size:34px;font-weight:800;line-height:1.15;letter-spacing:-.01em}.big .best b{color:var(--ac)}
.big small{display:block;font-size:12px;color:var(--sub)}
.in h3{font-size:15px;font-weight:800;margin:26px 0 8px}
.in .memo{margin-top:10px}
.bar{position:sticky;bottom:0;background:#fff;border-top:1px solid var(--line);padding:10px 16px calc(10px + env(safe-area-inset-bottom));display:grid;grid-template-columns:1fr 1fr;gap:10px}
.bar button{min-height:50px;border-radius:12px;font-weight:800;font-size:15px;border:1px solid var(--ink)}.bar .p{background:var(--ac);border-color:var(--ac);color:#fff}
''',js='''
S.start({paneAt:99999,
head:s=>`<div class="hd"><h1>うりどき</h1><p>見込み利益<b class="num A">${sgn(s.exp)}</b></p></div>`,
list:L=>L.map(it=>{const c=has(it)&&calc(it);return`<article class="cd" data-id="${it.id}"><div class="im">${pic(it.img)}<span class="lb ${it.st}">${ST[it.st]}</span>${c?`<div class="band ${c.exp<0?'neg':''}"><span>${it.st==='sold'?CH[it.sold.ch]+'で':CH[it.lch||c.best]}</span><b class="num A">${sgn(c.exp)}</b></div>`:'<div class="band wait"><span>相場を調べています</span></div>'}</div><p class="nm">${it.name}</p><p class="mt num">仕入れ ${yen(it.cost)}・${it.src}</p></article>`}).join(''),
detail:(it,p)=>`<div class="pg"><div class="hero">${pic(it.img)}<button class="bk3" data-close aria-label="戻る">‹</button>${p.src}</div><div class="in">${p.title}
<div class="big num">${p.profit.map(x=>`<div class="${x.best?'best':''}"><p>${x.name}で売ると</p><b class="A">${sgn(x.profit)}</b><small>売値 ${yen(x.price)} − 手数料 ${yen(x.fee)} − 送料 ${yen(x.ship)}</small></div>`).join('')}</div>
<p class="md">どちらも仕入れ値 ${yen(it.cost)} を引いた手取り</p>
<h3>相場</h3>${p.market}${p.memo}<h3>商品</h3>${p.spec}<h3>出品の下書き</h3>${p.draft}<h3>ステータス</h3>${p.status}</div>
<div class="bar"><button data-dr="mer">メルカリ用にコピー</button><button class="p" data-dr="ebay">eBayに出す</button></div></div>`});''')

# 4 カンバン。在庫→出品中→売却済の3列。スマホは横に送る
V[4]=dict(font='',css='''
:root{--bg:#f1f2ef;--ac:#0b7a55}
.hd{padding:16px 16px 10px;display:flex;justify-content:space-between;align-items:baseline;max-width:1280px;margin:0 auto}
.hd h1{font-size:19px;font-weight:900}.hd p{font-size:13px;color:var(--sub)}.hd p b{color:var(--ac);font-size:16px}
#list{display:grid;grid-auto-flow:column;grid-auto-columns:84%;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 16px 20px;scroll-padding:0 16px;max-width:1280px;margin:0 auto}
@media(min-width:900px){#list{grid-auto-columns:1fr;overflow:visible}}
.col{scroll-snap-align:start;background:#e6e8e3;border-radius:14px;padding:10px;min-height:60vh}
.col h2{display:flex;justify-content:space-between;align-items:baseline;font-size:15px;font-weight:800;padding:4px 4px 10px}
.col h2 span{font-size:13px;color:var(--sub);font-weight:700}.col h2 em{font-style:normal;color:var(--ac);font-size:14px}
.k{background:#fff;border-radius:10px;padding:12px;margin-bottom:8px;display:grid;grid-template-columns:44px 1fr;gap:10px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.k[aria-current=true]{outline:2px solid var(--ink)}
.k .th{width:44px;height:44px;background:var(--tile);border-radius:8px;padding:7px;color:#444}
.k .nm{font-size:14px;font-weight:700;line-height:1.35}.k .mt{font-size:12px;color:var(--sub)}
.k .ft{grid-column:1/-1;display:flex;justify-content:space-between;align-items:baseline;border-top:1px solid var(--line);padding-top:8px;font-size:12px;color:var(--sub);font-weight:700}
.k .ft b{font-size:17px;color:var(--ac);font-weight:800}.k .ft b.neg{color:var(--neg)}
.cl{font-size:12px;font-weight:800;padding:1px 6px;border-radius:4px;border:1px solid currentColor}
#dt{display:none}body.open #dt{display:block;position:fixed;inset:0;z-index:30}
.bk{position:absolute;inset:0;background:rgba(16,18,22,.4)}
.dr4{position:absolute;right:0;top:0;bottom:0;width:min(440px,100%);background:#fff;overflow:auto;padding:0 20px 60px;box-shadow:-8px 0 24px rgba(0,0,0,.15)}
.dtb{position:sticky;top:0;background:#fff;display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);z-index:1}
.dtb button{min-height:44px;font-weight:800;font-size:14px}
.dh{display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:center;margin:16px 0}
.ph{width:64px;height:64px;background:var(--tile);border-radius:10px;padding:10px;color:#444}
.dh .nm{font-size:18px;font-weight:800;line-height:1.35}.md{font-size:13px;color:var(--sub)}
.vs{display:grid;grid-template-columns:1fr 1fr;border:1px solid var(--line);border-radius:12px;overflow:hidden;margin-bottom:4px}
.vs>div{padding:12px}.vs>div+div{border-left:1px solid var(--line)}.vs .best{background:var(--ac-l)}
.vs p{font-size:12px;font-weight:800;color:var(--sub)}.vs b{display:block;font-size:24px;font-weight:800;line-height:1.3}.vs .best b{color:var(--ac)}.vs small{font-size:12px;color:var(--sub)}
.dr4 h3{font-size:14px;font-weight:800;margin:22px 0 8px}.dr4 .memo{margin-top:10px}
''',js='''
const COL={stock:'在庫',listed:'出品中',sold:'売却済'};
S.start({paneAt:0,noFilter:1,
head:s=>`<div class="hd"><h1>うりどき</h1><p>見込み <b class="num">${sgn(s.exp)}</b>　売却済 <b class="num">${sgn(s.got)}</b></p></div>`,
list:L=>Object.entries(COL).map(([k,t])=>{const C=L.filter(i=>i.st===k),tot=C.reduce((a,i)=>a+(has(i)?calc(i).exp:0),0);return`<section class="col"><h2>${t} <span>${C.length}件</span><em class="num">${sgn(tot)}</em></h2>${C.map(it=>{const c=has(it)&&calc(it),ch=it.sold?it.sold.ch:it.lch||(c&&c.best);return`<article class="k" data-id="${it.id}"><div class="th">${pic(it.img)}</div><div><p class="nm">${it.name}</p><p class="mt num">仕入れ ${yen(it.cost)}</p></div><div class="ft"><span>${c?(k==='stock'?'おすすめ ':'')+`<span class="cl">${CH[ch]}</span>`:'相場を調べています'}</span>${c?`<b class="num ${c.exp<0?'neg':''}">${sgn(c.exp)}</b>`:''}</div></article>`}).join('')}</section>`}).join(''),
detail:(it,p)=>`<div class="bk" data-close></div><div class="dr4" role="dialog" aria-label="${it.name}"><div class="dtb"><button data-close>× 閉じる</button>${p.src}</div>
<div class="dh">${p.photo}<div>${p.title}</div></div><h3>次の列へ動かす</h3>${p.status}
<h3>売り先ごとの利益</h3><div class="vs num">${p.profit.map(x=>`<div class="${x.best?'best':''}"><p>${x.name}${x.best?'（おすすめ）':''}</p><b>${sgn(x.profit)}</b><small>${sgn(x.lo)}〜${sgn(x.hi)}</small></div>`).join('')}</div>
<h3>相場</h3>${p.market}${p.memo}<h3>出品の下書き</h3>${p.draft}<h3>商品</h3>${p.spec}</div>`});''')

# 5 利益レンジの帯グラフが主役。0の線＝損益分岐
V[5]=dict(font=ARCH,css='''
:root{--nv:#14213d;--ac:#0b7a55;--max:860px}
.A{font-family:Archivo,sans-serif}
#head{background:var(--nv);color:#fff}
.hd{max-width:var(--max);margin:0 auto;padding:18px 16px 16px}
.hd h1{font-size:15px;font-weight:800;opacity:.8}
.hd .big{font-size:40px;font-weight:800;line-height:1.1;margin-top:6px}.hd .big small{font-size:14px;font-weight:700;opacity:.75;margin-left:6px}
.hd p{font-size:13px;opacity:.8;margin-top:4px}
.lg{display:flex;gap:14px;font-size:12px;color:var(--sub);max-width:var(--max);margin:0 auto;padding:0 16px 6px}.lg i{display:inline-block;width:14px;height:6px;border-radius:3px;margin-right:5px;vertical-align:middle}
#list{max-width:var(--max);margin:0 auto;padding:0 16px}
.rr{padding:14px 0;border-bottom:1px solid var(--line)}
.rr .tp{display:flex;justify-content:space-between;gap:10px;align-items:baseline}
.rr .nm{font-size:15px;font-weight:700;line-height:1.35}.rr .mt{font-size:12px;color:var(--sub)}
.rr .v{text-align:right;flex:0 0 auto}.rr .v b{font-size:19px;font-weight:800;color:var(--ac)}.rr .v b.neg{color:var(--neg)}.rr .v span{display:block;font-size:12px;color:var(--sub);font-weight:700}
.ch{position:relative;margin-top:8px}
.ln{position:relative;height:14px;margin:4px 0}
.ln .r{position:absolute;top:4px;height:6px;border-radius:3px}.ln .d{position:absolute;top:0;width:14px;height:14px;margin-left:-7px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.2)}
.e .r,.e .d,.lg .e{background:var(--nv)}.m .r,.m .d,.lg .m{background:#e0503b}
.z{position:absolute;top:-4px;bottom:-4px;width:0;border-left:1.5px dashed #7a8087}
.z span{position:absolute;top:-16px;left:-14px;font-size:12px;color:var(--sub);white-space:nowrap}
.ln .t{position:absolute;right:0;top:-2px;font-size:12px;font-weight:700;color:var(--sub)}
.sl{display:inline-block;font-size:12px;font-weight:800;padding:0 6px;border-radius:4px;background:var(--tile);margin-right:4px}.sl.sold{background:var(--ink);color:#fff}.sl.listed{background:#fff3cf}
#dt{display:none}body.open #list,body.open .flt,body.open .lg,body.open .cam{display:none}body.open #dt{display:block}
.pg{max-width:var(--max);margin:0 auto;padding:0 16px 40px}
.bk5{min-height:44px;font-weight:800;font-size:14px;margin:6px 0}
.dh{display:grid;grid-template-columns:64px 1fr;gap:14px;align-items:center}
.ph{width:64px;height:64px;background:var(--tile);border-radius:10px;padding:10px;color:#444}
.dh .nm{font-size:19px;font-weight:800;line-height:1.35}.md{font-size:13px;color:var(--sub)}
.pg h3{font-size:15px;font-weight:800;margin:26px 0 10px;display:flex;justify-content:space-between;align-items:center}
.wf{margin-bottom:16px}.wf p{display:flex;justify-content:space-between;font-size:14px;font-weight:800;margin-bottom:6px}.wf p b{font-size:22px;color:var(--ac)}.wf p b.neg{color:var(--neg)}
.st5{display:flex;height:34px;border-radius:6px;overflow:hidden;font-size:12px;font-weight:700}
.st5 span{display:flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;min-width:2px}
.s-c{background:#c9cdd2}.s-f{background:#e4c46a}.s-s{background:#a9c6e3}.s-p{background:var(--ac);color:#fff}
.wfl{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--sub);margin-top:6px}.wfl i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:-1px}
.big5 .ln{height:22px}.big5 .ln .r{top:7px;height:8px}.big5 .ln .d{top:2px;width:18px;height:18px;margin-left:-9px}.big5 .ax{display:flex;justify-content:space-between;font-size:12px;color:var(--sub);margin-top:4px}
.pg .memo{margin-top:12px}
''',js='''
let LO=0,HI=0;
const sc=it=>{const c=calc(it);return[c.ebay&&['e',c.ebay],c.mer&&['m',c.mer]].filter(Boolean)};
const x=v=>((v-LO)/(HI-LO)*100).toFixed(2)+'%';
const chart=(it,big)=>`<div class="ch ${big?'big5':''}"><div class="z" style="left:${x(0)}"><span>±0</span></div>${sc(it).map(([k,r])=>`<div class="ln ${k}"><i class="r" style="left:${x(r.lo)};width:calc(${x(r.hi)} - ${x(r.lo)})"></i><i class="d" style="left:${x(r.profit)}"></i></div>`).join('')}${big?`<div class="ax num"><span>${yen(LO)}</span><span>${sgn(HI)}</span></div>`:''}</div>`;
function scale(L){const v=L.filter(has).flatMap(i=>sc(i).flatMap(([,r])=>[r.lo,r.hi]));LO=Math.min(-1000,...v);HI=Math.max(1000,...v)*1.04}
S.start({paneAt:99999,
head:s=>`<div class="hd"><h1>うりどき　手元の在庫${s.n}件を相場どおりに売ると</h1><p class="big num A">${sgn(s.exp)}<small>見込み利益</small></p><p class="num">仕入れ ${yen(s.cost)}　売却済 ${s.sold}件で ${sgn(s.got)}</p></div>`,
list:L=>{scale(S.I);return`<p class="lg" style="padding:0 0 8px"><span><i class="e"></i>eBay</span><span><i class="m"></i>メルカリ</span><span>帯＝利益のレンジ　●＝中央値　点線＝損益ゼロ</span></p>`+L.map(it=>{const c=has(it)&&calc(it);return`<article class="rr" data-id="${it.id}"><div class="tp"><div><p class="nm">${it.name}</p><p class="mt num"><span class="sl ${it.st}">${ST[it.st]}</span>仕入れ ${yen(it.cost)}</p></div><div class="v num A">${c?`<b class="${c.exp<0?'neg':''}">${sgn(c.exp)}</b><span>${it.st==='sold'?CH[it.sold.ch]+'で売却':CH[it.lch||c.best]}</span>`:'<span>相場を調べています</span>'}</div></div>${c?chart(it):''}</article>`}).join('')},
detail:(it,p)=>{scale(S.I);const P=p.profit;return`<div class="pg"><button class="bk5" data-close>‹ 一覧へ</button><div class="dh">${p.photo}<div>${p.title}${p.src}</div></div>
<h3>利益のレンジ<span class="lg" style="padding:0"><span><i class="e"></i>eBay</span><span><i class="m"></i>メルカリ</span></span></h3>${chart(it,1)}
<h3>売値の内訳</h3>${P.map(r=>{const w=v=>(Math.max(v,0)/r.price*100).toFixed(1)+'%';return`<div class="wf"><p><span>${r.name}${r.best?'（おすすめ）':''}　売値 ${yen(r.price)}</span><b class="num A ${r.profit<0?'neg':''}">${sgn(r.profit)}</b></p><div class="st5 num"><span class="s-c" style="width:${w(it.cost)}">仕入れ</span><span class="s-f" style="width:${w(r.fee)}"></span><span class="s-s" style="width:${w(r.ship)}"></span><span class="s-p" style="width:${w(r.profit)}">利益</span></div></div>`}).join('')}
<p class="wfl"><span><i class="s-c"></i>仕入れ</span><span><i class="s-f"></i>手数料</span><span><i class="s-s"></i>送料</span><span><i class="s-p"></i>利益</span></p>
<h3>相場</h3>${p.market}${p.memo}<h3>商品</h3>${p.spec}<h3>出品の下書き</h3>${p.draft}<h3>ステータス</h3>${p.status}</div>`}});''')

for n,v in V.items():
    open(f'{n}/index.html','w').write(f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex">
<title>うりどき（仮）案{n} | せどりアプリ</title><link rel="icon" href="../favicon.svg">{v['font']}<link rel="stylesheet" href="../shared/base.css"><style>{v['css']}</style></head>
<body><script src="../shared/core.js"></script><script>{COMMON_JS}{v['js']}</script></body></html>''')
print('ok')
