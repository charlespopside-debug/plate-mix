import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {solve} from './solve.mjs'
const jobs=JSON.parse(readFileSync(new URL('../fixtures/jobs.json',import.meta.url),'utf8'))

test('30 sheets leave a position unused',()=>{
  assert.deepEqual(solve(jobs[0]),{sheets:30,layout:[2,2,1],blank:1,printed:[60,60,30],excess:[0,20,0]})
})
test('one fewer permitted tea label eliminates every layout',()=>assert.equal(solve(jobs[1]),null))
test('24 has enough area, only 25 works',()=>{
  assert.deepEqual(solve(jobs[2]),{sheets:25,layout:[3,2,1],blank:0,printed:[75,50,25],excess:[5,1,0]})
})
test('bounds, one design, too many designs, zero overrun',()=>{
  assert.equal(solve({slots:1,qty:[100000],extra:[0]}).sheets,100000)
  assert.equal(solve({slots:1,qty:[1,1],extra:[0,0]}),null)
  assert.equal(solve({slots:6,qty:[7],extra:[0]}).sheets,7)
})
test('missing and malformed inputs are never silently accepted',()=>{
  for(const patch of [{qty:[]},{slots:0},{qty:[0,1,2]},{extra:[0,-1,2]},{extra:[]},{extra:null},{slots:1.1},{slots:25},{qty:[1,'1',1]},{qty:[1,100001,1]}])
    assert.throws(()=>solve({...jobs[0],...patch}),RangeError)
})

// Independent oracle enumerates plates, then tries all small run lengths.
// No ceiling division, sheet-bound shortcut or proportional allocation.
function* layouts(left,n,prefix=[]){
  if(!n){yield prefix;return}
  for(let i=1;i<=left;i++) yield* layouts(left-i,n-1,[...prefix,i])
}
function brute(job,plates){
  let best=Infinity, fewest=Infinity
  for(const plate of plates) for(let n=1;n<=10;n++){
    let count=0, fits=true
    for(const [i,k] of plate.entries()){
      const made=n*k
      if (made<job.qty[i] || made>job.qty[i]+job.extra[i]){fits=false;break}
      count+=made
    }
    if(fits && (n<best || (n===best && count<fewest))){best=n;fewest=count}
  }
  return best===Infinity ? null : [best,fewest]
}
test('24,576 small orders match exhaustive layout and sheet enumeration',()=>{
  let cases=0
  for(let slots=1;slots<=6;slots++){
    const plates=[...layouts(slots,3)]
    for(let a=1;a<=8;a++) for(let b=1;b<=8;b++) for(let c=1;c<=8;c++)
      for(let mask=0;mask<8;mask++){
        const job={slots,qty:[a,b,c],extra:[mask&1?2:0,mask&2?2:0,mask&4?2:0]}
        const r=solve(job)
        assert.deepEqual(r ? [r.sheets,r.printed.reduce((x,y)=>x+y,0)] : null,brute(job,plates),JSON.stringify(job))
        cases++
      }
  }
  assert.equal(cases,24576)
})
