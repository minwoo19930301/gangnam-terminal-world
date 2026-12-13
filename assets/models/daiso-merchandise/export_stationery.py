"""Re-export only stationery from an edited merchandise.blend in a background session."""
from pathlib import Path
import runpy
import subprocess
import bpy

here = Path(__file__).resolve().parent
kitchen = bpy.data.collections['DaisoKitchenEndcap']
# The shared exporter selects all collections with this property in the open session.
bundle = kitchen['bundle']
try:
    del kitchen['bundle']
    runpy.run_path(str(here.parent/'architectural-retail'/'export.py'),run_name='__main__')
finally:
    kitchen['bundle'] = bundle
subprocess.run(['node',str(here/'pack.mjs'),'stationery'],check=True)
