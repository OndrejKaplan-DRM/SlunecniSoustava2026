import bpy, numpy as np, sys
from mathutils import Vector
R=[]
for a in ('street_rat','dead_tree_trunk'):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=f'/tmp/ph/{a}/{a}.gltf')
    sc=bpy.context.scene; bpy.context.view_layer.update()
    ob=[o for o in sc.objects if o.type=='MESH']
    P=np.array([o.matrix_world@v.co for o in ob for v in o.data.vertices]); A,B=P.min(0),P.max(0); print(a,len(ob),A.round(3),B.round(3),[m.name for o in ob for m in o.data.materials])
    sc.render.engine='BLENDER_WORKBENCH'; sc.display.shading.color_type='TEXTURE'; sc.display.shading.show_cavity=True; sc.view_settings.exposure=1.0
    sc.render.resolution_x,sc.render.resolution_y=620,340
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.clip_start=.001; cam.data.lens=60
    c=Vector((A+B)/2); r=float(np.linalg.norm(B-A))/2
    for k,d in enumerate(((1,-.35,.3),(-1,-.6,.35),(.2,-1,.5))):
        d=Vector(d).normalized(); cam.location=c+d*r*3.4; cam.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
        sc.render.filepath=f'/tmp/hl/tr/ph_{a}_{k}.png'; bpy.ops.render.render(write_still=True)
