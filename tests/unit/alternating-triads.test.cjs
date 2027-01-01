const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

test('Alternating triads follow the chart through repeated G and return to C', () => {
  const src = fs.readFileSync('src/progression.js', 'utf8')
  const fields = {figure:{value:'Triad'}}
  const ctx = {
    studying:true, scales:false, quickCadence:()=>false, walking:()=>false,
    $:id=>fields[id], chart:['C','F','G','G'], edits:[], cursor:0, range:[],
    twoBarExercises:[], restart:fn=>fn()
  }
  const functions = ['alternatingTriadAt','hasAlternatingTriads','setAlternatingTriads','choosePattern']
  for(const name of functions){
    const start=src.indexOf('function '+name+'(')
    assert.ok(start>=0)
    const end=src.indexOf('\n}',start)
    vm.runInNewContext(src.slice(start,end+2),ctx)
  }
  ctx.choosePattern('Alternating triads')
  assert.equal(ctx.hasAlternatingTriads(),true)
  const order = [0,1,2,3,0].map(i=>ctx.edits[i])
  assert.deepEqual(order,['Triad','Triad down','Triad','Triad down','Triad'])
  ctx.choosePattern('Triad down')
  assert.equal(ctx.edits.length,0)
  assert.equal(fields.figure.value,'Triad down')
  ctx.edits=['Triad','First inversion','Triad','Triad down']
  ctx.choosePattern('Triad')
  assert.equal(ctx.edits[1],'First inversion')
})
