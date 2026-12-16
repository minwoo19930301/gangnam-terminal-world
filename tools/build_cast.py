"""Retain the Blender sculpts while rebuilding the four styles and shared textures."""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
STYLES = {"basic": "minjun", "basic-f": "basic-f", "jacket": "jacket", "jacket-f": "jacket-f"}
SOURCES = {"basic": "minjun.blend", "basic-f": "jiwon.blend"}


def build(work, sculpts):
    blender = os.getenv("BLENDER") or shutil.which("blender") or "/Applications/Blender.app/Contents/MacOS/Blender"
    cmd = [blender, "-b", "--factory-startup", "--disable-autoexec", "--python-exit-code", "1", "-P"]
    atlas = work / "atlas"
    subprocess.run(["node", "tools/decode_valid.mjs", atlas], cwd=ROOT, check=True)
    subprocess.run([*cmd, "tools/fit_portrait.py", "--", atlas], cwd=ROOT, check=True)
    for style in STYLES:
        out = work / style
        out.mkdir(exist_ok=True)
        sculpt = sculpts / SOURCES["basic-f" if style.endswith("-f") else "basic"]
        subprocess.run([*cmd, "tools/build_minjun.py", "--", "--sculpt", sculpt, "--stage", "build",
                        "--out", out, "--blend", out / "model.blend"],
                       env=dict(os.environ, MINJUN_FIT=str(atlas), MINJUN_STYLE=style),
                       cwd=ROOT, check=True)


def publish(work, *, update_sculpts=False):
    textures = {}
    for style, folder in STYLES.items():
        src = work / style
        dest = ROOT / "assets/characters" / folder
        dest.mkdir(exist_ok=True)
        report = json.loads((src / "hero.json").read_text())
        info = report["minjun"]
        if info["lod"][0]["total"] > 40000 or info["bytes"] != (src / "minjun.glb").stat().st_size:
            raise ValueError(f"Check model budget or rebuild {style}")
        info["built"]["style"] = style
        for key, filename in info["tex"].items():
            local = src / filename
            digest = (key, sha256(local.read_bytes()).digest())
            if digest not in textures:
                textures[digest] = Path(shutil.copyfile(local, dest / filename))
            info["tex"][key] = os.path.relpath(textures[digest], dest).replace(os.sep, "/")
        shutil.copyfile(src / "minjun.glb", dest / "minjun.glb")
        (dest / "hero.json").write_text(json.dumps(report, indent=1) + "\n")
        if update_sculpts and style in SOURCES:
            shutil.copyfile(src / "model.blend", ROOT / "assets/models/people" / SOURCES[style])
        print(style, "triangles:", [lod["total"] for lod in info["lod"]])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--work", type=Path, default=ROOT / "shots/cast16")
    parser.add_argument("--sculpts", type=Path, default=ROOT / "assets/models/people",
                        help="Directory containing the edited minjun.blend and jiwon.blend")
    parser.add_argument("--update-sculpts", action="store_true",
                        help="Replace the repository .blend files with the newly generated models")
    parser.add_argument("--publish-only", action="store_true", help="Reuse a completed Blender build")
    args = parser.parse_args()
    if not args.publish_only:
        build(args.work.resolve(), args.sculpts.resolve())
    publish(args.work.resolve(), update_sculpts=args.update_sculpts)
