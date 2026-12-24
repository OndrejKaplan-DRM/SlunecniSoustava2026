"""pohled.py <kod> <ven.png> az,el,vzd,cx,cy,cz[,ohnisko] …  – studie modelu zblízka (Cycles, rychle)"""
import sys, math, numpy as np
sys.path.insert(0,'/home/claude/slunecnisoustava2026/tools/postavy')
import bpy, blender_ruce as B
from mathutils import Vector
B.cisto(); sc=B.sc
kod,ven=sys.argv[1:3]
bpy.ops.import_scene.gltf(filepath=f'/tmp/predlohy/glb/{kod}.glb')
bpy.context.view_layer.update()
O=[o for o in bpy.data.objects if o.type=='MESH']
P=[]
for o in O:
    M=np.array(o.matrix_world); V=np.empty(len(o.data.vertices)*3,np.float32); o.data.vertices.foreach_get('co',V); V=V.reshape(-1,3)
    P.append(V@M[:3,:3].T+M[:3,3])
A=np.vstack(P); a,b=A.min(0),A.max(0); c=(a+b)/2; L=(b-a).max()
print('meze',a,b,'stred',c,'L',L,[ (o.name,len(o.data.polygons)) for o in O][:6])
xy=A[::50,:2]-A[::50,:2].mean(0); w,U=np.linalg.eigh(xy.T@xy); print('osa',U[:,1],'pomer',np.sqrt(w))
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=True; sc.render.resolution_x,sc.render.resolution_y=640,420
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(0.5,0.55,0.6,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=0.7
s=bpy.data.lights.new('s','SUN'); s.energy=3; so=bpy.data.objects.new('s',s); sc.collection.objects.link(so); so.rotation_euler=(0.6,0.5,0.4)
cam=bpy.data.cameras.new('k'); co=bpy.data.objects.new('k',cam); sc.collection.objects.link(co); sc.camera=co; cam.clip_end=1e5; cam.clip_start=L*0.001
for i,q in enumerate(sys.argv[3:]):
    v=[float(x) for x in q.split(',')]; az,el,d=math.radians(v[0]),math.radians(v[1]),v[2]*L; cil=Vector(a+(b-a)*np.array(v[3:6])); cam.lens=v[6] if len(v)>6 else 50
    co.location=cil+Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))*d
    co.rotation_euler=(cil-co.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=ven.replace('.png',f'_{i}.png'); bpy.ops.render.render(write_still=True)
