# トップ管理画面5案を書き出す。python3 tools/mk-home.py（各案は CSS と window.HOME だけ持つ。集計は home/home.js）
import os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
HEAD='''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="robots" content="noindex">
<title>案{n} {t}｜ウリドキ トップ画面</title><meta name="theme-color" content="#0A4F42">
<link rel="icon" type="image/png" href="../../app/img/logo/favicon-32.png">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;700;800&family=Noto+Sans+JP:wght@400;700;900&display=swap" rel="stylesheet">
<base href="../../app/"><link rel="stylesheet" href="app.css?v=20261207p"><link rel="stylesheet" href="../home/common.css">
<style>{css}</style></head><body><script src="../home/fixurl.js"></script><script src="app.js?v=20261207p"></script>
<script src="../home/home.js"></script><script>{js}</script></body></html>
'''
H='const {yen,md,TC}=U;const ph=x=>x.ph?`<img src="${x.ph}" alt="">`:`<i style="background:${x.col}"></i>`;\nconst EV={add:TC.stock,mkt:TC.research,sold:TC.sell};\n'
V={}

V[1]=dict(t='数字カード',css='''
.k1{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.k1 button{background:#fff;border-radius:12px;padding:14px 14px 12px;border-top:4px solid var(--c);display:grid;gap:2px;align-content:start}
.k1 button b{font:800 30px/1.15 Archivo;font-variant-numeric:tabular-nums}.k1 button b small{font:700 14px "Noto Sans JP";margin-left:2px}
.k1 button p{font-size:12px;color:var(--sub)}.k1 .to{margin-top:8px}
.k1 .hero{grid-column:1/-1;background:var(--ac);color:#fff;border-top:0;padding:18px 16px 16px}
.k1 .hero .lbl,.k1 .hero p,.k1 .hero .to{color:#fff}.k1 .hero b{font-size:48px}.k1 .hero p{opacity:.85}
.ev{background:#fff;border-radius:12px;padding:4px 14px}
.ev button{display:grid;grid-template-columns:44px 1fr auto;gap:10px;align-items:center;padding:11px 0;border-bottom:1px solid #ECE9E3}.ev button:last-child{border:0}
.ev .d{font:700 13px Archivo;color:var(--sub)}.ev b{font-size:13px;display:block}.ev p{font-size:12px;color:var(--sub)}.ev .v{font:800 14px Archivo;white-space:nowrap}
.sc{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.sc button{background:#fff;border-radius:12px;padding:12px 14px;border-left:4px solid var(--c)}.sc b{display:block;font-size:14px}.sc p{font-size:12px;color:var(--sub)}
''',js=H+'''window.HOME=a=>`
<p class="lbl" style="margin-bottom:8px">${md(a.today)} 時点の全体</p>
<div class="k1">
<button class="hero" data-go="stock"><span class="lbl">見込み利益</span><b>${yen(a.exp)}</b><p>在庫と出品中が相場どおりに売れたら</p><span class="to">在庫で内訳を見る</span></button>
<button data-go="stock" style="--c:${TC.stock}"><span class="lbl">在庫</span><b>${a.stock.length}<small>点</small></b><p>仕入れ ${yen(a.cost)}</p><span class="to">在庫</span></button>
<button data-go="sell" style="--c:${TC.sell}"><span class="lbl">出品中</span><b>${a.listed.length}<small>件</small></b><p>仕入れ ${yen(a.listedCost)}</p><span class="to">販売</span></button>
<button data-go="sell" style="--c:${TC.sell}"><span class="lbl">販売済</span><b>${a.sold.length}<small>件</small></b><p>売上 ${yen(a.sales)}</p><span class="to">販売</span></button>
<button data-go="sell" style="--c:${TC.sell}"><span class="lbl">実利益</span><b>${yen(a.real)}</b><p>売れて確定した分</p><span class="to">販売</span></button>
</div>
<h3>最近の動き</h3><div class="ev">${a.ev.slice(0,5).map(e=>`<button data-go="${e.go}"><span class="d">${md(e.d)}</span><span><b>${e.t}</b><p>${e.n}</p></span><span class="v" style="color:${EV[e.k]}">${e.v}</span></button>`).join('')}</div>
<div class="sc"><button data-go="research" style="--c:${TC.research}"><b>相場を調べる</b><p>${a.todo.filter(t=>t.go==='research').length}件</p></button><button data-go="set" style="--c:${TC.set}"><b>設定</b><p>1ドル＝¥${a.cfg.rate}</p></button></div>`;''')

V[2]=dict(t='グラフ',css='''
.cd{background:#fff;border-radius:12px;padding:16px 16px 14px;margin-bottom:10px}
.cd>button{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}
.cd h2{font-size:14px;font-weight:900}
.big{font:800 40px/1.1 Archivo;color:var(--ac)}.big+p{font-size:12px;color:var(--sub);margin:2px 0 14px}
.bar{display:flex;height:28px;border-radius:6px;overflow:hidden;gap:2px}.bar i{display:block}
.lg{display:grid;grid-template-columns:12px 1fr auto;gap:4px 8px;align-items:center;font-size:13px;margin-top:12px}.lg i{width:10px;height:10px;border-radius:2px}.lg b{font:700 13px Archivo;text-align:right}
.lg .t{font-weight:900}.lg .t+b{color:var(--ac);font-size:15px}
.hb{display:grid;grid-template-columns:64px 1fr;gap:8px 10px;align-items:center;font-size:13px;font-weight:700}
.hb div{height:22px;background:#EDEBE6;border-radius:4px;position:relative}.hb div i{display:block;height:100%;border-radius:4px}
.hb div b{position:absolute;right:6px;top:0;line-height:22px;font:800 13px Archivo}
.mo{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;align-items:end;height:110px;border-bottom:1px solid var(--ink);position:relative}
.mo div{display:flex;flex-direction:column;justify-content:flex-end;height:100%}.mo i{display:block;background:var(--tc2);border-radius:3px 3px 0 0;min-height:2px}
.ml{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;font:700 12px Archivo;color:var(--sub);text-align:center;margin-top:4px}
.mo p{position:absolute;inset:0 0 auto;top:36%;text-align:center;font-size:12px;color:var(--sub)}
.st{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.st button{background:#fff;border-radius:12px;padding:12px;text-align:center}.st b{display:block;font:800 22px Archivo}.st span{font-size:12px;color:var(--sub);font-weight:700}
''',js=H+'''const MON=t=>{const r=[];let y=+t.slice(0,4),m=+t.slice(5,7);for(let i=0;i<6;i++){r.unshift([y,m]);if(--m<1){m=12;y--}}return r};
window.HOME=a=>{const G=a.gross||1,seg=[['仕入れ',a.costM,'#9B978F'],['手数料',a.fee,'#C9C4BB'],['送料',a.ship,'#DDD8CF'],['利益',a.exp,'var(--ac)']];
const mx=Math.max(a.ch.ebay,a.ch.merc,1),ms=MON(a.today),mv=ms.map(([y,m])=>a.mon[`${y}-${String(m).padStart(2,'0')}`]||0),mm=Math.max(...mv,1);
return `<div class="st"><button data-go="stock"><b>${a.stock.length}</b><span>在庫</span></button><button data-go="sell"><b>${a.listed.length}</b><span>出品中</span></button><button data-go="sell"><b>${a.sold.length}</b><span>販売済</span></button></div>
<h3>見込み利益の内訳<button class="to" data-go="stock" style="--c:${TC.stock};width:auto">在庫</button></h3>
<div class="cd"><div class="big">${yen(a.exp)}</div><p>見込み売上 ${yen(a.gross)} のうち、手元に残る分</p>
<div class="bar" role="img" aria-label="見込み売上の内訳">${seg.map(s=>`<i style="flex:${Math.max(s[1],0)/G};background:${s[2]}"></i>`).join('')}</div>
<div class="lg">${seg.map(s=>`<i style="background:${s[2]}"></i><span${s[0]=='利益'?' class="t"':''}>${s[0]}</span><b>${yen(s[0]=='利益'?s[1]:-s[1])}</b>`).join('')}</div></div>
<h3>売り先で比べる<button class="to" data-go="research" style="--c:${TC.research};width:auto">調査</button></h3>
<div class="cd"><div class="hb">${[['eBay',a.ch.ebay],['メルカリ',a.ch.merc]].map(([l,v])=>`<span>${l}</span><div><i style="width:${Math.max(v,0)/mx*100}%;background:${v===Math.max(a.ch.ebay,a.ch.merc)?'var(--ac)':'#9B978F'}"></i><b>${yen(v)}</b></div>`).join('')}</div>
<p class="sample" style="margin:10px 0 0">1ドル＝¥${a.cfg.rate}・手数料 eBay ${a.cfg.fee.ebay}%／メルカリ ${a.cfg.fee.merc}%　<button data-go="set" style="width:auto;font-weight:700;color:${TC.set}">設定 →</button></p></div>
<h3>月ごとの実利益<button class="to" data-go="sell" style="--c:${TC.sell};width:auto">販売</button></h3>
<div class="cd" style="--tc2:${TC.sell}"><div class="mo">${mv.map(v=>`<div><i style="height:${Math.max(v,0)/mm*100}%"></i></div>`).join('')}${a.sold.length?'':'<p>まだ売れていません</p>'}</div>
<div class="ml">${ms.map(([y,m])=>`<span>${m}月</span>`).join('')}</div>
<div class="lg"><i style="background:${TC.sell}"></i><span>売上 ${a.sold.length}件</span><b>${yen(a.sales)}</b><i></i><span class="t">実利益</span><b style="color:${TC.sell}">${yen(a.real)}</b></div></div>`}''')

V[3]=dict(t='やることリスト',css='''
.sm{display:grid;grid-template-columns:repeat(3,1fr);background:#fff;border-radius:12px;padding:12px 0}
.sm button{text-align:center;border-left:1px solid #ECE9E3}.sm button:first-child{border:0}.sm b{display:block;font:800 18px Archivo}.sm span{font-size:12px;color:var(--sub);font-weight:700}
.td button{display:grid;grid-template-columns:22px 1fr auto;gap:12px;align-items:center;background:#fff;border-radius:12px;padding:14px;margin-bottom:8px;border-left:4px solid var(--c)}
.td .ck{width:22px;height:22px;border:2px solid var(--c);border-radius:50%}
.td b{font-size:15px;display:block}.td p{font-size:12px;color:var(--sub)}
.td .later{background:transparent;border:1px dashed #BDB8AF;border-left:4px solid #BDB8AF}.td .later .ck{border-style:dashed}
.tl{position:relative;padding-left:20px}.tl::before{content:"";position:absolute;left:5px;top:8px;bottom:8px;width:2px;background:#D7D3CB}
.tl button{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:8px 0;position:relative}
.tl button::before{content:"";position:absolute;left:-20px;top:13px;width:12px;height:12px;border-radius:50%;background:var(--c);box-shadow:0 0 0 3px var(--bg)}
.tl .d{grid-column:1/-1;font:700 12px Archivo;color:var(--sub)}.tl b{font-size:14px}.tl b span{font-weight:400;color:var(--sub);font-size:13px}.tl .v{font:800 14px Archivo;color:var(--c)}
.ft{display:flex;gap:16px;justify-content:center;margin-top:20px}.ft button{width:auto}
''',js=H+'''window.HOME=a=>{const now=a.todo.filter(t=>!t.later),lat=a.todo.filter(t=>t.later);
return `<div class="sm"><button data-go="stock"><b>${a.stock.length}点</b><span>在庫 ${yen(a.cost)}</span></button><button data-go="stock"><b style="color:var(--ac)">${yen(a.exp)}</b><span>見込み利益</span></button><button data-go="sell"><b>${a.sold.length}件</b><span>実利益 ${yen(a.real)}</span></button></div>
<h3>次にやること <span class="n">${now.length}</span></h3><div class="td">${now.map(t=>`<button data-go="${t.go}" style="--c:${TC[t.go]}"><span class="ck"></span><span><b>${t.t}</b><p>${t.n}・${t.v}</p></span><span class="to">${{research:'調査',stock:'在庫',sell:'販売'}[t.go]}</span></button>`).join('')||'<p class="empty">いまはありません</p>'}
${lat.map(t=>`<button class="later" data-go="${t.go}" style="--c:${TC[t.go]}"><span class="ck"></span><span><b>${t.t}</b><p>${t.n}・${t.v}</p></span><span class="to">調査</span></button>`).join('')}</div>
<h3>最近の動き</h3><div class="tl">${a.ev.slice(0,6).map(e=>`<button data-go="${e.go}" style="--c:${EV[e.k]}"><span class="d">${md(e.d)}</span><b>${e.t} <span>${e.n}</span></b><span class="v">${e.v}</span></button>`).join('')}</div>
<div class="ft"><button class="to" data-go="add" style="--c:${TC.add}">仕入れを追加</button><button class="to" data-go="set" style="--c:${TC.set}">設定</button></div>`}''')

V[4]=dict(t='写真タイル',css='''
.tt{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}.tt b{font:800 26px Archivo;color:var(--ac)}.tt p{font-size:12px;color:var(--sub);text-align:right}
.gr{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.gr button{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:#fff}
.gr img,.gr i{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.gr .bd{position:absolute;left:8px;top:8px;background:var(--ac);color:#fff;font:800 14px Archivo;padding:3px 8px;border-radius:6px}
.gr .bd small{font:700 12px "Noto Sans JP";margin-left:4px}
.gr .nm{position:absolute;left:0;right:0;bottom:0;padding:24px 10px 10px;background:linear-gradient(transparent,rgba(0,0,0,.72));color:#fff}.gr .nm b{font-size:13px;display:block;line-height:1.35}.gr .nm span{font-size:12px;opacity:.85}
.gr .ad{border:2px dashed #BDB8AF;background:transparent;display:grid;place-content:center;justify-items:center;gap:6px;color:var(--sub);font-weight:700;font-size:13px}.gr .ad svg{width:32px;height:32px}
.gr .sl .bd{background:${sell}}
.ro{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ro button{background:#fff;border-radius:12px;padding:12px 14px;border-left:4px solid var(--c)}.ro b{display:block;font:800 18px Archivo}.ro span{font-size:12px;color:var(--sub);font-weight:700}
.rec{font-size:12px;color:var(--sub);margin-top:14px;text-align:center}.rec button{display:inline;width:auto;color:var(--ink);font-weight:700}
'''.replace('${sell}','#C2531B'),js=H+'''const tile=(x,sold)=>`<button data-go="${sold?'sell':x.status==='出品中'?'sell':'stock'}" class="${sold?'sl':''}">${ph(x)}${x.p||sold?`<span class="bd">${yen(sold?x.real:x.p.best.profit)}<small>${sold?'確定':x.p.best.label}</small></span>`:''}<span class="nm"><b>${x.name}</b><span>${x.shop}・${yen(x.cost)}</span></span></button>`;
window.HOME=a=>`<div class="tt"><div><span class="lbl">見込み利益</span><br><b>${yen(a.exp)}</b></div><p>在庫 ${a.stock.length}点・仕入れ ${yen(a.cost)}<br>出品中 ${a.listed.length}件</p></div>
<div class="gr">${[...a.stock,...a.listed].map(x=>tile(x)).join('')}<button class="ad" data-go="add"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>仕入れを追加</button></div>
<h3>売れたもの</h3>${a.sold.length?`<div class="gr">${a.sold.map(x=>tile(x,1)).join('')}</div>`:''}
<div class="ro"><button data-go="sell" style="--c:${TC.sell}"><b>${a.sold.length}件・${yen(a.sales)}</b><span>販売済・売上</span></button><button data-go="sell" style="--c:${TC.sell}"><b>${yen(a.real)}</b><span>実利益</span></button></div>
<p class="rec">${a.ev[0]?`最近の動き ${md(a.ev[0].d)} ${a.ev[0].t}（${a.ev[0].n}）<br>`:''}<button data-go="research">相場調査 →</button>　<button data-go="set">設定 →</button></p>`;''')

V[5]=dict(t='合計だけ',css='''
.one5{text-align:center;padding:28px 0 26px}
.one5 .lbl{letter-spacing:.2em}
.one5 b{display:block;font:800 76px/1 Archivo;letter-spacing:-.02em;color:var(--ac);margin:12px 0 10px;font-variant-numeric:tabular-nums}
.one5 p{font-size:13px;color:var(--sub)}
.lst{border-top:2px solid var(--ink)}
.lst button{display:grid;grid-template-columns:1fr auto auto;gap:12px;align-items:baseline;padding:16px 2px;border-bottom:1px solid #D7D3CB}
.lst span{font-size:14px;font-weight:700}.lst span small{display:block;font-size:12px;font-weight:400;color:var(--sub)}
.lst b{font:800 20px Archivo;font-variant-numeric:tabular-nums}.lst em{font-style:normal;color:var(--c);font-weight:700}
.ls{font-size:12px;color:var(--sub);text-align:center;margin-top:18px;line-height:1.8}
''',js=H+'''window.HOME=a=>`<div class="one5"><span class="lbl">見込み利益</span><b>${yen(a.exp)}</b><p>在庫と出品中が相場どおりに売れたら</p></div>
<div class="lst">
<button data-go="stock" style="--c:${TC.stock}"><span>在庫 ${a.stock.length}点<small>仕入れの合計</small></span><b>${yen(a.cost)}</b><em>→</em></button>
<button data-go="sell" style="--c:${TC.sell}"><span>販売済 ${a.sold.length}件<small>売上の合計</small></span><b>${yen(a.sales)}</b><em>→</em></button>
<button data-go="sell" style="--c:${TC.sell}"><span>実利益<small>売れて確定した分</small></span><b>${yen(a.real)}</b><em>→</em></button>
<button data-go="research" style="--c:${TC.research}"><span>相場を調べる<small>${a.todo.filter(t=>t.go==='research').map(t=>t.v)[0]||''}</small></span><b></b><em>→</em></button>
</div>
<p class="ls">${a.ev.slice(0,2).map(e=>`${md(e.d)}　${e.n}　${e.t}`).join('<br>')}<br><button data-go="set" style="width:auto;color:${TC.set};font-weight:700">設定 →</button></p>`;''')

for n,v in V.items():
    open(f'home/{n}/index.html','w').write(HEAD.replace('{n}',str(n)).replace('{t}',v['t']).replace('{css}',v['css']).replace('{js}',v['js']))
print('ok')
