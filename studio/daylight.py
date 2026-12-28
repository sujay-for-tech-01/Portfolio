# Alternate crop for the switched-on lamp plus the mobile gate
exec(open('objects.py').read().replace('b.ops.wm.read_factory_settings(use_empty=True)',''))
s.use_nodes=False
s.cycles.samples=10;s.cycles.max_bounces=2
lamp((5.21,-.198,3.18),177,'ffbc54',.34,(5.21,-.198,0))
lamp((5.083,-.57,3.17),68,'ffb944',.23)
s.render.use_border=True;s.render.use_crop_to_border=True
s.render.border_min_x=.6;s.render.border_min_y=0;s.render.border_max_x=1;s.render.border_max_y=.73
s.render.filepath='//glow.png'
b.ops.render.render(write_still=True)
s.render.use_border=False;s.render.use_crop_to_border=False
c=s.camera;c.data.lens/=.72
s.render.resolution_x=576;s.render.resolution_y=500
s.cycles.samples=4
box((3,4.3,12),(17.1,.47,.48),mat('ae6738',grain=17),.041)
for name,a in [('top',1),('bottom',-1)]:
 c.data.shift_y=a*(.625+.625)/(2*.72)
 s.render.filepath='//'+name+'.png'
 b.ops.render.render(write_still=True)
