const { getConfig } = require('../config');
const { getRepos, getTargetRepo, getScopeInfo } = require('../git');
const { fetchModels } = require('../http');
const { generateCommitMessage } = require('../commit');
const { openSettingsPanel } = require('./settings');
const { onLog } = require('../log');
const fs = require('fs');
const path = require('path');

const readMedia = (name) => fs.readFileSync(path.join(__dirname, '..', '..', 'media', name), 'utf8')
  .replace(/(<svg\b[^>]*?)\s+width="\d+"\s+height="\d+"/, '$1');

const HTML = `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><style>
*{box-sizing:border-box}
:root{--brick:#b8402c;--brick-hi:#cf5038;--cream:#f4efe6;--line:var(--vscode-panel-border,rgba(128,128,128,.2));--muted:var(--vscode-descriptionForeground)}
body{font:12px/1.45 var(--vscode-font-family);color:var(--vscode-foreground);padding:12px;margin:0;display:flex;flex-direction:column;gap:12px}
.top{display:flex;align-items:center;justify-content:space-between;padding-bottom:10px;border-bottom:1px solid var(--line)}
.brand{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:700}
.mascot{width:20px;height:20px;padding:3px;border-radius:5px;background:var(--brick);color:var(--cream);display:inline-flex;align-items:center;justify-content:center}
.mascot svg{width:14px;height:14px}
.actions{display:flex;gap:6px}
.ibtn{background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 2px 8px rgba(0,0,0,.3);backdrop-filter:blur(12px);color:#cfcfda;cursor:pointer;width:28px;height:28px;border-radius:999px;font-size:13px;display:inline-flex;align-items:center;justify-content:center;transition:background .15s,border-color .15s,color .15s,transform .12s}
.ibtn:hover{background:linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,.06));border-color:rgba(255,255,255,.22);color:#fff}
.ibtn:active{transform:scale(.94)}
.sec{display:flex;flex-direction:column;gap:6px}
.sec-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.label{font-size:11px;font-weight:600;color:var(--muted)}
#scope{font-size:11px;color:var(--muted);white-space:nowrap}
#scope b{color:var(--vscode-foreground);font-weight:600}
select,textarea{width:100%;background:var(--vscode-input-background);color:var(--vscode-input-foreground);border:1px solid var(--vscode-input-border,var(--line));border-radius:4px;padding:6px 8px;font:inherit}
select{background:var(--vscode-dropdown-background);color:var(--vscode-dropdown-foreground)}
textarea{min-height:96px;resize:vertical;font-family:var(--vscode-editor-font-family,monospace);font-size:12px;line-height:1.5}
select:focus-visible,textarea:focus-visible,button:focus-visible{outline:1px solid var(--brick-hi);outline-offset:1px}
.sw{display:flex;align-items:center;justify-content:space-between;font-size:11.5px;color:var(--muted);cursor:pointer;user-select:none}
.sw input{position:absolute;opacity:0;pointer-events:none}
.track{width:30px;height:17px;border-radius:999px;background:rgba(128,128,128,.32);position:relative;transition:background .15s;flex-shrink:0}
.track::after{content:'';position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:#fff;transition:transform .16s ease}
.sw input:checked+.track{background:var(--brick)}
.sw input:checked+.track::after{transform:translateX(13px)}
.cnt{font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums;white-space:nowrap}
.row{display:flex;gap:6px}
.btn{flex:1;display:flex;flex-direction:row;flex-wrap:nowrap;align-items:center;justify-content:center;gap:5px;height:32px;padding:0 12px;border:none;border-radius:999px;cursor:pointer;background:#f5f5f5;color:#0a0a0a;font:600 12px/1 var(--vscode-font-family);white-space:nowrap}
.btn:hover:not(:disabled){background:#fff}
.btn.sec{flex:0 0 auto;flex-shrink:0;padding:0 12px;background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));color:#cfcfda;border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 2px 8px rgba(0,0,0,.3);backdrop-filter:blur(12px);transition:background .15s,border-color .15s,color .15s,transform .12s}
.btn.sec:hover:not(:disabled){background:linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,.06));border-color:rgba(255,255,255,.22);color:#fff}
.btn.sec:active:not(:disabled){transform:scale(.96)}
.btn.icon{width:32px;padding:0}
.btn:disabled{opacity:.45;cursor:not-allowed}
.btn svg{width:12px;height:12px;flex-shrink:0}
.skel{display:none;flex-direction:column;gap:8px;padding:10px;border-radius:4px;border:1px solid var(--vscode-input-border,var(--line));background:var(--vscode-input-background);min-height:96px}
.skel.show{display:flex}
.skel-bar{height:10px;border-radius:4px;background:linear-gradient(90deg,rgba(255,255,255,.05) 25%,rgba(255,255,255,.13) 50%,rgba(255,255,255,.05) 75%);background-size:200% 100%;animation:shimmer 1.3s infinite}
.skel-sel{height:30px;border-radius:4px;display:none}
.skel-sel.show{display:block}
@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}
#status{display:none;font-size:11.5px;color:var(--muted);word-break:break-word}
#status.show{display:block}#status.err{color:var(--vscode-errorForeground)}
details{border-top:1px solid var(--line);padding-top:10px;font-size:11px;color:var(--muted)}
summary{cursor:pointer;user-select:none;font-weight:600}
summary:hover{color:var(--vscode-foreground)}
#logs{margin-top:6px;max-height:120px;overflow-y:auto;white-space:pre-wrap;word-break:break-all;font:11px/1.45 var(--vscode-editor-font-family,monospace)}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body>
<template id="spin">%%SPIN%%</template>
<div class="top">
  <span class="brand"><span class="mascot">%%ICON%%</span>Asterisk Commit</span>
  <div class="actions"><button id="refresh" class="ibtn" title="Refresh">&#8635;</button><button id="settings" class="ibtn" title="Settings">&#9881;</button></div>
</div>
<div class="sec">
  <div class="sec-head"><span class="label">Model</span><span id="scope">Checking...</span></div>
  <select id="repo" style="display:none"></select>
  <div id="modelSkel" class="skel-bar skel-sel show"></div>
  <select id="model" style="display:none"></select>
  <label class="sw"><span>Auto-rotate on error</span><input id="rotate" type="checkbox" checked/><span class="track"></span></label>
</div>
<div class="sec">
  <div class="sec-head"><span class="label">Commit message</span><span id="cnt" class="cnt">0 chars</span></div>
  <div id="msgSkel" class="skel"><div class="skel-bar" style="width:72%"></div><div class="skel-bar" style="width:92%"></div><div class="skel-bar" style="width:48%"></div></div>
  <textarea id="msg" placeholder="Generated message appears here..."></textarea>
  <div class="row"><button id="gen" class="btn">Generate</button><button id="copy" class="btn sec icon" title="Copy"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button><button id="apply" class="btn sec" title="Ctrl+Enter">Apply</button></div>
</div>
<div id="status"></div>
<details><summary>Log</summary><div id="logs"></div></details>
<script>
const vscode=acquireVsCodeApi(),$=id=>document.getElementById(id);
let allModels=[];
const render=()=>{$('model').innerHTML=allModels.length?allModels.map(id=>'<option value="'+id+'">'+id+'</option>').join(''):'<option value="">No models</option>';};
const setBusy=b=>{$('gen').disabled=$('apply').disabled=$('copy').disabled=b;$('gen').innerHTML=b?$('spin').innerHTML+'Generating':'Generate';$('msg').style.display=b?'none':'';$('msgSkel').classList.toggle('show',b);};
const setModelsLoading=b=>{$('model').style.display=b?'none':'';$('modelSkel').classList.toggle('show',b);};
const show=(t,e)=>{$('status').textContent=t;$('status').className='show'+(e?' err':'');};
const setScope=s=>{const el=$('scope');
  if(!s||s.mode==='clean')el.textContent='No changes';
  else el.innerHTML='<b>'+s.count+'</b> '+(s.mode==='staged'?'staged':'changed');};
const updCnt=()=>$('cnt').textContent=$('msg').value.length+' chars';
$('msg').oninput=updCnt;
const copySvg=$('copy').innerHTML;
$('copy').onclick=()=>{if(!$('msg').value.trim())return show('Commit message is empty.',true);navigator.clipboard.writeText($('msg').value);$('copy').textContent='✓';setTimeout(()=>$('copy').innerHTML=copySvg,1200);};
$('repo').onchange=()=>vscode.postMessage({type:'scope',repoRoot:$('repo').value});
$('refresh').onclick=()=>{setModelsLoading(true);vscode.postMessage({type:'loadModels',force:true,repoRoot:$('repo').value});};
$('settings').onclick=()=>vscode.postMessage({type:'settings'});
$('msg').onkeydown=e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&$('msg').value.trim())vscode.postMessage({type:'apply',text:$('msg').value,repoRoot:$('repo').value});};
$('gen').onclick=()=>{setBusy(true);$('status').className='';vscode.postMessage({type:'generate',model:$('model').value,autoRotate:$('rotate').checked,repoRoot:$('repo').value});};
$('apply').onclick=()=>{$('msg').value.trim()?vscode.postMessage({type:'apply',text:$('msg').value,repoRoot:$('repo').value}):show('Commit message is empty.',true);};
window.addEventListener('message',({data})=>{
  if(data.type==='log'){$('logs').textContent+=($('logs').textContent?'\\n':'')+data.text;$('logs').scrollTop=$('logs').scrollHeight;return;}
  if(data.type==='repos'){const r=data.repos||[];$('repo').style.display=r.length>1?'block':'none';$('repo').innerHTML=r.map(x=>'<option value="'+x.path+'">'+x.name+'</option>').join('');if(data.selected)$('repo').value=data.selected;return;}
  if(data.type==='scope')return setScope(data.scope);
  setBusy(false);
  if(data.type==='models'){setModelsLoading(false);allModels=data.models||[];render();if(data.selected&&[...$('model').options].some(o=>o.value===data.selected))$('model').value=data.selected;}
  else if(data.type==='result'){$('msg').value=data.text;updCnt();show('Generated via '+(data.usedModel||'model')+(data.usedProxy?' ('+data.usedProxy+')':'')+'.');}
  else if(data.type==='error')show(data.text,true);
  else if(data.type==='applied')show('Applied to Git input.');
});
vscode.postMessage({type:'loadModels'});
</script></body></html>`;

function createSidebarProvider() {
  let cachedModels = [];
  let cachedAt = 0;
  return {
    resolveWebviewView(view) {
      view.webview.options = { enableScripts: true };
      view.webview.html = HTML
        .replace('%%ICON%%', () => readMedia('icon.svg'))
        .replace('%%SPIN%%', () => readMedia('loading.svg'));
      const pushScope = async (repoRoot) => {
        const repos = getRepos();
        const active = getTargetRepo(repoRoot);
        view.webview.postMessage({
          type: 'repos',
          repos: repos.map((r) => ({ path: r.rootUri.fsPath, name: path.basename(r.rootUri.fsPath) })),
          selected: active?.rootUri.fsPath || '',
        });
        const scope = active ? await getScopeInfo(active.rootUri.fsPath) : { mode: 'clean', count: 0 };
        view.webview.postMessage({ type: 'scope', scope });
      };
      view.onDidDispose(onLog((text) => view.webview.postMessage({ type: 'log', text })));
      view.onDidChangeVisibility(() => { if (view.visible) pushScope(); });
      view.webview.onDidReceiveMessage(async (data) => {
        if (data.type === 'scope') return pushScope(data.repoRoot);
        if (data.type === 'loadModels') {
          pushScope(data.repoRoot);
          const cfg = getConfig();
          if (data.force || !cachedModels.length || Date.now() - cachedAt >= 5 * 60 * 1000) {
            try {
              if (!cfg.apiKey || !cfg.baseUrl) view.webview.postMessage({ type: 'error', text: 'Set Base URL & API Key in Settings.' });
              else { cachedModels = await fetchModels(cfg.baseUrl, cfg.apiKey, cfg.proxies); cachedAt = Date.now(); }
            } catch (err) {
              cachedModels = cfg.model ? [cfg.model] : [];
              view.webview.postMessage({ type: 'error', text: `Models: ${err.message}` });
            }
          }
          view.webview.postMessage({ type: 'models', models: cachedModels, selected: cfg.model });
        } else if (data.type === 'generate') {
          try {
            const { repo, message, usedModel, usedProxy } = await generateCommitMessage({
              model: data.model, autoRotate: data.autoRotate, models: cachedModels, repoRoot: data.repoRoot,
            });
            repo.inputBox.value = message;
            view.webview.postMessage({ type: 'result', text: message, usedModel, usedProxy });
          } catch (err) {
            view.webview.postMessage({ type: 'error', text: err.message });
          }
          pushScope(data.repoRoot);
        } else if (data.type === 'settings') {
          openSettingsPanel();
        } else if (data.type === 'apply' && data.text) {
          const repo = getTargetRepo(data.repoRoot);
          if (!repo) return view.webview.postMessage({ type: 'error', text: 'No git repository found.' });
          repo.inputBox.value = data.text;
          view.webview.postMessage({ type: 'applied' });
        }
      });
    },
  };
}

module.exports = { createSidebarProvider };
