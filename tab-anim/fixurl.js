/* <base>をapp/に向けているので、本番の replaceState('#tab') がapp/へ飛ばないよう自分のURLに付け直す */
{const r=history.replaceState.bind(history);history.replaceState=(s,t,u)=>r(s,t,typeof u==='string'&&u[0]==='#'?location.pathname+u:u)}
/* 本番と同じドメインなので、試しに触った追加・削除が本番の在庫に書き込まれないよう保存先を別キーへ逃がす（読むのは本番の続きから） */
{const P='tabanim:',S=Storage.prototype,g=S.getItem,s=S.setItem,r=S.removeItem;
S.getItem=function(k){const v=g.call(this,P+k);return v!==null?v:g.call(this,k)};
S.setItem=function(k,v){return s.call(this,P+k,v)};S.removeItem=function(k){return r.call(this,P+k)}}
