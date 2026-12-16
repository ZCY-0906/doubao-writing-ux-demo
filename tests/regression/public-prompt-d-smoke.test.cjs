const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=n=>fs.readFileSync(path.join(__dirname,'../..',n),'utf8');
const sha=s=>require('node:crypto').createHash('sha256').update(s).digest('hex');
const dir='prompts/';
const page=read('index-d.html'), md=read(dir+'prompt-d.md'), meta=JSON.parse(read(dir+'prompt-d-hashes.json'));
const blocks=md.split(String.fromCharCode(96).repeat(3)+' text\n').slice(1).map(t=>t.split('\n'+String.fromCharCode(96).repeat(3))[0]);
assert.equal(sha(blocks[0]),'e7011e03353272ca0bf4b12177af3d511ca0ccc94aee8e139a3e022186475cb8');
assert.equal(sha(md),meta.file_sha256);assert.equal(meta.user_template,blocks[1]);assert.equal(sha(page),meta.entry_sha256);
const nodes={},calls=[];
const document={getElementById(id){return nodes[id] ||= this.createElement()},querySelectorAll(){return []},
  createElement(){return {value:'',style:{},classList:{toggle(){},add(){},remove(){},contains(){return false}},
    addEventListener(){},appendChild(){},querySelectorAll(){return []}}}};
let raw;
async function fetch(url,opt){
  calls.push(JSON.parse(opt.body));
  let once=false;
  return {ok:true,body:{getReader:()=>({async read(){
    if(once)return {done:true};once=true;
    return {value:Buffer.from('data: '+JSON.stringify({choices:[{delta:{content:raw}}]})+'\n')};
  }})}};
}
const app=vm.runInNewContext(page.split('<script>')[1].split('</script>')[0]+
 '\n;({initScenario,state,el,currentVer,triggerSelection,handleInlineRewrite})',{document,fetch,AbortController,TextDecoder});
const msg='AI未修改所选内容。可能是当前文本无需修改，或要求之间存在冲突；请调整要求后重试。';
async function test(c,answer,want){
  const {original_text:full,selection_start:s,selection_end:e,selected_text:t,user_instruction:u}=c;
  assert.equal(full.slice(s,e),t);
  app.initScenario('social');app.state.apiConfig.apiKey=true;
  const v=app.currentVer();v.text=v.initialDraft=full;
  app.triggerSelection(s,e,t);raw=answer;
  const count=calls.length;
  if(c.input_mode==='tag')await app.handleInlineRewrite(u);
  else {app.el.customInlineInput.value=u;await app.el.runInlineBtn.onclick()}
  assert.equal(calls.length,count+1);
  assert.deepEqual(calls.at(-1),{model:'kimi-k3.1-pro',stream:true,temperature:1,messages:[
    {role:'system',content:blocks[0]},
    {role:'user',content:'整段上下文：'+full+'\n选中片段：'+t+'\n修改要求：'+u}]});
  const assembled=full.slice(0,s)+want+full.slice(e);
  assert.equal(v.text,assembled,c.case_id);
  if(want===t){
    assert.equal(v.pendingEdit,null);assert.equal(v.undoStack.length,0);
    assert.equal(app.el.guardBanner.textContent,msg);
    assert.equal(app.state.versions.length,1);
  }else{
    assert.equal(v.pendingEdit.newText,want);
    app.el.keepEditBtn.onclick();assert.equal(app.el.contentBox.textContent,assembled);
    assert.equal(v.undoStack.length,1);
    app.el.undoStepBtn.onclick();assert.equal(v.text,full);
    app.triggerSelection(s,e,t);
    if(c.input_mode==='tag')await app.handleInlineRewrite(u);
    else {app.el.customInlineInput.value=u;await app.el.runInlineBtn.onclick()}
    assert.equal(v.text,assembled);
    app.el.resetDraftBtn.onclick();assert.equal(v.text,full);assert.equal(v.undoStack.length,0);
  }
}
async function run(){
 const fixtures=[
 ...[' ','   ','\t','\t\t','\n','\r\n',' \t '].flatMap(space=>[
   [space,'正常文字',space,'润色'],
   [space,'',space,'调整空白'],
   [space,'',space,'不要删除所选全部空白'],
   [space,'',space,'删除空格'],
   [space,'','','删除所选全部空白'],
   [space,'正常文字','','请删除选区内的所有空白字符']
 ]),
 ...['删除空格','删除空白','去掉空格','去掉空白','调整空白','修改空格','添加空格'].map(u=>[' READY ','就绪',' 就绪 ',u]),
 [' READY ',' 就绪 ',' 就绪 ','添加空格'],
 [' READY ','   就绪  ',' 就绪 ','添加空格'],
 ...['左侧','开头','前置'].map(side=>[' READY ','就绪','就绪 ','删除'+side+'空格']),
 ...['右侧','结尾','尾随','末尾'].map(side=>[' READY ','就绪',' 就绪','删除'+side+'空格']),
 ...['首尾','两侧','左右','前后','边界'].map(side=>[' READY ',' 就绪 ','就绪','删除'+side+'空格']),
 [' READY ',' READY ',' READY ','删除首尾空白'],
 [' READY ','就绪',' 就绪 '],['  READY   ',' 就绪 ','  就绪   '],[' READY','就绪 ',' 就绪'],
 ['READY ',' 就绪','就绪 '],['\tREADY\t',' 就绪','\t就绪\t'],['\nREADY\n','就绪','\n就绪\n'],
 ['\r\nREADY\r\n','\n就绪\n','\r\n就绪\r\n'],['READY',' 就绪 ','就绪'],
 [' READY ','就绪','就绪','删除首尾空白'],[' READY ',' 就绪 ','就绪 ','删除左侧空格'],
 ['　READY　','好  的','　好  的　'],['  READY\t','就绪','  就绪\t','不要删除首尾空白'],
 [' READY ','READY',' READY '],['旧\n文本','新\n  文本','新\n  文本'],['“旧”','“旧”','“旧”']];
 for(const [t,r,w,u='翻译'] of fixtures){
   const prefix='🌅前：';
   await test({original_text:prefix+t+'｜后',selected_text:t,selection_start:prefix.length,selection_end:prefix.length+t.length,user_instruction:u},r,w);
 }
 console.log(JSON.stringify({
   test: 'public-prompt-d-smoke',
   fixedFixtures: fixtures.length,
   historicalPrivateReplay: 'not included',
   network: 'mock-only',
   modelQuality: 'not evaluated by this test'
 }));
}
run().catch(err=>{console.error(err);process.exitCode=1});
