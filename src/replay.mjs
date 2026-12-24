// Mount a pinned image, exercise four read-only tools, check a fresh portable receipt.
import {mkdirSync,readFileSync,rmSync,mkdtempSync,copyFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {createHash} from 'node:crypto'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync,spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const root=fileURLToPath(new URL('../',import.meta.url))
const tmp=mkdtempSync(join(tmpdir(),'plate-mix-'))
const home=join(tmp,'home'), config=join(tmp,'mount.json'), proof=join(root,'proof')
mkdirSync(home)
const env={...process.env,HOME:home,USERPROFILE:home,GROK_HOME:join(home,'.grok')}
delete env.KNOLO_MCP_CONFIG
const bin=(pkg,name)=>join(root,'node_modules','@knolo',pkg,'bin',name+'.mjs')
const cli=bin('cli','knolo'),box=bin('box','knolo-box'),mcp=bin('mcp','knolo-mcp')
const call=(file,...args)=>execFileSync(process.execPath,[file,...args],{cwd:tmp,env,encoding:'utf8',timeout:30000})
const run=(...args)=>JSON.parse(call(cli,...args))
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const check=(file,image,pin)=>{
  const verify=run('receipt','verify',file,'--pack',image)
  const cite=run('receipt','cite',file,'--pack',image)
  assert.equal(verify.ok,true)
  assert.equal(verify.decision,'allow')
  assert.equal(verify.byteSha256,pin.sha256)
  assert.equal(verify.stateRoot,pin.stateRoot)
  assert.equal(cite.pack.byteSha256,pin.sha256)
  assert.equal(cite.pack.stateRoot,pin.stateRoot)
  return {verify,cite}
}
function build(){
  const config=join(tmp,'box.json'), managed=join(tmp,'managed'), pub=join(tmp,'export')
  const skills=join(tmp,'isolated-skills')
  for(const dir of [managed,pub,join(skills,'plate-mix')]) mkdirSync(dir,{recursive:true})
  const note='plate-mix/SKILL.md'
  copyFileSync(join(root,'skills',note),join(skills,note))
  call(box,'init','--config',config,'--skills',skills,'--managed-skills',managed,'--agent','plate-mix')
  call(box,'build','--config',config)
  const report=JSON.parse(call(box,'export','--config',config,'--out',pub,'--license','Apache-2.0'))
  assert.equal(report.ok,true)
  assert.deepEqual(report.findings,[])
  assert.equal(report.images.length,1)
  const dev=join(home,'.knolo','box')
  return {pin:read(join(dev,'pins.json')).scopes.skills,image:join(pub,'skills.v5'),policy:join(dev,'policy.json')}
}

async function session({pin,image,policy}){
  assert.equal(createHash('sha256').update(readFileSync(image)).digest('hex'),pin.sha256)
  assert.equal(run('verify',image).stateRoot,pin.stateRoot)
  call(cli,'mount','add','sha256:'+pin.sha256,'--config',config,'--policy',policy,'--path',image,
       '--audit-dir',join(tmp,'audit'),'--agent','demo','--id','labels')
  const child=spawn(process.execPath,[mcp,'--config',config],{env,cwd:tmp,stdio:['pipe','pipe','inherit']})
  const done=once(child,'exit')
  const lines=createInterface({input:child.stdout})[Symbol.asyncIterator]()
  let seq=0
  function send(message){child.stdin.write(JSON.stringify({jsonrpc:'2.0',...message})+'\n')}
  async function request(method,params){
    const id=++seq
    send({id,method,params})
    for(;;){
      const line=await lines.next()
      assert(!line.done,'server closed the connection')
      const r=JSON.parse(line.value)
      if(r.id!==id) continue
      assert(!r.error,JSON.stringify(r.error))
      assert(!r.result.isError,JSON.stringify(r.result.content))
      return r.result.structuredContent ?? r.result
    }
  }
  const tool=(name,args={})=>request('tools/call',{name,arguments:args})
  const timer=setTimeout(()=>child.kill(),30000)
  try{
    await request('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'demo',version:'1'}})
    send({method:'notifications/initialized'})
    await tool('knolo_status')
    const {results:[mount]}=await tool('knolo_verify',{imageId:'labels'})
    assert(mount.valid)
    assert.equal(mount.byteSha256,pin.sha256)
    for(const [query,phrase] of [['tea overrun','keep the last cell blank'],['tight cap','No single plate works'],['rounding check','75, 50, 25'],['optimal positions','first such n is optimal']]){
      const {hits:[hit]}=await tool('knolo_search',{query,limit:1})
      assert.equal(hit.match,'all')
      assert.equal(hit.stateRoot,pin.stateRoot)
      const {objectId,imageId,stateRoot}=hit
      const got=await tool('knolo_get',{imageId,objectId,stateRoot})
      assert(got.content.includes(phrase),query)
      assert(readFileSync(join(root,'skills','plate-mix','SKILL.md'),'utf8').replaceAll('\r\n','\n').includes(got.content.split('\n\n').slice(1).join('\n\n').trim()))
      const file=join(tmp,'query-'+seq+'.json')
      run('receipt','export',hit.receiptId,'--config',config,'--out',file)
      const {verify}=check(file,image,pin)
      console.log('OK',query,verify.decision,verify.integrity)
    }
  }finally{
    child.stdin.end()
    await done
    clearTimeout(timer)
  }
}
try{
  const pack={pin:read(join(proof,'pin.json')),image:join(proof,'skills.v5'),policy:join(proof,'policy.json')}
  const actual=check(join(proof,'receipt.json'),pack.image,pack.pin)
  for(const key of ['verify','cite']) assert.deepEqual(actual[key],read(join(proof,key+'.json')))
  console.log('OK archived receipt and citation',actual.verify.receiptId)
  await session(process.argv.includes('--rebuild') ? build() : pack)
}finally{
  rmSync(tmp,{recursive:true,force:true})
}
