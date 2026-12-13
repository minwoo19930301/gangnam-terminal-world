from pathlib import Path
import runpy
import bpy

here = Path(__file__).resolve().parent
runpy.run_path(str(here.parents[2] / 'tools/blender_display_export.py'))['bake_collection'](
    bpy.data.collections['NC_MamasStreetFront'], 'Surface', here / 'front.glb', simplification=(.88,.00018))

runpy.run_path(str(here.parents[2] / 'tools/blender_display_export.py'))['bake_collection'](
    bpy.data.collections['NC_HallOneStreetEntrance'], 'Surface', here / 'hall-one.glb', simplification=(.9,.00015))
