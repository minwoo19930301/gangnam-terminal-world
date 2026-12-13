"""Bake the plaster and the edge lighting into the same web mesh."""
import sys
from pathlib import Path
import bpy

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here.parents[2]/"tools"))
from blender_display_export import bake_collection

bake_collection(bpy.data.collections["SweetParkCeramicVault"], "SweetParkCeramicVault",
                here/"vault.glb", simplification=(.8,.00028), color_attribute="Cove")
