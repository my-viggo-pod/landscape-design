// Validate coordinates and bounds without starting a renderer.
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'
const source = name => readFileSync(new URL(name,import.meta.url),'utf8')
const geometry = runInNewContext(source('scene.js')+';redHill')
const boxes=new Map()
let count=0, waterLevel=-Infinity, waterEdge=Infinity
geometry((group,a,b,c,rgb)=>{
  count++
  assert(Number.isInteger(rgb) && rgb>=0 && rgb<=0xffffff)
  if(!boxes.has(group)) boxes.set(group,[[Infinity,Infinity,Infinity],[-Infinity,-Infinity,-Infinity]])
  const [min,max]=boxes.get(group)
  for(const p of [a,b,c]){
    assert(p.length===3 && p.every(Number.isFinite))
    if(rgb===0x143e40) waterLevel=Math.max(waterLevel,p[1])
    if(rgb===0x143e40) waterEdge=Math.min(waterEdge,p[2])
    p.forEach((n,i)=>{min[i]=Math.min(min[i],n);max[i]=Math.max(max[i],n)})
  }
})
assert.equal(boxes.size,8)
const pool=boxes.get('Reflecting pool'), pavilion=boxes.get('Pavilion'), hearth=boxes.get('Hearth')
assert(Math.abs(waterLevel+.06)<1e-6,'Mirror plane must match water level')
assert(hearth[1][0]<pavilion[0][0],'Pavilion and hearth must remain separate')
assert(waterEdge>pavilion[1][2],'Pool must be in front of the pavilion')
const cameras=JSON.parse(source('cameras.json'))
assert.deepEqual(Object.keys(cameras),['Poolside','Hearth','Pavilion'])
for (const pose of Object.values(cameras)){
  assert(pose.length===7 && pose.every(Number.isFinite) && pose[1]>0 && pose[6]>0)
}
console.log(count,'triangles,',boxes.size,'groups, 3 detail views')
