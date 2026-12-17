import bpy,sys,math
a=sys.argv[sys.argv.index('--')+1:]; glb,out=a[0],a[1]; views=a[2:] or ['0']
bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb)
import os
tex=os.path.join(os.path.dirname(glb),'textures')
def img(n,nc=False):
    i=bpy.data.images.load(os.path.join(tex,n)); 
    if nc: i.colorspace_settings.name='Non-Color'
    return i
for m in bpy.data.materials:
    m.use_nodes=True; nt=m.node_tree; b=next((n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not b: continue
    n=m.name
    if n.startswith(('gold','medal')):
        b.inputs['Base Color'].default_value=(.83,.58,.27,1); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.18
    elif n=='velvet':
        b.inputs['Base Color'].default_value=(.004,.045,.034,1); b.inputs['Roughness'].default_value=.95
    nm={'gold_engraved':'cap_normal.png','medallion':'medallion_normal.png'}.get(n)
    if nm:
        t=nt.nodes.new('ShaderNodeTexImage'); t.image=img(nm,True); k=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0],k.inputs['Color']); nt.links.new(k.outputs[0],b.inputs['Normal'])
sc=bpy.context.scene; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.25,.25,.25,1) if 'Background' in w.node_tree.nodes else (.2,.2,.2,1)
def area(loc,e,s):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.size=s; o=bpy.data.objects.new('a',l); o.location=loc; sc.collection.objects.link(o); o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler()
area((-5,-4,3),700,2); area((5,-3,2),500,1.5); area((0,-6,5),300,3); area((2,5,4),600,2)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); cam.data.lens=85; sc.collection.objects.link(cam); sc.camera=cam
sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=True; sc.render.resolution_x=sc.render.resolution_y=760
from mathutils import Vector
for i,v in enumerate(views):
    az,el,d,ty=(list(map(float,v.split(',')))+[0,0,0,0])[:4] if ',' in v else (float(v),0,12,0); d=d or 12; az=math.radians(az); el=math.radians(el)
    t=Vector((0,0,ty)); cam.location=t+Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))*d; cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{out}_{i}.png'; bpy.ops.render.render(write_still=True)
