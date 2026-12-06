// Run against a local Next server: node tests/editor-smoke.cjs [base-url]
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const base = process.argv[2] || 'http://localhost:3001';

function loadTs(path, dependencies = {}, globals = {}) {
  const js = ts.transpileModule(fs.readFileSync(path, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  vm.runInNewContext(js, { exports: mod.exports, module: mod, require: (id) => {
    if (id in dependencies) return dependencies[id];
    return require(id);
  }, structuredClone, ...globals }, { filename: path });
  return mod.exports;
}

async function main() {
  const { SAMPLE_PROJECTS } = loadTs('src/lib/project-spec.ts');
  let media = { duration: 212.5, videoWidth: 1920, videoHeight: 1080 };
  const revoked = [];
  const fakeDocument = { createElement: () => {
    const v = { ...media, load() {}, removeAttribute() {} };
    Object.defineProperty(v, 'src', { set() { queueMicrotask(() => media.error ? v.onerror() : v.onloadedmetadata()); } });
    return v;
  }};
  const { createUploadProject } = loadTs('src/lib/upload-project.ts', {
    '@/lib/project-spec': { SAMPLE_PROJECTS },
    '@/lib/utils': { formatTimecode: () => '3:32' },
  }, { document: fakeDocument, URL: { createObjectURL: () => 'blob:local', revokeObjectURL: (url) => revoked.push(url) }, Date, Math });
  let uploaded = await createUploadProject({ name: 'real-video.webm' }, 'Test');
  assert.equal(uploaded.durationSec, 212.5, 'long videos must not be truncated');
  assert.equal(uploaded.aspectRatio, '16:9');
  assert.equal(uploaded.captions.words.length, 0, 'uploads must not inherit sample captions');
  assert.equal(uploaded.motionGraphics.length, 0);
  assert.equal(uploaded.silencesRemoved, false);
  assert.equal(uploaded.sourceMedia.posterUrl, undefined);
  media = { duration: 2, videoWidth: 320, videoHeight: 640 };
  assert.equal((await createUploadProject({ name: 'reel.webm' }, 'Test')).aspectRatio, '9:16');
  media = { error: true };
  await assert.rejects(createUploadProject({ name: 'bad.webm' }, 'Test'));
  assert.deepEqual(revoked, ['blob:local']);

  for (const route of ['/', '/editor', '/dashboard', '/pricing', '/launch-video', '/tutorial', '/blog', '/contact']) {
    assert.equal((await fetch(base + route)).status, 200, route);
  }
  const edit = async (prompt) => {
    const res = await fetch(base + '/api/ai/edit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, currentSpec: uploaded }) });
    assert.equal(res.status, 200);
    return res.json();
  };
  const warm = await edit('Apply warm cinema filter');
  assert.equal(warm.updatedSpec.fx.colorPreset, 'cinema_warm');
  const unsupported = await edit('rotate the video 25 degrees');
  assert.equal(unsupported.changes.length, 0, 'unsupported requests should not pretend to have succeeded');
  assert.equal(unsupported.updatedSpec.motionGraphics.length, 0);
  console.log('Editor smoke tests passed: upload metadata, empty project, failure handling, routes and edit API.');
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
