const BASE_CSS = `
*{box-sizing:border-box}
:root{
  --bg:#0a0a0c;--card:#121215;--field:#0d0d10;
  --line:rgba(255,255,255,.09);--line-hi:rgba(255,255,255,.2);
  --fg:#f5f5fa;--muted:#8a8a98;--brick:#b8402c;--brick-hi:#cf5038;--cream:#f4efe6;
}
body{font:12.5px/1.5 -apple-system,BlinkMacSystemFont,var(--vscode-font-family);color:var(--fg);margin:0}
input,textarea,select{
  width:100%;background:var(--field);color:var(--fg);
  border:1px solid var(--line);border-radius:10px;padding:8px 11px;
  font:inherit;transition:border-color .15s,background .15s;
}
select{
  appearance:none;padding-right:30px;cursor:pointer;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238a8a98' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 10px center;
}
select option{background:#121215;color:#f5f5fa}
textarea{min-height:84px;resize:vertical;font-family:var(--vscode-editor-font-family,monospace);font-size:12px;line-height:1.5}
input:hover,textarea:hover,select:hover{border-color:rgba(255,255,255,.15)}
input:focus-visible,textarea:focus-visible,select:focus-visible,button:focus-visible{outline:1px solid var(--line-hi);border-color:var(--line-hi)}
.btn{
  display:inline-flex;flex-direction:row;flex-wrap:nowrap;align-items:center;justify-content:center;gap:6px;
  height:34px;padding:0 16px;border:none;border-radius:999px;cursor:pointer;
  background:#f5f5f5;color:#0a0a0a;font:600 12px/1 var(--vscode-font-family);white-space:nowrap;
  transition:background .15s,transform .12s;
}
.btn:hover:not(:disabled){background:#fff}
.btn:active:not(:disabled){transform:scale(.97)}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn svg{width:13px;height:13px;flex-shrink:0}
.btn.sec,.ibtn{
  background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));
  color:#cfcfda;border:1px solid rgba(255,255,255,.12);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 2px 8px rgba(0,0,0,.3);
  backdrop-filter:blur(12px);
  transition:background .15s,border-color .15s,color .15s,transform .12s;
}
.btn.sec:hover:not(:disabled),.ibtn:hover{
  background:linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,.06));
  border-color:rgba(255,255,255,.22);color:#fff;
}
.btn.sec:active:not(:disabled),.ibtn:active{transform:scale(.95)}
.btn.icon{width:34px;padding:0;flex:0 0 auto}
.ibtn{width:28px;height:28px;border-radius:999px;cursor:pointer;font-size:13px;display:inline-flex;align-items:center;justify-content:center}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
`;

module.exports = { BASE_CSS };
