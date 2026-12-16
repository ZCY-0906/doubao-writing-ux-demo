// Strict SSE integrity tests for index-v5.0.html. All responses are local mocks.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'index-v5.0.html'), 'utf8');
const nodes = {};
let responseMode = 'complete';
const requests = [];

const document = {
  getElementById(id) { return nodes[id] ||= this.createElement(); },
  querySelectorAll() { return []; },
  createElement() {
    return {
      value: '', textContent: '', innerHTML: '', style: {},
      classList: { add() {}, toggle() {}, remove() {}, contains() { return false; } },
      addEventListener() {}, appendChild() {}, querySelectorAll() { return []; }
    };
  }
};

function responseChunks(mode) {
  const delta = 'data: ' + JSON.stringify({ choices: [{ delta: { content: '烦请大家准时出席' } }] }) + '\r\n\r\n';
  const finishStop = 'data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'stop' }] }) + '\r\n\r\n';
  const finishLength = 'data: ' + JSON.stringify({ choices: [{ delta: {}, finish_reason: 'length' }] }) + '\r\n\r\n';
  const bad = 'data: {not-json}\r\n\r\n';
  let text;
  if (mode === 'complete') text = delta + finishStop + 'data: [DONE]\r\n\r\n';
  else if (mode === 'missing-done') text = delta + finishStop;
  else if (mode === 'malformed') text = bad + finishStop + 'data: [DONE]\r\n\r\n';
  else if (mode === 'truncated') text = delta + finishLength + 'data: [DONE]\r\n\r\n';
  else throw new Error('Unknown mock mode');
  const bytes = Buffer.from(text, 'utf8');
  const chunks = [];
  // Deliberately split UTF-8 code points across chunks to exercise TextDecoder streaming.
  for (let i = 0; i < bytes.length; i += 5) chunks.push(bytes.subarray(i, i + 5));
  return chunks;
}

async function fetchMock(url, options) {
  requests.push(JSON.parse(options.body));
  const chunks = responseChunks(responseMode);
  let index = 0;
  return {
    ok: true,
    status: 200,
    body: { getReader: () => ({
      async read() {
        if (index >= chunks.length) return { done: true };
        return { done: false, value: chunks[index++] };
      },
      async cancel() {}
    }) }
  };
}

const script = html.split('<script>')[1].split('</script>')[0];
const app = vm.runInNewContext(script +
  '\n;({state,el,initScenario,currentVer,triggerSelection,handleInlineRewrite})',
  { document, fetch: fetchMock, AbortController, TextDecoder, setTimeout, clearTimeout });

async function invoke(mode) {
  responseMode = mode;
  const full = '今天的会议安排已经确认，请大家准时参加。';
  const selected = '请大家准时参加';
  const start = full.indexOf(selected);
  const end = start + selected.length;
  app.initScenario('social');
  app.state.apiConfig.apiKey = 'mock-only';
  const version = app.currentVer();
  version.text = version.initialDraft = full;
  app.triggerSelection(start, end, selected);
  app.el.customInlineInput.value = '更礼貌';
  const before = requests.length;
  await app.el.runInlineBtn.onclick();
  assert.equal(requests.length, before + 1);
  return { full, version, guard: app.el.guardBanner.textContent };
}

async function run() {
  const ok = await invoke('complete');
  assert.equal(ok.version.text, '今天的会议安排已经确认，烦请大家准时出席。');
  assert.equal(ok.version.pendingEdit.newText, '烦请大家准时出席');

  for (const mode of ['missing-done', 'malformed', 'truncated']) {
    const failed = await invoke(mode);
    assert.equal(failed.version.text, failed.full, mode + ': original text must remain');
    assert.equal(failed.version.pendingEdit, null, mode + ': no pending edit may be created');
    assert.equal(failed.version.undoStack.length, 0, mode + ': no undo entry may be created');
    assert.match(failed.guard, /失败|无效|不完整|丢弃|未正常完成/);
  }

  console.log(JSON.stringify({
    test: 'public-sse-integrity',
    cases: 4,
    validStreamAccepted: true,
    incompleteMalformedAndTruncatedStreamsRejected: true,
    originalTextPreservedOnFailure: true,
    network: 'mock-only'
  }));
}
run().catch(error => { console.error(error); process.exitCode = 1; });
