import sys, math, numpy as np
sys.path.insert(0,'/home/claude/slunecnisoustava2026/tools/postavy')
import bpy, blender_ruce as B
from mathutils import Vector
B.cisto(); sc=B.sc
bpy.ops.import_scene.gltf(filepath=sys.argv[1])
M=[o for o in bpy.data.objects if o.type=='MESH']
bpy.context.view_layer.update()
P=np.concatenate([np.array([tuple(o.matrix_world@v.co) for v in list(o.data.vertices)[::7]]) for o in M])
lo,hi=P.min(0),P.max(0); print([ (o.name,len(o.data.vertices),[m.name for m in o.data.materials]) for o in M],'od',lo.round(3),'do',hi.round(3))
for m in {m for o in M for m in o.data.materials}: print(m.name,[(n.image.name,tuple(n.image.size)) for n in m.node_tree.nodes if n.type=='TEX_IMAGE'])
S=(lo+hi)/2; R=float(np.linalg.norm(hi-lo))
sc.render.engine='CYCLES'; sc.cycles.samples=8; sc.cycles.use_denoising=True; sc.render.resolution_x,sc.render.resolution_y=520,520
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; b=sc.world.node_tree.nodes['Background']; b.inputs[0].default_value=(0.5,0.55,0.6,1); b.inputs[1].default_value=0.9
l=bpy.data.objects.new('s',bpy.data.lights.new('s','SUN')); l.data.energy=3; l.rotation_euler=(0.7,0.3,0.6); sc.collection.objects.link(l)
c=bpy.data.objects.new('k',bpy.data.cameras.new('k')); sc.collection.objects.link(c); sc.camera=c; c.data.clip_start,c.data.clip_end=R/1000,R*50; c.data.type='ORTHO'
for i,q in enumerate(sys.argv[3:]):
    az,el,zo,dx,dy,dz=[float(t) for t in q.split(',')]; az,el=math.radians(az),math.radians(el); cil=Vector(S)+Vector((dx,dy,dz))*R
    c.data.ortho_scale=R*zo; c.location=cil+Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))*R*3; c.rotation_euler=(cil-c.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=sys.argv[2]+f'_{i}.png'; bpy.ops.render.render(write_still=True)
