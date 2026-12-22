"""Original Orbital forms, path traced in Blender Cycles.

These are the pictures a buyer may use. They carry the orbit and the pearl.
They never carry the four-point star, because the star is Starlight's own mark.

blender -b -P scenes.py -- --scene orbit --out out --scale 0.35 --samples 96
"""

import argparse
import json
import math
import os
import sys
import time

import bpy
from mathutils import Matrix, Vector

LIGHT = 23.5  # degrees; the one light angle used by the whole kit

args = argparse.ArgumentParser()
args.add_argument("--scene", required=True)
args.add_argument("--out", default="out")
args.add_argument("--scale", type=float, default=1.0)
args.add_argument("--samples", type=int, default=256)
opt = args.parse_args(sys.argv[sys.argv.index("--") + 1:])

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene


def link(obj):
    S.collection.objects.link(obj)
    return obj


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


def principled(name, **values):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    node = m.node_tree.nodes["Principled BSDF"]
    for key, value in values.items():
        node.inputs[key.replace("_", " ")].default_value = value
    return m


def glass(name, tint=(0.62, 0.78, 1.0), density=0.55, roughness=0.012, film=360.0):
    m = principled(name, **{"Base Color": (1, 1, 1, 1), "Roughness": roughness, "IOR": 1.47, "Transmission Weight": 1.0, "Thin Film Thickness": film, "Thin Film IOR": 1.36})
    tree = m.node_tree
    absorb = tree.nodes.new("ShaderNodeVolumeAbsorption")
    absorb.inputs["Color"].default_value = (*tint, 1)
    absorb.inputs["Density"].default_value = density
    tree.links.new(absorb.outputs["Volume"], tree.nodes["Material Output"].inputs["Volume"])
    return m


def band(name, a, b, width, thick, lean=0.0, sway=0.0, phase=0.0, swell=0.0, swell_at=0.0, segments=720, profile=56, square=0.42):
    """A closed ribbon. Its cross-section is a soft rectangle that leans and sways as it goes round."""
    verts, faces = [], []
    for i in range(segments):
        u = 2 * math.pi * i / segments
        centre = Vector((a * math.cos(u), b * math.sin(u), 0))
        tangent = Vector((-a * math.sin(u), b * math.cos(u), 0)).normalized()
        outward = Vector((tangent.y, -tangent.x, 0))
        up = Vector((0, 0, 1))
        angle = math.radians(lean + sway * math.sin(u + math.radians(phase)))
        across = up * math.cos(angle) + outward * math.sin(angle)
        through = outward * math.cos(angle) - up * math.sin(angle)
        w = width * (1 + swell * math.cos(u - math.radians(swell_at)))
        for k in range(profile):
            t = 2 * math.pi * k / profile
            c, s = math.cos(t), math.sin(t)
            x = math.copysign(abs(c) ** square, c) * w / 2
            y = math.copysign(abs(s) ** (square * 1.7), s) * thick / 2
            verts.append(centre + across * x + through * y)
    for i in range(segments):
        for k in range(profile):
            n, m = (i + 1) % segments, (k + 1) % profile
            faces.append((i * profile + k, n * profile + k, n * profile + m, i * profile + m))
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.shade_smooth()
    mesh.update()
    return link(bpy.data.objects.new(name, mesh))


def orbit_frame(incline, tilt=LIGHT, at=(0, 0, 0)):
    """Tip the ring toward the viewer, then raise its right side by the light angle."""
    return Matrix.Translation(at) @ Matrix.Rotation(math.radians(-tilt), 4, "Y") @ Matrix.Rotation(math.radians(incline), 4, "X")


def sphere(name, radius, at, material, segments=128):
    mesh = bpy.data.meshes.new(name)
    obj = link(bpy.data.objects.new(name, mesh))
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=segments, v_segments=segments // 2, radius=radius)
    bm.to_mesh(mesh)
    bm.free()
    mesh.shade_smooth()
    obj.location = at
    mesh.materials.append(material)
    return obj


def disc(name, radius, thick, bevel, material, segments=256):
    import bmesh
    mesh = bpy.data.meshes.new(name)
    obj = link(bpy.data.objects.new(name, mesh))
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=radius, radius2=radius, depth=thick)
    bm.to_mesh(mesh)
    bm.free()
    mod = obj.modifiers.new("edge", "BEVEL")
    mod.width, mod.segments, mod.limit_method = bevel, 10, "ANGLE"
    mesh.shade_smooth()
    obj.modifiers.new("normals", "WEIGHTED_NORMAL")
    mesh.materials.append(material)
    return obj


def plane(name, size, at, rot, material):
    s = size / 2
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)], [], [(0, 1, 2, 3)])
    obj = link(bpy.data.objects.new(name, mesh))
    obj.location, obj.rotation_euler = at, [math.radians(r) for r in rot]
    mesh.materials.append(material)
    return obj


def area(name, at, target, size, power, colour, spread=180):
    data = bpy.data.lights.new(name, "AREA")
    data.shape, data.size, data.size_y = "RECTANGLE", size[0], size[1]
    data.energy, data.color, data.spread = power, colour, math.radians(spread)
    obj = link(bpy.data.objects.new(name, data))
    obj.location = at
    aim(obj, target)
    obj.visible_camera = False
    return obj


def camera(at, target, lens, stop=None, focus=None):
    data = bpy.data.cameras.new("camera")
    data.lens, data.sensor_width = lens, 36
    obj = link(bpy.data.objects.new("camera", data))
    obj.location = at
    aim(obj, target)
    if stop:
        data.dof.use_dof, data.dof.aperture_fstop = True, stop
        data.dof.focus_distance = (Vector(focus or target) - Vector(at)).length
    S.camera = obj
    return obj


def world(colour, strength=1.0):
    w = bpy.data.worlds.new("world")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (*colour, 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = strength
    S.world = w


def noise_bump(material, scale, strength, distance=0.02):
    tree = material.node_tree
    noise, bump = tree.nodes.new("ShaderNodeTexNoise"), tree.nodes.new("ShaderNodeBump")
    noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = scale, 8
    bump.inputs["Strength"].default_value, bump.inputs["Distance"].default_value = strength, distance
    coord = tree.nodes.new("ShaderNodeTexCoord")
    tree.links.new(coord.outputs["Object"], noise.inputs["Vector"])
    tree.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    tree.links.new(bump.outputs["Normal"], tree.nodes["Principled BSDF"].inputs["Normal"])


def pearl_material(colour, glow=0.0):
    return principled("pearl", **{"Base Color": (*colour, 1), "Roughness": 0.08, "Transmission Weight": 0.45, "IOR": 1.5, "Coat Weight": 1.0, "Coat Roughness": 0.02, "Subsurface Weight": 0.25, "Emission Color": (*colour, 1), "Emission Strength": glow})


def night_lights(k=1.0):
    area("bronze", (-6.2, -2.4, 2.6), (0, 0, 0), (0.7, 5.5), 620 * k, (1.0, 0.63, 0.34))
    area("cobalt", (5.6, -2.2, 1.4), (0.6, 0, 0), (2.6, 5.0), 820 * k, (0.10, 0.32, 1.0))
    area("sky", (1.2, 0.4, 6.4), (0, 0, 0), (7.0, 0.5), 540 * k, (0.78, 0.90, 1.0))
    area("rim", (0.4, 6.4, 1.2), (0, 0, 0), (9.0, 0.35), 460 * k, (0.55, 0.78, 1.0))
    area("low", (-1.0, -3.4, -4.4), (0, 0, 0), (6.0, 0.3), 180 * k, (0.35, 0.60, 1.0))


def scene_orbit():
    """The ring on black. Light on black is additive, so it lifts off cleanly and can circle a headline."""
    size = (2400, 1240)
    world((0, 0, 0))
    ring = band("ribbon", 3.3, 3.3, 0.62, 0.085, lean=24, sway=13, phase=40, swell=0.16, swell_at=-80)
    ring.matrix_world = orbit_frame(21)
    ring.data.materials.append(glass("night", (0.42, 0.64, 1.0), 0.9))
    spot = orbit_frame(21) @ Vector((3.3 * math.cos(math.radians(58)), 3.3 * math.sin(math.radians(58)), 0.62))
    sphere("pearl", 0.235, spot, pearl_material((0.62, 0.90, 1.0), 0.35))
    night_lights()
    camera((0, -17, 0.0), (0, 0, 0.02), 82)
    return size


def scene_meridian():
    """Midnight Meridian: the ring standing on a still black floor."""
    size = (2400, 1500)
    world((0.0012, 0.0022, 0.0045))
    ring = band("ribbon", 2.6, 2.6, 0.56, 0.08, lean=22, sway=16, phase=30, swell=0.18, swell_at=-70)
    ring.matrix_world = orbit_frame(24, at=(1.5, 0, 1.75))
    ring.data.materials.append(glass("night", (0.40, 0.62, 1.0), 1.0))
    frame = orbit_frame(24, at=(1.5, 0, 1.75))
    sphere("pearl", 0.21, frame @ Vector((2.6 * math.cos(math.radians(62)), 2.6 * math.sin(math.radians(62)), 0.55)), pearl_material((0.62, 0.90, 1.0), 0.45))
    floor = principled("floor", **{"Base Color": (0.006, 0.008, 0.012, 1), "Roughness": 0.23, "Specular IOR Level": 0.62})
    noise_bump(floor, 3.2, 0.06)
    plane("floor", 60, (0, 0, 0), (0, 0, 0), floor)
    night_lights(1.15)
    camera((-0.2, -13.5, 2.05), (0.0, 0, 1.55), 62, 2.8, (1.5, -2.2, 1.0))
    return size


def scene_eclipse():
    """Porcelain Eclipse: one body passing in front of another, in daylight."""
    size = (2400, 1500)
    world((0.86, 0.875, 0.90), 0.34)
    wall = principled("plaster", **{"Base Color": (0.80, 0.775, 0.735, 1), "Roughness": 0.92, "Specular IOR Level": 0.2})
    noise_bump(wall, 46, 0.10, 0.006)
    plane("wall", 60, (0, 1.6, 0), (90, 0, 0), wall)
    silver = principled("silver", **{"Base Color": (0.80, 0.81, 0.83, 1), "Metallic": 1.0, "Roughness": 0.16})
    graphite = principled("graphite", **{"Base Color": (0.018, 0.019, 0.023, 1), "Roughness": 0.34, "Coat Weight": 0.6, "Coat Roughness": 0.08})
    porcelain = principled("porcelain", **{"Base Color": (0.86, 0.845, 0.81, 1), "Roughness": 0.20, "Subsurface Weight": 0.12, "Coat Weight": 0.7, "Coat Roughness": 0.05})
    back = disc("silver", 2.05, 0.10, 0.045, silver)
    back.location, back.rotation_euler = (1.85, 1.05, 0.28), (math.radians(90), 0, 0)
    front = disc("porcelain", 1.86, 0.34, 0.15, porcelain)
    front.location, front.rotation_euler = (1.55, 0.35, 0.05), (math.radians(90), 0, 0)
    ring = band("hoop", 2.62, 2.62, 0.09, 0.035, lean=0, segments=720, profile=32)
    ring.matrix_world = orbit_frame(19, at=(1.62, 0.1, 0.12))
    ring.data.materials.append(graphite)
    at = orbit_frame(19, at=(1.62, 0.1, 0.12)) @ Vector((2.62 * math.cos(math.radians(-52)), 2.62 * math.sin(math.radians(-52)), 0.0))
    sphere("pearl", 0.17, at, pearl_material((0.13, 0.55, 0.56)))
    area("sun", (-7.5, -8.2, 7.4), (1.5, 0.6, 0), (1.1, 1.1), 3300, (1.0, 0.965, 0.915))
    area("window", (-3.0, -7.5, 1.0), (1.5, 0, 0), (5.0, 7.0), 260, (0.90, 0.95, 1.0))
    camera((-0.15, -15.5, 0.35), (0.0, 0, 0.12), 72, 4.0, (1.5, 0.1, 0.1))
    return size


def scene_lens():
    """First Light: glass on champagne paper, early sun, light bent onto the page."""
    size = (2400, 1600)
    world((1.0, 0.93, 0.86), 0.36)
    paper = principled("paper", **{"Base Color": (0.80, 0.655, 0.535, 1), "Roughness": 0.95, "Specular IOR Level": 0.12})
    noise_bump(paper, 90, 0.16, 0.004)
    ground = plane("paper", 60, (0, 0, 0), (0, 0, 0), paper)
    clear = glass("clear", (1.0, 0.975, 0.94), 0.10, 0.0, 300.0)
    ring = band("ribbon", 1.75, 1.75, 0.40, 0.075, lean=20, sway=14, phase=20, swell=0.16, swell_at=-60)
    place = Matrix.Translation((1.55, 0.7, 0.86)) @ Matrix.Rotation(math.radians(26), 4, "Z") @ Matrix.Rotation(math.radians(-LIGHT), 4, "Y") @ Matrix.Rotation(math.radians(9), 4, "X")
    ring.matrix_world = place
    ring.data.materials.append(clear)
    bead = sphere("pearl", 0.27, place @ Vector((1.75 * math.cos(math.radians(200)), 1.75 * math.sin(math.radians(200)), 0.40)), glass("bead", (0.10, 0.62, 0.60), 3.2, 0.0, 0.0))
    sun = bpy.data.lights.new("sun", "SPOT")
    sun.energy, sun.color, sun.spot_size, sun.shadow_soft_size = 60000, (1.0, 0.86, 0.69), math.radians(38), 0.10
    lamp = link(bpy.data.objects.new("sun", sun))
    lamp.location = (-15.5, 8.0, 8.4)
    aim(lamp, (1.0, 0.2, 0.3))
    sun.cycles.is_caustics_light = True
    for obj in (ring, bead):
        obj.cycles.is_caustics_caster = True
    ground.cycles.is_caustics_receiver = True
    area("sky", (3, -6, 9), (0, 0, 0), (9, 9), 210, (0.86, 0.92, 1.0))
    camera((-0.1, -9.2, 7.3), (-0.05, 0.25, 0.25), 58, 5.6, (1.4, 0.2, 0.6))
    return size


def scene_ribbon():
    """A close study of the material, for backgrounds and swatches."""
    size = (2000, 1250)
    world((0.0008, 0.0016, 0.0034))
    ring = band("ribbon", 3.3, 3.3, 0.95, 0.13, lean=30, sway=20, phase=70, swell=0.10)
    ring.matrix_world = orbit_frame(17)
    ring.data.materials.append(glass("night", (0.38, 0.61, 1.0), 0.8, 0.008, 420.0))
    night_lights(0.9)
    camera((1.0, -9.4, 1.0), (1.5, -2.2, -0.35), 100, 1.8, (1.6, -3.0, -0.6))
    return size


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
C.sample_clamp_indirect = 12
R.resolution_x, R.resolution_y, R.resolution_percentage = size[0], size[1], round(opt.scale * 100)
R.image_settings.file_format, R.image_settings.color_mode, R.image_settings.color_depth = "PNG", "RGB", "8"
S.view_settings.view_transform = "Standard" if opt.scene == "orbit" else "AgX"
S.view_settings.look = "None" if opt.scene == "orbit" else ("AgX - Base Contrast" if opt.scene in ("eclipse", "lens") else "AgX - Medium High Contrast")
S.view_settings.exposure = {"orbit": -0.35, "meridian": 0.1, "eclipse": 0.25, "lens": 0.15, "ribbon": 0.1}[opt.scene]
os.makedirs(opt.out, exist_ok=True)
R.filepath = os.path.abspath(os.path.join(opt.out, f"{opt.scene}.png"))
start = time.monotonic()
bpy.ops.render.render(write_still=True)
receipt = {"scene": opt.scene, "renderer": f"Blender {bpy.app.version_string} Cycles CPU", "width": round(size[0] * opt.scale), "height": round(size[1] * opt.scale), "samples": opt.samples, "seconds": round(time.monotonic() - start, 1), "lightAngle": LIGHT, "generativeModel": None}
with open(os.path.join(opt.out, f"{opt.scene}.json"), "w") as f:
    json.dump(receipt, f, indent=2)
print(json.dumps(receipt))
