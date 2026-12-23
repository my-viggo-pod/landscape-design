"""Blender background build, run from studio directory."""
import bpy,subprocess,os,json,math
from pathlib import Path
from mathutils import Vector
src=Path(__file__).with_name('scene.js')
rows=json.loads(subprocess.check_output(['node','-e',src.read_text()+'''
const rows=[];redHill((g,a,b,c,col)=>rows.push([g,a,b,c,col]));console.log(JSON.stringify(rows))''']))
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=int(os.environ.get('SAMPLES',6))
s.cycles.use_denoising=False
s.cycles.max_bounces=4
s.render.resolution_x=int(os.environ.get('WIDTH',960))
s.render.resolution_y=int(s.render.resolution_x*9/16)
s.render.resolution_percentage=100
s.render.image_settings.file_format='JPEG'
s.render.image_settings.quality=95
s.view_settings.look='AgX - Medium High Contrast'
world=bpy.data.worlds.new('Blue hour')
s.world=world;world.use_nodes=True
bg=world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.22,.33,.54,1);bg.inputs[1].default_value=.48
def rgb(v):return tuple(((v>>j&255)/255)**2.2 for j in (16,8,0))+(1,)
def coord(p):return p[0],-p[2],p[1]
def mat(k):
 m=bpy.data.materials.new('%06x'%k);m.use_nodes=True
 nt=m.node_tree;bs=nt.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=rgb(k)
 if k>>16==255:
  bs.inputs['Emission Color'].default_value=rgb(k);bs.inputs['Emission Strength'].default_value=3.5
 else:
  noise=nt.nodes.new('ShaderNodeTexNoise');tex=nt.nodes.new('ShaderNodeTexCoord')
  nt.links.new(tex.outputs['Object'],noise.inputs['Vector'])
  noise.inputs['Scale'].default_value=3 if k==0x143e40 else 24
  bump=nt.nodes.new('ShaderNodeBump');bump.inputs['Distance'].default_value=.004 if k==0x143e40 else .009
  bump.inputs['Strength'].default_value=.28
  nt.links.new(noise.outputs['Fac'],bump.inputs['Height']);nt.links.new(bump.outputs['Normal'],bs.inputs['Normal'])
  if k==0x143e40:
   bs.inputs['Roughness'].default_value=.05;bs.inputs['Metallic'].default_value=.78
 return m
groups={};mats={}
for g,a,b,c,k in rows:
 verts,ids,faces,colors=groups.setdefault(g,([],{},[],[]))
 indices=[]
 for pos in (a,b,c):
  pt=tuple(round(x,5) for x in coord(pos))
  if pt not in ids:ids[pt]=len(verts);verts.append(pt)
  indices.append(ids[pt])
 if len(set(indices))<3:continue
 faces.append(indices);colors.append(k)
 if k not in mats:mats[k]=mat(k)
for name,(verts,ids,faces,colors) in groups.items():
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces)
 lookup={k:j for j,k in enumerate(sorted(set(colors)))}
 for k in lookup:mesh.materials.append(mats[k])
 for f,col in zip(mesh.polygons,colors):f.material_index=lookup[col]
 obj=bpy.data.objects.new(name,mesh);s.collection.objects.link(obj)
 if name in ('Pavilion','Joinery','Terrace'):
  mod=obj.modifiers.new('Edge detail','BEVEL');mod.width=.016;mod.segments=2
def light(name,p,power,col,r,kind='POINT'):
 bulb=bpy.data.lights.new(name,kind);bulb.energy=power;bulb.color=col
 if kind=='POINT':bulb.shadow_soft_size=r
 else:bulb.size=r
 obj=bpy.data.objects.new(name,bulb);s.collection.objects.link(obj);obj.location=coord(p)
for p in [(3.9,2.65,-2.7),(3.7,2.65,-.36)]:light('Warm ceiling',p,111,(1,.52,.2),2,'AREA')
for p in [(-2.7,.25,3),(-4,.3,-2),(5.48,.36,2.8),(-1.3,.3,-2.6)]:light('Planting',p,32,(1,.61,.29),.23)
light('Fire',(-.18,.72,-.14),74,(1,.31,.066),.26)
light('Fill',(1,8,1),450,(.56,.74,1),8,'AREA')
views=[(name,p[:3],p[3:6],p[6]) for name,p in json.loads(src.with_name('cameras.json').read_text()).items()]
for name,eye,target,f in views:
 cam=bpy.data.cameras.new(name);cam.lens=f
 obj=bpy.data.objects.new('Camera '+name,cam);s.collection.objects.link(obj);obj.location=coord(eye)
 obj.rotation_euler=(Vector(coord(target))-obj.location).to_track_quat('-Z','Y').to_euler()
s.camera=s.objects['Camera Poolside']
out=Path(os.environ.get('OUT','/tmp/redhill'));out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Red-Hill.blend'),compress=True)
if os.environ.get('GLB'):bpy.ops.export_scene.gltf(filepath=str(out/'Red-Hill.glb'),export_format='GLB',export_apply=True,export_cameras=True)
for v in os.environ.get('VIEWS','Poolside').split(','):
 s.camera=s.objects['Camera '+v];assert s.camera.type=='CAMERA';s.render.filepath=str(out/(v+'.jpg'));bpy.ops.render.render(write_still=True)
