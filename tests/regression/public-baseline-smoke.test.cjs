// Public, self-contained regression smoke test. No private dataset and no network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const nodes = {};
const calls = [];
const document = {
  getElementById(id) {
    return nodes[id] ||= this.createElement();
  },
  querySelectorAll() { return []; },
  createElement() {
    return {
      value: '', textContent: '', innerHTML: '', style: {},
      classList: { add() {}, toggle() {}, remove() {}, contains() { return false; } },
      addEventListener() {}, appendChild() {}, querySelectorAll() { return []; }
    };
  }
};
async function fetchMock(url, options) {
  assert.equal(options.method, 'POST');
  const body = JSON.parse(options.body);
  calls.push(body);
  const payload = Buffer.from('data: ' + JSON.stringify({
    choices: [{ delta: { content: '表达得更委婉一些' } }]
  }) + '\n');
  let sent = false;
  return {
    ok: true,
    body: { getReader: () => ({ async read() {
      if (sent) return { done: true };
      sent = true;
      return { done: false, value: payload };
    } }) }
  };
}
const script = html.split('<script>')[1].split('</script>')[0];
const app = vm.runInNewContext(script +
  '\n;({state,el,initScenario,currentVer,triggerSelection,handleInlineRewrite,sanitizeReplacementText})',
  { document, fetch: fetchMock, AbortController, TextDecoder, setTimeout, clearTimeout });

async function run() {
  const full = '今天的会议安排已经确认，请大家准时参加。';
  const selected = '请大家准时参加';
  const start = full.indexOf(selected);
  const end = start + selected.length;
  assert.equal(full.slice(start, end), selected);

  app.initScenario('social');
  app.state.apiConfig.apiKey = 'mock-only';
  const version = app.currentVer();
  version.text = version.initialDraft = full;
  app.triggerSelection(start, end, selected);
  app.el.customInlineInput.value = '更委婉';
  await app.el.runInlineBtn.onclick();

  assert.equal(calls.length, 1, 'one user action should create one request');
  const userMessage = calls[0].messages[1].content;
  assert.equal(userMessage,
    '整段上下文：' + full + '\n选中片段：' + selected + '\n修改要求：更委婉');
  assert.equal((userMessage.match(/更委婉/g) || []).length, 1,
    'custom instruction must not be duplicated');
  assert.equal(version.text, full.slice(0, start) + '表达得更委婉一些' + full.slice(end));

  const whitespaceCases = [
    ['  原文  ', '  新文本  '],
    ['\t原文\t', '\t新文本\t'],
    ['\n原文\n', '\n新文本\n']
  ];
  for (const [source, expected] of whitespaceCases) {
    assert.equal(app.sanitizeReplacementText(expected, source), expected);
  }

  console.log(JSON.stringify({
    test: 'public-baseline-smoke',
    requestCount: calls.length,
    customInstructionDuplicated: false,
    whitespaceFixtures: whitespaceCases.length,
    network: 'mock-only'
  }));
}
run().catch(error => { console.error(error); process.exitCode = 1; });
