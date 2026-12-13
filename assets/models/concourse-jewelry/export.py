"""Export only the jewellery, preserving the station seat's independent game mesh."""
import bpy
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[2] / "tools"))
from blender_display_export import bake_collection

bake_collection(bpy.data.collections["JewelryTray"], "JewelryTray",
                here / "jewelry-tray.glb", preserve_smoothing=True, color_attribute="Cabinet")
