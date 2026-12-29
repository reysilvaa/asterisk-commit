const { getConfig } = require('./config');
const { getTargetRepo, getChanges } = require('./git');
const { fetchModels, requestCommit } = require('./http');
const { log } = require('./log');

async function generateCommitMessage(opts = {}) {
  const repo = getTargetRepo(opts.repoRoot);
  if (!repo) throw new Error('No git repository found.');
  const cfg = getConfig();
  if (!cfg.apiKey) throw new Error('Set aiCommitClean.apiKey in Settings.');
  const changes = await getChanges(repo.rootUri.fsPath);
  if (!changes) throw new Error('No changes to commit.');

  const systemPrompt = /language\s*:/i.test(cfg.customPrompt) ? cfg.customPrompt : `${cfg.customPrompt}\nLanguage: ${cfg.language}.`;
  log(`DIFF ${changes.length} chars | proxies=${cfg.proxies.length}`);

  let models = opts.models || [];
  if (!models.length && !opts.model && !cfg.model) models = await fetchModels(cfg.baseUrl, cfg.apiKey, cfg.proxies);

  const picked = opts.model || cfg.model;
  const pool = models.filter((m) => !opts.tier || opts.tier === 'all' || m.tier === opts.tier).map((m) => m.id);
  const candidates = (opts.autoRotate || !picked) && pool.length
    ? (picked ? [picked, ...pool.filter((id) => id !== picked)] : pool)
    : (picked ? [picked] : []);
  if (!candidates.length) throw new Error('No models available from /models endpoint.');

  let lastErr;
  for (const model of candidates) {
    try {
      const { message, usedProxy } = await requestCommit(
        cfg.baseUrl, cfg.apiKey, model, systemPrompt, changes,
        cfg.extraWatermarkPatterns, cfg.proxies,
        { apiKey: cfg.sanitizerApiKey, hmacSecret: cfg.sanitizerHmacSecret, origin: cfg.sanitizerOrigin },
      );
      return { repo, message, usedModel: model, usedProxy };
    } catch (err) {
      if (err.status === 401 || err.status === 403 || err.status === 429) throw err;
      lastErr = err;
    }
  }
  throw lastErr || new Error('All models failed.');
}

module.exports = { generateCommitMessage };
