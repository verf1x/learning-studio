const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const {spawnSync}=require('node:child_process')
const {validate,layoutGraph,clear}=require('./graph.cjs')
const tree=require('../assets/examples/tree.json')
const graph=require('../assets/examples/graph.json')
const nested=require('../assets/examples/nested.json')
const encapsulation=require('../assets/examples/encapsulation.json')
function sized(d){
 return {children:d.nodes.map((_,i)=>({id:'n'+i,width:240,height:100})),widths:d.edges.map(e=>e.label?84:0)}
}
test('Reject duplicate IDs, missing endpoints, self-links and broken trees',()=>{
 assert.throws(()=>validate({...tree,nodes:[...tree.nodes,tree.nodes[0]]}),/duplicate/)
 assert.throws(()=>validate({...tree,edges:[{from:'one',to:'x'}]}),/endpoint/)
 assert.throws(()=>validate({...tree,edges:[{from:'one',to:'one'}]}),/Self/)
 assert.throws(()=>validate({...graph,scene:'tree'}),/parents/)
 assert.throws(()=>validate({...tree,edges:tree.edges.slice(1)}),/root/)
 assert.throws(()=>validate({...tree,edges:[...tree.edges.slice(1),{from:'loop',to:'shell'}]}),/Cycle/)
})
test('Branches, joins and cycles route around nodes in both directions',async()=>{
 for(const direction of ['RIGHT','DOWN']){
  const d={...graph,direction,edges:[...graph.edges,{from:'report',to:'build',label:'retry'}]}
  const {layout}=await layoutGraph(d,validate(d),sized(d))
  assert.equal(layout.edges.length,d.edges.length)
  assert.ok(clear(layout))
  for(const e of layout.edges){
   const s=e.sections[0],ps=[s.startPoint,...s.bendPoints||[],s.endPoint]
   for(const [i,p] of ps.entries())if(i)assert.ok(ps[i-1].x===p.x||ps[i-1].y===p.y)
  }
 }
})
test('Detect a line through a third node',()=>{
 assert.equal(clear({children:[{id:'c',x:10,y:10,width:20,height:20}],edges:[{id:'e',sources:['a'],targets:['b'],labels:[],sections:[{startPoint:{x:0,y:20},endPoint:{x:40,y:20}}]}]}),false)
})
test('Reject invalid ownership, cycles, duplicate identifiers and empty groups',()=>{
 const group=nested.groups[0]
 for(const [changes,expected] of [
   [{groups:[]},/Expected/],
   [{groups:[...nested.groups,group]},/duplicate/],
   [{groups:[...nested.groups,{...group,id:'app'}]},/duplicate/],
   [{groups:[...nested.groups,{...group,id:'unused'}]},/Empty/],
   [{groups:[{...group,parent:'web'},...nested.groups.slice(1)]},/Cycle/],
   [{groups:[{...group,parent:'other'},...nested.groups.slice(1)]},/Unknown parent/],
   [{nodes:[...nested.nodes,{id:'test',group:'other'}]},/Unknown group/],
   [{edges:[{from:'web',to:'db'}]},/Unknown endpoint/]
 ])assert.throws(()=>validate({...nested,...changes}),expected)
})
test('Edge endpoints and labels use the coordinate system of their common ancestor',async()=>{
 for(const direction of ['RIGHT','DOWN']){
   const d={...nested,direction,edges:nested.edges.map((e,i)=>direction==='DOWN'||i===1?{...e,label:'GET'}:e)}
   const {layout:g}=await layoutGraph(d,validate(d),{...sized(d),groupWidths:[275,355,238]})
   assert.equal(g.groups.length,3)
   assert.ok(clear(g))
   const boxes=new Map([...g.groups,...g.children].map(b=>[b.id,b]))
   function contains(b,p){
     return p.x>=b.x&&p.x<=b.x+b.width&&p.y>=b.y&&p.y<=b.y+b.height
   }
   function border(b,p){
     return contains(b,p)&&(p.x===b.x||p.x===b.x+b.width||p.y===b.y||p.y===b.y+b.height)
   }
   for(const e of g.edges){
     const section=e.sections[0]
     assert.ok(border(boxes.get(e.sources[0]),section.startPoint))
     assert.ok(border(boxes.get(e.targets[0]),section.endPoint))
     const label=e.labels[0]
     if(label){
       const a=section.startPoint,b=section.endPoint
       if(direction==='DOWN')assert.ok(a.y<label.y&&label.y+label.height<b.y)
       else assert.ok(a.x<label.x&&label.x+label.width<b.x)
     }
   }
 }
})
test('Three containers can show composition without edges',async()=>{
 const d=encapsulation
 const {layout:g}=await layoutGraph(d,validate(d),{...sized(d),groupWidths:[320,240,240]})
 assert.deepEqual(g.groups.map(g=>g.depth),[0,1,2])
 const boxes=[...g.groups,...g.children]
 for(let i=1;i<boxes.length;i++){
   const outer=boxes[i-1],inner=boxes[i]
   assert.ok(inner.x>outer.x&&inner.y>outer.y)
   assert.ok(inner.x+inner.width<outer.x+outer.width&&inner.y+inner.height<outer.y+outer.height)
 }
})
const {delta,fields,prepare}=require('./before-after.cjs')
const proxy=require('../assets/examples/proxy-change.json')
test('Classify values and reject ambiguous or missing fields',()=>{
 assert.equal(delta('0','0'),'same')
 assert.equal(delta('0','1'),'change')
 assert.equal(delta(null,'0'),'add')
 assert.equal(delta('0',null),'remove')
 assert.throws(()=>delta(null,null),/absent/)
 assert.throws(()=>delta('0',undefined),/nonempty/)
 assert.throws(()=>fields([['a','x','y'],['a','x','y']],String),/Duplicate/)
 const same=fields([['PID','1','1']],String)
 assert.match(same.svg,/Без изменений/)
 assert.doesNotMatch(same.svg,/Изменено/)
})
test('Check edge availability and reserve space for the longer value',()=>{
 assert.equal(prepare(proxy).nodes[1].kind,'add')
 const reversed={...proxy,nodes:proxy.nodes.map(n=>n.id==='proxy'?{...n,before:'nginx',after:null}:n),
   edges:proxy.edges.map(e=>({...e,phase:e.phase==='before'?'after':'before'}))}
 assert.equal(prepare(reversed).nodes[1].kind,'remove')
 assert.throws(()=>prepare({...proxy,edges:reversed.edges}),/absent node/)
 assert.throws(()=>prepare({...proxy,edges:[{from:'client',to:'proxy'}]}),/absent node/)
 assert.throws(()=>prepare({...proxy,edges:[{phase:'wrong'}]}),/phase/)
 const changed=prepare({...proxy,nodes:[{id:'a',before:'1',after:'1000'}],edges:[]})
 assert.equal(changed.nodes[0].kind,'change')
 assert.equal(changed.nodes[0].detail,'1000')
})
const {axis,spans,timeline,swimlanes}=require('./time.cjs')
const windowExample=require('../assets/examples/timeline.json')
const cpu=require('../assets/examples/swimlanes.json')
const ci=require('../assets/examples/ci-time.json')
test('Time is linear, including clock offsets and fractional units',()=>{
 const a=axis(windowExample.axis,100,900)
 assert.equal(a.x(10),500)
 assert.deepEqual(windowExample.focus.map(a.format),['12:30:05','12:30:15'])
 assert.equal(axis({...windowExample.axis,clock:'12:59:55'},0,1).format(10),'13:00:05')
 const f=axis({start:-.2,end:.2,step:.1,unit:'мс'},0,400)
 assert.deepEqual(f.ticks,[-.2,-.1,0,.1,.2])
 assert.equal(f.format(.1),'0,1')
 for(const change of [{step:0},{step:3},{clock:'23:59:59'},{unit:''}]){
   assert.throws(()=>axis({...windowExample.axis,...change},0,1))
 }
})
test('Equal timestamps share the same position, labels stack, bounds are enforced',()=>{
 const data={...windowExample,events:[{at:4,label:'A'},{at:4,label:'B'}]}
 const r=timeline(data,{label:s=>s})
 assert.ok(r.height>810)
 assert.equal((r.svg.match(/12:30:04/g)||[]).length,2)
 assert.throws(()=>timeline({...data,events:[{at:21,label:'X'}]},{}),/outside/)
 assert.throws(()=>timeline({...data,focus:[10,5]},{label:s=>s}),/interval/)
})
test('Simultaneous lanes allow overlaps across tasks, never within one task',()=>{
 const a=axis(ci.axis,0,1000)
 const [build,unit,integration,report]=ci.lanes.map(l=>spans(l,a)[0])
 assert.equal(unit.start,build.end)
 assert.equal(integration.start,unit.start)
 assert.equal(report.start,Math.max(unit.end,integration.end))
 assert.equal(a.x(integration.end)-a.x(integration.start),2*(a.x(unit.end)-a.x(unit.start)))
 assert.throws(()=>spans({spans:[unit,integration]},a),/Overlapping/)
 assert.throws(()=>spans({spans:[{start:-1,end:3}]},a),/interval/)
 assert.throws(()=>spans({slots:['A']},a),/slot/)
 assert.equal(spans({spans:[report,integration]},a)[0],integration)
 assert.throws(()=>swimlanes({...ci,marker:11},{label:s=>s,symbol:()=>''}),/outside/)
})
test('All 12 CPU slots match the two-vCPU round-robin example',()=>{
 const a=axis(cpu.axis,0,1200)
 const rows=cpu.lanes.map(l=>spans(l,a))
 for(let t=0;t<12;t++)for(let p=0;p<3;p++){
   const slot=(p-t*2%3+3)%3
   assert.equal(rows[slot][t].label,'ABC'[p])
 }
 assert.equal(rows[2].filter(b=>b.label==='A').length,4)
})
const {resolveParts,objectParts}=require('./breakdown.cjs')
test('Resolve exact fragments including quotes, repeated tokens and indentation',()=>{
 const command=require('../assets/examples/code-breakdown.json')
 const {ranges}=resolveParts(command.source,command.parts)
 assert.equal(command.source.slice(ranges[2].start,ranges[2].end),"'sport = :18084'")
 const r=resolveParts('x = 1\n    x = 2',[{match:'x',occurrence:2}])
 assert.equal(r.ranges[0].index,1)
 assert.equal(r.ranges[0].start,4)
 assert.equal(r.lines[1],'    x = 2')
 assert.equal(resolveParts('a < b && b > c',[{match:'< b &&'}]).ranges[0].end,8)
})
test('Reject ambiguous, missing and overlapping annotations',()=>{
 assert.throws(()=>resolveParts('abc abc',[{match:'abc'}]),/Ambiguous/)
 assert.throws(()=>resolveParts('abc abc',[{match:'abc',occurrence:3}]),/occurrence/)
 assert.throws(()=>resolveParts('abc',[{match:'xy'}]),/Missing/)
 assert.throws(()=>resolveParts('abc',[{match:'ab'},{match:'bc'}]),/Overlapping/)
 assert.throws(()=>resolveParts('abc\ndef',[{match:'a'},{match:'b'}]),/one code line/)
})
test('Use named anchors from the selected local SVG only',()=>{
 const d=require('../assets/examples/router-panel.json')
 const {pins}=objectParts(d.object,d.parts)
 assert.equal(pins.length,4)
 assert.deepEqual(pins.map(p=>p.side),['top','top','bottom','bottom'])
 assert.throws(()=>objectParts('../router-panel',[]),/Invalid/)
 assert.throws(()=>objectParts(d.object,[{anchor:'missing'}]),/Unknown/)
 assert.throws(()=>objectParts(d.object,[d.parts[0],d.parts[0]]),/duplicate/)
})
const objectsDir=path.resolve(__dirname,'../assets/objects')
const equipment=require('../assets/examples/equipment.json').rows.flat()
test('Equipment catalog matches local SVGs and the annotated metadata',()=>{
 const names=fs.readdirSync(objectsDir).filter(x=>x.endsWith('.svg')).map(s=>s.slice(0,-4))
 assert.deepEqual([...equipment].sort(),names.sort())
 for(const name of names){
   const data=JSON.parse(fs.readFileSync(path.join(objectsDir,name+'.json'),'utf8'))
   assert.equal(name,data.object)
   assert.deepEqual(data.parts.map(p=>p.anchor).sort(),Object.keys(data.anchors).sort())
   const svg=fs.readFileSync(path.join(objectsDir,name+'.svg'),'utf8')
   assert.ok(svg.includes('viewBox="0 0 '+data.width+' '+data.height+'"'))
   assert.doesNotMatch(svg,/<script|href="(?!#)/i)
   const result=objectParts(name,data.parts)
   for(const p of result.pins){
     assert.ok(p.x>60&&p.x<1380&&p.y>184&&p.y<590+result.extra)
     assert.ok((data.layout==='side'?['left','right']:['top','bottom']).includes(p.side))
   }
 }
})
test('Render all PNG templates in a fresh directory',t=>{
 const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'studio-elk-test-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 for(const name of [...equipment,'equipment','device-path','anatomy','code-breakdown','python-handler','timeline','swimlanes','ci-time','before-after','health-change','proxy-change','nested','encapsulation','tree','graph','architecture','compare','exchange','steps','window','route']){
   const base=equipment.includes(name)?'../assets/objects':['window','route'].includes(name)?'../../learning-studio/assets/scenes':'../assets/examples'
   const input=path.resolve(__dirname,base,name+'.json')
   const run=spawnSync(process.execPath,[path.join(__dirname,'render.cjs'),input,dir],{encoding:'utf8'})
   assert.equal(run.status,0,run.stderr)
 }
 const files=fs.readdirSync(dir)
 assert.equal(files.length,23+equipment.length-1)
 for(const file of files){
   const data=fs.readFileSync(path.join(dir,file))
   assert.equal(data.readUInt32BE(16),2880)
   assert.ok(data.readUInt32BE(20)>=1620)
   if(process.env.STUDIO_BASELINE){
     const root=process.env.STUDIO_BASELINE
     const dir=equipment.some(id=>id!=='router-panel'&&file===id+'-overview.png')?path.join(root,'../equipment'):root
     assert.ok(data.equals(fs.readFileSync(path.join(dir,file))),file)
   }
 }
})
