"""The moving pictures. Each film is one scene and a function of time from 0 to 1.

blender -b -P films.py -- --film through --frame wide --count 96 --from 0 --to 12 --out out --scale 0.5 --samples 96
blender -b -P films.py -- --film day --at 0,0.4,0.9 --out out --scale 0.4     (single test frames)

orbit    a loop: the pearl travels once round the ring
through  the ring opens like an eye and the camera goes through it
day      a private office from first light to dusk, with the orbit as its sundial
sun      a loop: early light moves through clear glass on paper
star     a loop: Starlight's own mark, turning. This one never goes out with the kit
"""

import argparse
import json
import math
import os
import random
import sys
import time

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from forms import *  # noqa: E402,F403
from forms import LIGHT, NIGHT, S  # noqa: E402

args = argparse.ArgumentParser()
args.add_argument("--film", required=True)
args.add_argument("--frame", choices=["wide", "tall"], default="wide")
args.add_argument("--count", type=int, default=96)
args.add_argument("--from", dest="first", type=int, default=0)
args.add_argument("--to", dest="last", type=int, default=None)
args.add_argument("--at", default="")
args.add_argument("--out", default="out")
args.add_argument("--scale", type=float, default=1.0)
args.add_argument("--samples", type=int, default=96)
opt = args.parse_args(sys.argv[sys.argv.index("--") + 1:])
TALL = opt.frame == "tall"


def smooth(x, a=0.0, b=1.0):
    x = min(max((x - a) / (b - a), 0), 1)
    return x * x * (3 - 2 * x)


def mix(a, b, k):
    return a + (b - a) * k


def between(stops, t):
    """Read a value, or a colour, off a list of (time, value)."""
    for (t0, v0), (t1, v1) in zip(stops, stops[1:]):
        if t <= t1:
            k = smooth(t, t0, t1)
            return tuple(mix(p, q, k) for p, q in zip(v0, v1)) if isinstance(v0, tuple) else mix(v0, v1, k)
    return stops[-1][1]


def orbit_ring(radius):
    r = radius / 3.3
    ring = band("ribbon", radius, radius, 0.47 * r, 0.235 * r, lean=44, sway=16, phase=35, swell=0.16, swell_at=-75, square=0.56)
    ring.data.materials.append(glass("night", *NIGHT[:2], NIGHT[2], NIGHT[3]))
    pearl = sphere("pearl", 0.225 * r, (0, 0, 0), pearl_material((0.62, 0.90, 1.0), 0.30))

    def place(frame, degrees):
        ring.matrix_world = frame
        u = math.radians(degrees)
        pearl.location = frame @ Vector((radius * math.cos(u), radius * math.sin(u), 0.40 * r))

    return ring, pearl, place


def film_orbit():
    night(glow=1.0)
    _, pearl, place = orbit_ring(3.3)
    camera((0, -20.5, 0.05), (0, 0, 0.05), 80)
    frame = orbit_frame(27)
    return {"size": (2400, 1500), "clear": True, "exposure": -0.6, "pose": lambda t: place(frame, 56 - 360 * t)}


def film_through():
    """The page behind shows through the ring, so the inner edge is written down for every frame."""
    night(glow=1.0)
    ring, pearl, place = orbit_ring(3.3)
    cam = camera((0, -14, 0), (0, 0, 0), 60 if TALL else 36)
    cam.data.sensor_fit = "HORIZONTAL"
    half = 0.5 * 36 / cam.data.lens  # half the width of the picture at distance 1
    tall = 2.0 if TALL else 0.625
    near = 3.3 / (half * 0.86) if TALL else 3.3 / (half * tall * 0.80)  # where the open ring just fits
    rest = 3.3 / (half * 0.94) if TALL else 3.3 / (half * 0.70)
    gone = 2.95 / (half * math.hypot(1, tall))  # where its inner edge has left the corners

    def pose(t):
        wide_open = smooth(t, 0.04, 0.56)
        frame = orbit_frame(mix(27, 90, wide_open), mix(LIGHT, 0, wide_open))
        place(frame, 56 - 118 * smooth(t, 0.0, 0.92))
        k = min(max((t - 0.5) / 0.5, 0), 1)
        back = mix(rest, near, smooth(t, 0.0, 0.5))
        cam.location = (0, -back * (gone * 0.93 / near) ** (k ** 1.35), 0)

    def edge(t):
        """The inner rim, as the camera sees it, in fractions of the picture."""
        frame, points = ring.matrix_world, []
        for i in range(48):
            u = 2 * math.pi * i / 48
            p = world_to_camera_view(S, S.camera, frame @ Vector((3.19 * math.cos(u), 3.19 * math.sin(u), 0)))
            points.append((round(p.x, 4), round(1 - p.y, 4)))
        return points

    return {"size": (1000, 2000) if TALL else (2400, 1500), "clear": True, "exposure": -0.6, "pose": pose, "note": edge, "blur": 0.35}


def window(panes=(4, 4), pane=(1.25, 1.05), bar=0.11, wide=30.0):
    """Everything around the panes is wall. Only the light that comes through is ever seen."""
    xs, zs = [-wide], [-wide]
    w0, h0 = panes[0] * pane[0] + (panes[0] - 1) * bar, panes[1] * pane[1] + (panes[1] - 1) * bar
    for i in range(panes[0]):
        xs += [-w0 / 2 + i * (pane[0] + bar), -w0 / 2 + i * (pane[0] + bar) + pane[0]]
    for i in range(panes[1]):
        zs += [-h0 / 2 + i * (pane[1] + bar), -h0 / 2 + i * (pane[1] + bar) + pane[1]]
    xs.append(wide)
    zs.append(wide)
    verts = [(x, z, 0) for z in zs for x in xs]
    n, faces = len(xs), []
    for j in range(len(zs) - 1):
        for i in range(n - 1):
            if i % 2 and j % 2:
                continue
            faces.append((j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i))
    mesh = bpy.data.meshes.new("window")
    mesh.from_pydata(verts, [], faces)
    obj = link(bpy.data.objects.new("window", mesh))
    mesh.materials.append(principled("shut", **{"Base Color": (0, 0, 0, 1)}))
    return obj


def branch(seed=7, leaves=54):
    """A branch outside the window. Nobody sees it, only its shadow."""
    rnd = random.Random(seed)
    verts, faces = [], []

    def leaf(x, z, angle, long):
        a, c, s = len(verts), math.cos(angle), math.sin(angle)
        for along, across in ((0, 0), (0.35, 0.17), (0.7, 0.13), (1, 0), (0.7, -0.13), (0.35, -0.17)):
            verts.append((x + long * (along * c - across * s), z + long * (along * s + across * c), rnd.uniform(-0.3, 0.3)))
        faces.append(tuple(range(a, a + 6)))

    for i in range(leaves):
        k = i / leaves
        x, z = mix(-2.6, 1.3, k), 1.9 - 1.5 * k + 0.5 * math.sin(k * 5)
        leaf(x, z, rnd.uniform(-2.5, 0.4), rnd.uniform(0.28, 0.52))
        if i % 3 == 0:
            leaf(x, z, mix(-0.4, -0.9, k), 0.5)
    mesh = bpy.data.meshes.new("branch")
    mesh.from_pydata(verts, [], faces)
    obj = link(bpy.data.objects.new("branch", mesh))
    mesh.materials.append(principled("leaf", **{"Base Color": (0.01, 0.01, 0.01, 1)}))
    return obj


def slab(name, size, at, material, bevel=0.03):
    x, y, z = (v / 2 for v in size)
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)], [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)])
    obj = link(bpy.data.objects.new(name, mesh))
    obj.location = at
    if bevel:
        mod = obj.modifiers.new("edge", "BEVEL")
        mod.width, mod.segments = bevel, 5
    mesh.materials.append(material)
    return obj


def film_day():
    """One day in a private office. The light tells the time and ends on the one page that needs a person."""
    plaster = principled("plaster", **{"Base Color": (0.80, 0.765, 0.70, 1), "Roughness": 0.95, "Specular IOR Level": 0.12})
    noise_bump(plaster, 34, 0.16, 0.008)
    plane("wall", 60, (0, 3.2, 0), (90, 0, 0), plaster)
    stone = principled("stone", **{"Base Color": (0.70, 0.665, 0.605, 1), "Roughness": 0.52, "Specular IOR Level": 0.35})
    noise_bump(stone, 15, 0.10, 0.01)
    slab("ledge", (40, 6.4, 1.6), (0, 0.2, -0.8), stone, 0.05)

    x = 0.0 if TALL else 2.05
    silver = principled("silver", **{"Base Color": (0.72, 0.725, 0.74, 1), "Metallic": 1.0, "Roughness": 0.16})
    porcelain = principled("porcelain", **{"Base Color": (0.90, 0.872, 0.825, 1), "Roughness": 0.18, "Subsurface Weight": 0.10, "Coat Weight": 0.8, "Coat Roughness": 0.04})
    graphite = principled("graphite", **{"Base Color": (0.016, 0.017, 0.021, 1), "Roughness": 0.28, "Coat Weight": 0.7, "Coat Roughness": 0.05})
    back = disc("silver", 1.42, 0.08, 0.036, silver)
    back.location, back.rotation_euler = (x + 0.34, 1.10, 1.42), (math.radians(90), 0, math.radians(-7))
    front = disc("porcelain", 1.24, 0.26, 0.115, porcelain)
    front.location, front.rotation_euler = (x, 0.42, 1.24), (math.radians(90), 0, math.radians(-7))
    ring = band("hoop", 1.72, 1.72, 0.070, 0.030, lean=0, segments=720, profile=32)
    frame = orbit_frame(19, at=(x + 0.02, 0.30, 1.30))
    ring.matrix_world = frame
    ring.data.materials.append(graphite)
    u = math.radians(-46)
    pearl = sphere("pearl", 0.125, frame @ Vector((1.72 * math.cos(u), 1.72 * math.sin(u), 0)), pearl_material((0.10, 0.50, 0.51)))

    # The page that needs a person, with a line left open for a name.
    at = Matrix.Translation((x - (1.05 if TALL else 2.35), -1.55, 0.012)) @ Matrix.Rotation(math.radians(11), 4, "Z")
    paper = principled("paper", **{"Base Color": (0.93, 0.915, 0.88, 1), "Roughness": 0.9})
    sheet = slab("sheet", (1.18, 1.62, 0.012), (0, 0, 0), paper, 0)
    sheet.matrix_world = at
    ink = principled("ink", **{"Base Color": (0.05, 0.05, 0.06, 1), "Roughness": 0.9})
    rnd = random.Random(3)
    for i in range(13):
        if i in (3, 8):
            continue
        long = rnd.uniform(0.70, 0.88) if i not in (2, 7, 10) else 0.42
        line = slab("line", (long, 0.021, 0.002), (0, 0, 0), ink, 0)
        line.matrix_world = at @ Matrix.Translation((-0.44 + long / 2, 0.62 - i * 0.082, 0.0075))
    line = slab("name", (0.46, 0.008, 0.002), (0, 0, 0), ink, 0)
    line.matrix_world = at @ Matrix.Translation((-0.21, -0.63, 0.0075))
    pen = disc("pen", 0.032, 1.05, 0.012, graphite, 48)
    pen.matrix_world = at @ Matrix.Translation((0.80, -0.12, 0.034)) @ Matrix.Rotation(math.radians(-24), 4, "Z") @ Matrix.Rotation(math.radians(90), 4, "X")

    world((1, 1, 1), 0.4)
    S.world.cycles.sampling_method = "NONE"  # or the unseen window would shade the sky as well
    sky = S.world.node_tree.nodes["Background"]
    data = bpy.data.lights.new("sun", "SUN")
    data.angle = math.radians(0.55)
    sun = link(bpy.data.objects.new("sun", data))
    shut, leaves = window(), branch()
    for hidden in (shut, leaves):
        hidden.visible_camera = hidden.visible_diffuse = hidden.visible_glossy = hidden.visible_transmission = False
    lamp = area("lamp", (x - 3.4, -2.6, 3.1), (x - 2.2, -1.5, 0), (0.5, 0.5), 0, (1.0, 0.74, 0.46), 95)
    fill = area("fill", (-5, -9, 5), (0, 1, 1), (8, 6), 0, (0.80, 0.88, 1.0))

    if TALL:
        camera((0.0, -12.5, 2.2), (0, 0.4, 2.15), 48, 4.0, (0, 0.2, 1.2))
    else:
        camera((-0.2, -11.2, 1.95), (0.0, 0.6, 1.42), 50, 4.0, (x, 0.2, 1.2))

    def pose(t):
        side = math.radians(between([(0, -58.0), (0.5, 0.0), (1, 56.0)], t))
        high = math.radians(between([(0, 13.0), (0.46, 44.0), (0.86, 12.0), (1, 4.0)], t))
        toward = Vector((math.sin(side) * math.cos(high), -math.cos(side) * math.cos(high), math.sin(high)))
        data.color = between([(0, (1.0, 0.70, 0.44)), (0.22, (1.0, 0.90, 0.78)), (0.5, (1.0, 0.965, 0.92)), (0.74, (1.0, 0.80, 0.58)), (0.9, (1.0, 0.50, 0.26)), (1, (1.0, 0.40, 0.20))], t)
        data.energy = between([(0, 4.6), (0.46, 5.4), (0.8, 4.4), (0.93, 1.3), (1, 0.0)], t)
        sun.rotation_euler = toward.to_track_quat("Z", "Y").to_euler()
        # The window travels against the sun, the way its light really crosses a wall.
        middle = Vector((mix(x * 0.5 + 2.4, x * 0.5 - 2.4, smooth(t)), 2.6, between([(0, 2.0), (0.46, 0.9), (0.9, 2.1), (1, 2.1)], t)))
        turn = toward.to_track_quat("Z", "Y").to_matrix().to_4x4()
        shut.matrix_world = Matrix.Translation(middle + toward * 17) @ turn
        leaves.matrix_world = Matrix.Translation(middle + toward * 19) @ turn @ Matrix.Rotation(math.radians(2.2 * math.sin(t * 19)), 4, "Z")
        sky.inputs["Color"].default_value = (*between([(0, (0.62, 0.70, 0.90)), (0.3, (0.86, 0.90, 0.98)), (0.7, (0.90, 0.89, 0.90)), (0.9, (0.42, 0.46, 0.72)), (1, (0.20, 0.27, 0.56))], t), 1)
        sky.inputs["Strength"].default_value = between([(0, 0.26), (0.3, 0.46), (0.7, 0.42), (0.9, 0.17), (1, 0.115)], t)
        fill.data.energy = between([(0, 90.0), (0.5, 170.0), (0.88, 60.0), (1, 26.0)], t)
        lamp.data.energy = 62 * smooth(t, 0.80, 0.94)

    return {"size": (1000, 2000) if TALL else (2400, 1500), "clear": False, "exposure": 0.35, "pose": pose, "bounce": 7}


def film_sun():
    """First light through clear glass. The light bent onto the page moves, the glass stays."""
    lamp = first_light()
    if TALL:
        camera((1.25, -9.6, 9.6), (1.40, 2.35, 0.25), 56, 5.6, (1.4, 0.2, 0.6))
    else:
        camera((-0.15, -9.8, 7.8), (-0.1, 0.05, 0.25), 58, 5.6, (1.4, 0.2, 0.6))

    def pose(t):
        turn = math.radians(9 * math.sin(2 * math.pi * t))
        x, y = -13.5 - 1.45, 7.4 - 0.75
        lamp.location = (1.45 + x * math.cos(turn) - y * math.sin(turn), 0.75 + x * math.sin(turn) + y * math.cos(turn), 8.0 + 0.9 * math.sin(2 * math.pi * t + 1.1))

    return {"size": (1000, 1670) if TALL else (2400, 1600), "clear": False, "exposure": 0.3, "pose": pose, "sharp": True}


def star_mesh(name, a, b, c, pinch=3.25, round_=1.12, steps=(720, 260)):
    """A four-pointed body: concave from the front, softly rounded from the side."""
    def power(v, e):
        return math.copysign(abs(v) ** e, v)

    nu, nv = steps
    verts, faces = [], []
    for j in range(nv + 1):
        v = -math.pi / 2 + math.pi * j / nv
        cv, sv = power(math.cos(v), round_), power(math.sin(v), round_)
        for i in range(nu):
            # Denser near the points, where the surface turns fastest.
            q = 2 * math.pi * i / nu
            u = q - 0.232 * math.sin(4 * q)
            verts.append((a * cv * power(math.cos(u), pinch), -c * sv, b * cv * power(math.sin(u), pinch)))
    for j in range(nv):
        for i in range(nu):
            k = (i + 1) % nu
            faces.append((j * nu + i, j * nu + k, (j + 1) * nu + k, (j + 1) * nu + i))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.validate()
    mesh.shade_smooth()
    mesh.update()
    return link(bpy.data.objects.new(name, mesh))


def film_star(kind="solid"):
    """Starlight's own mark as an object, after the approved Midnight Meridian board."""
    night((0, 0, 0), 1.0, 0.5, 1.0)
    body = glass("body", (0.10, 0.30, 1.0), 1.1, 0.008, 300.0)
    star = star_mesh("star", 2.15, 2.65, 0.92)
    star.data.materials.append(body)
    parts = [star]
    if kind != "solid":
        # A hollow body: the inside surface is a smaller star, so the light runs along the edges.
        inner = star_mesh("inner", 2.15 * 0.80, 2.65 * 0.80, 0.92 * 0.66)
        inner.data.flip_normals()
        inner.data.materials.append(body)
        parts.append(inner)
    ring, pearl, place = orbit_ring(2.72)
    camera((0, -20.5, 0.0), (0, 0, 0.0), 86)
    frame = orbit_frame(24, at=(0, 0, -0.05))

    def pose(t):
        turn = Matrix.Rotation(math.radians(13 * math.sin(2 * math.pi * t)), 4, "Z") @ Matrix.Rotation(math.radians(3 * math.cos(2 * math.pi * t)), 4, "X")
        for part in parts:
            part.matrix_world = turn
        place(frame, 56 - 360 * t)

    return {"size": (2000, 1900), "clear": True, "exposure": -0.55, "pose": pose}


FILMS = {"orbit": film_orbit, "through": film_through, "day": film_day, "star": film_star, "starhollow": lambda: film_star("hollow")}

film = FILMS[opt.film]()
name = opt.film + ("-tall" if TALL else "")
R, C = S.render, S.cycles
R.engine, C.device, C.samples = "CYCLES", "CPU", opt.samples
C.use_adaptive_sampling, C.adaptive_threshold = True, 0.02
C.use_denoising, C.denoiser = True, "OPENIMAGEDENOISE"
C.denoising_input_passes, C.denoising_prefilter = "RGB_ALBEDO_NORMAL", "ACCURATE"
C.max_bounces, C.transmission_bounces, C.glossy_bounces, C.diffuse_bounces = 24, 24, 10, film.get("bounce", 4)
C.transparent_max_bounces, C.volume_bounces = 12, 0
C.blur_glossy, C.sample_clamp_indirect = 0.5, 0 if film.get("sharp") else 10
C.caustics_refractive = C.caustics_reflective = True
C.seed, C.use_animated_seed = 11, False
R.use_persistent_data = True
R.resolution_x, R.resolution_y, R.resolution_percentage = film["size"][0], film["size"][1], round(opt.scale * 100)
R.film_transparent = film["clear"]
R.image_settings.file_format, R.image_settings.color_mode, R.image_settings.color_depth = "PNG", "RGBA" if film["clear"] else "RGB", "8"
S.view_settings.view_transform = "Standard" if film["clear"] else "AgX"
S.view_settings.look = "None" if film["clear"] else "AgX - Base Contrast"
S.view_settings.exposure = film["exposure"]
os.makedirs(opt.out, exist_ok=True)

times = [(f"t{round(float(v) * 1000):04d}", float(v)) for v in opt.at.split(",") if v] or [(f"{i:04d}", i / opt.count) for i in range(opt.first, opt.last if opt.last is not None else opt.count)]
start = time.monotonic()
notes = {}
for label, t in times:
    film["pose"](t)
    if film.get("blur"):
        # Two keys around the moment are enough for the shutter.
        moving = [S.camera, *[o for o in S.objects if o.type == "MESH"]]
        for frame_no, moment in ((1, t - 0.5 / opt.count), (2, t + 0.5 / opt.count)):
            film["pose"](min(max(moment, 0), 1))
            for obj in moving:
                obj.keyframe_insert("location", frame=frame_no)
                obj.keyframe_insert("rotation_euler", frame=frame_no)
        R.use_motion_blur, R.motion_blur_shutter = True, film["blur"]
        S.frame_set(1, subframe=0.5)
    bpy.context.view_layer.update()
    if film.get("note"):
        notes[label] = film["note"](t)
    R.filepath = os.path.abspath(os.path.join(opt.out, f"{name}-{label}.png"))
    bpy.ops.render.render(write_still=True)
    if film.get("blur"):
        for obj in moving:
            obj.animation_data_clear()
receipt = {"film": name, "renderer": f"Blender {bpy.app.version_string} Cycles CPU", "width": round(film["size"][0] * opt.scale), "height": round(film["size"][1] * opt.scale), "samples": opt.samples, "count": opt.count, "frames": [label for label, _ in times], "seconds": round(time.monotonic() - start, 1), "lightAngle": LIGHT, "generativeModel": None}
with open(os.path.join(opt.out, f"{name}-{times[0][0]}.json"), "w") as f:
    json.dump({**receipt, "edge": notes} if notes else receipt, f)
print(json.dumps(receipt))
