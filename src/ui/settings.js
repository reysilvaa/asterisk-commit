const vscode = require('vscode');
const { DEFAULT_PROMPT, getConfig, saveConfig, saveProxies } = require('../config');
const { checkProxies } = require('../proxy');

let panel;

function openSettingsPanel() {
  if (panel) return panel.reveal();
  panel = vscode.window.createWebviewPanel('aiCommitCleanSettings', 'Asterisk Commit Settings', vscode.ViewColumn.One, { enableScripts: true });
  panel.onDidDispose(() => { panel = undefined; });

  panel.webview.onDidReceiveMessage(async (msg) => {
    if (msg.type === 'ready') {
      const cfg = getConfig();
      panel.webview.postMessage({
        type: 'init',
        defaultPrompt: DEFAULT_PROMPT,
        cfg: { ...cfg, extraWatermarkPatterns: cfg.extraWatermarkPatterns.join('\n'), proxies: cfg.proxies.join('\n') },
      });
    } else if (msg.type === 'save') {
      await saveConfig(msg.cfg || {});
      const cfg = getConfig();
      if (cfg.proxies.length) {
        checkProxies(cfg.proxies, cfg.baseUrl, async (surviving) => {
          await saveProxies(surviving);
          if (panel) panel.webview.postMessage({ type: 'proxies', value: surviving.join('\n') });
        });
      }
      panel.webview.postMessage({ type: 'saved' });
    }
  });

  panel.webview.html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><style>
*{box-sizing:border-box}
:root{--bg:#0a0a0c;--card:#121215;--field:#0d0d10;--line:rgba(255,255,255,.08);--line-hi:rgba(255,255,255,.16);--fg:#f5f5fa;--muted:#8a8a98;--brick:#b8402c}
body{font:13px/1.5 -apple-system,BlinkMacSystemFont,var(--vscode-font-family);background:var(--bg);color:var(--fg);padding:28px 24px;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:18px}
.head{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.kicker{font:500 10.5px/1 var(--vscode-editor-font-family,monospace);letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}
h2{margin:6px 0 0;font-size:24px;font-weight:500;letter-spacing:-.025em;color:#fff}
.desc{margin:4px 0 0;font-size:12.5px;color:var(--muted)}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:18px;display:flex;flex-direction:column;gap:12px}
.card-title{font-size:13.5px;font-weight:500;color:#fff}
.card-sub{font-size:11.5px;color:var(--muted);margin-top:2px}
.field{display:flex;flex-direction:column;gap:5px}
label{font-size:11.5px;font-weight:500;color:#c8c8d4}
.lrow{display:flex;align-items:center;justify-content:space-between;gap:8px}
input,textarea{width:100%;padding:8px 11px;background:var(--field);color:var(--fg);border:1px solid var(--line);border-radius:10px;font:inherit;transition:border-color .15s}
textarea{min-height:76px;resize:vertical;font-family:var(--vscode-editor-font-family,monospace);font-size:12px;line-height:1.5}
input:focus-visible,textarea:focus-visible,button:focus-visible{outline:1px solid var(--line-hi);border-color:var(--line-hi)}
.row{display:flex;align-items:center;gap:12px}
button{height:36px;padding:0 18px;background:#f5f5f5;color:#0a0a0a;border:none;border-radius:999px;font-size:12.5px;font-weight:600;cursor:pointer;transition:background .15s}
button:hover{background:#fff}
#reset{height:30px;padding:0 13px;font-size:11.5px;background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.03));color:#cfcfda;border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 2px 8px rgba(0,0,0,.3);backdrop-filter:blur(12px);transition:background .15s,border-color .15s,color .15s,transform .12s}
#reset:hover{background:linear-gradient(180deg,rgba(255,255,255,.15),rgba(255,255,255,.06));border-color:rgba(255,255,255,.22);color:#fff}
#reset:active{transform:scale(.96)}
#status{font:500 11.5px/1 var(--vscode-editor-font-family,monospace);color:#6ee7b7}
details.card summary{list-style:none;cursor:pointer;display:flex;align-items:center;justify-content:space-between;user-select:none}
details.card summary::-webkit-details-marker{display:none}
details.card summary::after{content:'▾';color:var(--muted);transition:transform .18s}
details.card[open] summary::after{transform:rotate(180deg)}
.adv-body{display:flex;flex-direction:column;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid var(--line)}
@media (max-width:560px){.grid{grid-template-columns:1fr}}
</style></head><body>
<div class="head"><div><span class="kicker">Asterisk Commit</span><h2>Settings</h2><p class="desc">Configure OpenAI-compatible provider, prompt rules, and proxy pool. Changes save automatically.</p></div><span id="status"></span></div>
<div class="card">
  <div><div class="card-title">Provider &amp; Model</div><div class="card-sub">Endpoint credentials and default generation target.</div></div>
  <div class="grid">
    <div class="field"><label for="baseUrl">Base URL</label><input id="baseUrl"/></div>
    <div class="field"><label for="apiKey">API Key</label><input id="apiKey" type="password"/></div>
    <div class="field"><label for="model">Model (empty = auto-pick)</label><input id="model"/></div>
    <div class="field"><label for="language">Language</label><input id="language"/></div>
  </div>
</div>
<div class="card">
  <div class="lrow"><div><div class="card-title">System Prompt &amp; Rules</div><div class="card-sub">Instructions sent to the model for every diff.</div></div><button id="reset" type="button">Reset default</button></div>
  <textarea id="customPrompt" style="min-height:130px"></textarea>
</div>
<details class="card">
  <summary><div><div class="card-title">Advanced</div><div class="card-sub">Proxy rotation pool and extra watermark strip patterns.</div></div></summary>
  <div class="adv-body">
    <div class="field"><label for="proxies">Proxies (1 per line)</label><textarea id="proxies"></textarea></div>
    <div class="field"><label for="extraWatermarkPatterns">Extra Watermark Patterns (1 per line)</label><textarea id="extraWatermarkPatterns"></textarea></div>
  </div>
</details>
<script>
const vscode=acquireVsCodeApi(),$=id=>document.getElementById(id);
const fields=['baseUrl','apiKey','model','language','customPrompt','proxies','extraWatermarkPatterns'];
let defPrompt='',t;
const save=()=>{clearTimeout(t);$('status').textContent='Saving...';vscode.postMessage({type:'save',cfg:Object.fromEntries(fields.map(f=>[f,$(f).value]))});};
const queueSave=()=>{clearTimeout(t);t=setTimeout(save,400);};
fields.forEach(f=>{$(f).addEventListener('input',queueSave);$(f).addEventListener('change',save);});
window.addEventListener('message',({data})=>{
  if(data.type==='init'){defPrompt=data.defaultPrompt||'';fields.forEach(f=>$(f).value=data.cfg[f]??'');}
  if(data.type==='proxies')$('proxies').value=data.value??'';
  if(data.type==='saved'){$('status').textContent='Saved ✓';setTimeout(()=>$('status').textContent='',1800);}
});
$('reset').onclick=()=>{if(defPrompt){$('customPrompt').value=defPrompt;save();}};
vscode.postMessage({type:'ready'});
</script></body></html>`;
}

module.exports = { openSettingsPanel };
