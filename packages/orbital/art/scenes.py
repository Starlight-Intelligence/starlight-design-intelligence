"""Original Orbital forms, path traced in Blender Cycles.

These are the pictures a buyer may use. They carry the orbit and the pearl.
They never carry the four-point star, because the star is Starlight's own mark.

blender -b -P scenes.py -- --scene eclipse --frame tall --out out --scale 0.35 --samples 96
"""

import argparse
import json
import math
import os
import sys
import time

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forms import *  # noqa: E402,F403
from forms import LIGHT, S  # noqa: E402

args = argparse.ArgumentParser()
args.add_argument("--scene", required=True)
args.add_argument("--frame", choices=["wide", "tall"], default="wide")
args.add_argument("--out", default="out")
args.add_argument("--scale", type=float, default=1.0)
args.add_argument("--samples", type=int, default=256)
opt = args.parse_args(sys.argv[sys.argv.index("--") + 1:])


def scene_orbit():
    """The ring on black. Light on black is additive, so it lifts off cleanly and can circle a headline."""
    night(glow=0.34)
    night_ring(3.3, 27)
    camera((0, -20.5, 0.05), (0, 0, 0.05), 80)
    return (2400, 1500)


def scene_meridian():
    """Midnight Meridian: the ring standing over a still black floor."""
    night((0.0011, 0.0021, 0.0043), 1.0, 0.13, 0.32)
    at = (1.75, 0, 1.78)
    night_ring(2.35, 26, at)
    floor = principled("floor", **{"Base Color": (0.0016, 0.0026, 0.0048, 1), "Roughness": 0.19, "Specular IOR Level": 0.34})
    noise_bump(floor, 2.2, 0.035)
    plane("floor", 80, (0, 0, 0), (0, 0, 0), floor)
    if opt.frame == "tall":
        camera((1.72, -17.5, 3.3), (1.72, 0, 3.05), 62, 3.6, (1.75, -2.0, 1.1))
        return (1200, 2000)
    camera((-0.1, -15.6, 2.1), (0.0, 0, 1.70), 62, 3.2, (1.75, -2.0, 1.1))
    return (2400, 1500)


def scene_eclipse():
    """Porcelain Eclipse: one body passing in front of another, in daylight."""
    world((0.93, 0.915, 0.885), 0.42)
    wall = principled("plaster", **{"Base Color": (0.875, 0.838, 0.775, 1), "Roughness": 0.94, "Specular IOR Level": 0.15})
    noise_bump(wall, 46, 0.12, 0.006)
    plane("wall", 80, (0, 3.1, 0), (90, 0, 0), wall)
    silver = principled("silver", **{"Base Color": (0.72, 0.725, 0.74, 1), "Metallic": 1.0, "Roughness": 0.20})
    graphite = principled("graphite", **{"Base Color": (0.016, 0.017, 0.021, 1), "Roughness": 0.30, "Coat Weight": 0.7, "Coat Roughness": 0.06})
    porcelain = principled("porcelain", **{"Base Color": (0.90, 0.872, 0.825, 1), "Roughness": 0.18, "Subsurface Weight": 0.10, "Coat Weight": 0.8, "Coat Roughness": 0.04})
    back = disc("silver", 1.80, 0.10, 0.045, silver)
    back.location, back.rotation_euler = (1.98, 1.35, 0.30), (math.radians(90), 0, 0)
    front = disc("porcelain", 1.63, 0.34, 0.15, porcelain)
    front.location, front.rotation_euler = (1.70, 0.35, 0.06), (math.radians(90), 0, 0)
    ring = band("hoop", 2.28, 2.28, 0.085, 0.036, lean=0, segments=720, profile=32)
    frame = orbit_frame(19, at=(1.74, 0.1, 0.10))
    ring.matrix_world = frame
    ring.data.materials.append(graphite)
    sphere("pearl", 0.155, frame @ Vector((2.28 * math.cos(math.radians(-46)), 2.28 * math.sin(math.radians(-46)), 0.0)), pearl_material((0.10, 0.50, 0.51)))
    area("sun", (-8.6, -8.6, 8.0), (1.5, 0.9, 0), (0.8, 0.8), 4700, (1.0, 0.955, 0.89))
    area("window", (-3.0, -8.5, 1.0), (1.5, 0, 0), (5.0, 7.0), 240, (0.95, 0.97, 1.0))
    if opt.frame == "tall":
        camera((1.62, -19.0, 1.75), (1.72, 0, 1.55), 72, 4.4, (1.6, 0.1, 0.1))
        return (1200, 2000)
    camera((-0.1, -17.0, 0.35), (0.0, 0, 0.12), 72, 4.0, (1.6, 0.1, 0.1))
    return (2400, 1500)


def scene_lens():
    """First Light: glass on champagne paper, early sun, light bent onto the page."""
    first_light()
    if opt.frame == "tall":
        camera((1.25, -9.6, 9.6), (1.40, 2.35, 0.25), 56, 5.6, (1.4, 0.2, 0.6))
        return (1200, 2000)
    camera((-0.15, -9.8, 7.8), (-0.1, 0.05, 0.25), 58, 5.6, (1.4, 0.2, 0.6))
    return (2400, 1600)


def scene_ribbon():
    """A close study of the material, for backgrounds and swatches."""
    night((0.0008, 0.0016, 0.0034), 0.9)
    ring = band("ribbon", 3.3, 3.3, 1.15, 0.24, lean=38, sway=20, phase=70, swell=0.10, square=0.5)
    ring.matrix_world = orbit_frame(27)
    ring.data.materials.append(glass("night", (0.36, 0.60, 1.0), 0.6, 0.006, 420.0))
    camera((0.4, -9.8, 1.9), (0.9, -2.6, -0.75), 72, 2.0, (0.9, -3.1, -1.0))
    return (2400, 1500)


SCENES = {"orbit": scene_orbit, "meridian": scene_meridian, "eclipse": scene_eclipse, "lens": scene_lens, "ribbon": scene_ribbon}

size = SCENES[opt.scene]()
R, C = S.render, S.cycles
R.engine = "CYCLES"
C.device = "CPU"
C.samples = opt.samples
C.use_adaptive_sampling, C.adaptive_threshold = True, 0.012
C.use_denoising, C.denoiser = True, "OPENIMAGEDENOISE"
C.denoising_input_passes, C.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"
C.max_bounces, C.transmission_bounces, C.glossy_bounces, C.diffuse_bounces = 28, 28, 12, 5
C.transparent_max_bounces, C.volume_bounces = 16, 0
C.caustics_refractive = C.caustics_reflective = True
C.blur_glossy = 0.35
C.sample_clamp_indirect = 0 if opt.scene == "lens" else 14
R.resolution_x, R.resolution_y, R.resolution_percentage = size[0], size[1], round(opt.scale * 100)
R.film_transparent = opt.scene == "orbit"
R.image_settings.file_format, R.image_settings.color_mode, R.image_settings.color_depth = "PNG", "RGBA" if opt.scene == "orbit" else "RGB", "8"
S.view_settings.view_transform = "Standard" if opt.scene == "orbit" else "AgX"
S.view_settings.look = "None" if opt.scene == "orbit" else ("AgX - Base Contrast" if opt.scene in ("eclipse", "lens") else "AgX - Medium High Contrast")
S.view_settings.exposure = {"orbit": -0.6, "meridian": 0.0, "eclipse": 0.42, "lens": 0.3, "ribbon": 0.0}[opt.scene]
os.makedirs(opt.out, exist_ok=True)
name = opt.scene if opt.frame == "wide" else f"{opt.scene}-tall"
R.filepath = os.path.abspath(os.path.join(opt.out, f"{name}.png"))
start = time.monotonic()
bpy.ops.render.render(write_still=True)
receipt = {"scene": name, "renderer": f"Blender {bpy.app.version_string} Cycles CPU", "width": round(size[0] * opt.scale), "height": round(size[1] * opt.scale), "samples": opt.samples, "seconds": round(time.monotonic() - start, 1), "lightAngle": LIGHT, "generativeModel": None}
with open(os.path.join(opt.out, f"{name}.json"), "w") as f:
    json.dump(receipt, f, indent=2)
print(json.dumps(receipt))
