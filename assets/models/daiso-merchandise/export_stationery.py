"""Re-export one selected display from merchandise.blend in a background session."""
from pathlib import Path
import runpy
import subprocess
import sys
import bpy

here = Path(__file__).resolve().parent
target = sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'stationery'
other = {'stationery':'DaisoKitchenEndcap','kitchen':'DaisoStationeryEndcap'}[target]
excluded = bpy.data.collections[other]
# The shared exporter selects all collections with this property in the open session.
bundle = excluded['bundle']
try:
    del excluded['bundle']
    runpy.run_path(str(here.parent/'architectural-retail'/'export.py'),run_name='__main__')
finally:
    excluded['bundle'] = bundle
subprocess.run(['node',str(here/'pack.mjs'),target],check=True)
