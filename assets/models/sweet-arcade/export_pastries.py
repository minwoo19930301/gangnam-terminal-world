"""Export one surface for each pastry assortment."""
from pathlib import Path
import bpy
import sys
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[2]/'tools'))
from blender_display_export import bake_collection

for name in ["SweetCanele","SweetMangoTart","SweetBonbons","SweetCroissant"]:
    bake_collection(bpy.data.collections[name],name,here/(name+'.glb'))
