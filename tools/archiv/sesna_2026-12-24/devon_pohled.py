import sys, math, numpy as np
sys.path.insert(0,'/home/claude/slunecnisoustava2026/tools/ilustrace'); sys.path.insert(0,'/home/claude/slunecnisoustava2026/tools/postavy')
import devon as D
import bpy
from mathutils import Vector
S=D.Reka(); o=S.zvire(); B=S.B; sc=B.sc; bpy=S.bpy
S.e.rotation_euler=(0,0,0); S.e.location=(0,0,0)
sc.render.engine='CYCLES'; sc.cycles.samples=14; sc.cycles.use_denoising=True; sc.render.resolution_x,sc.render.resolution_y=640,400
sc.world=bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes['Background'].inputs[0].default_value=(0.45,0.55,0.5,1); sc.world.node_tree.nodes['Background'].inputs[1].default_value=0.8
B.svetlo('SUN',(30,40,90),(0,0,0),3.0,(1,.95,.8),0.02)
c=sc.camera
for i,q in enumerate(sys.argv[2:]):
    az,el,d,x,y,z=[float(t) for t in q.split(',')]; az,el=math.radians(az),math.radians(el); cil=Vector((x,y,z)); c.data.lens=50; c.data.dof.use_dof=False
    c.location=cil+Vector((math.cos(az)*math.cos(el),math.sin(az)*math.cos(el),math.sin(el)))*d
    c.rotation_euler=(cil-c.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=sys.argv[1]+f'_{i}.png'; bpy.ops.render.render(write_still=True)
