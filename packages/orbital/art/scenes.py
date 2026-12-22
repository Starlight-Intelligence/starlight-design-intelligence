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


def light_field(lobes, seen=(0, 0, 0), streak=0.0):
    """A studio made only of soft lights. Each lobe is (direction, tightness, colour, power).
    The camera sees `seen` instead, so glass is lit by the field while the page behind it stays flat."""
    w = bpy.data.worlds.new("field")
    w.use_nodes = True
    tree, n = w.node_tree, w.node_tree.nodes
    link_up = tree.links.new
    coord = n.new("ShaderNodeTexCoord")
    total = None
    for direction, tight, colour, power in lobes:
        dot = n.new("ShaderNodeVectorMath")
        dot.operation = "DOT_PRODUCT"
        dot.inputs[1].default_value = Vector(direction).normalized()
        link_up(coord.outputs["Generated"], dot.inputs[0])
        fall = n.new("ShaderNodeMath")
        fall.operation = "MULTIPLY_ADD"
        fall.inputs[1].default_value, fall.inputs[2].default_value = tight, -tight
        link_up(dot.outputs["Value"], fall.inputs[0])
        lobe = n.new("ShaderNodeMath")
        lobe.operation = "EXPONENT"
        link_up(fall.outputs[0], lobe.inputs[0])
        tint = n.new("ShaderNodeVectorMath")
        tint.operation = "SCALE"
        tint.inputs[0].default_value = [c * power for c in colour]
        link_up(lobe.outputs[0], tint.inputs["Scale"])
        if total is None:
            total = tint
        else:
            add = n.new("ShaderNodeVectorMath")
            add.operation = "ADD"
            link_up(total.outputs[0], add.inputs[0])
            link_up(tint.outputs[0], add.inputs[1])
            total = add
    if streak:
        stretch = n.new("ShaderNodeMapping")
        stretch.inputs["Scale"].default_value = (1.6, 1.6, 7.5)
        stretch.inputs["Rotation"].default_value = (0.35, 0.2, 0)
        noise = n.new("ShaderNodeTexNoise")
        noise.inputs["Scale"].default_value, noise.inputs["Detail"].default_value = 2.1, 3
        span = n.new("ShaderNodeMapRange")
        span.inputs["From Min"].default_value, span.inputs["From Max"].default_value = 0.34, 0.68
        span.inputs["To Min"].default_value, span.inputs["To Max"].default_value = 1 - streak, 1 + streak
        link_up(coord.outputs["Generated"], stretch.inputs["Vector"])
        link_up(stretch.outputs["Vector"], noise.inputs["Vector"])
        link_up(noise.outputs["Fac"], span.inputs["Value"])
        shape = n.new("ShaderNodeVectorMath")
        shape.operation = "SCALE"
        link_up(total.outputs[0], shape.inputs[0])
        link_up(span.outputs[0], shape.inputs["Scale"])
        total = shape
    path, mix = n.new("ShaderNodeLightPath"), n.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    link_up(path.outputs["Is Camera Ray"], mix.inputs["Factor"])
    link_up(total.outputs[0], mix.inputs[6])
    mix.inputs[7].default_value = (*seen, 1)
    link_up(mix.outputs[2], n["Background"].inputs["Color"])
    S.world = w


def night(seen=(0, 0, 0), k=1.0):
    strip = [((x, 0.42, 0.88), 120, (0.80, 0.91, 1.0), 9 * k) for x in (-0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75)]
    edge = [((-0.92, y, 0.16), 150, (1.0, 0.70, 0.44), 11 * k) for y in (-0.5, -0.25, 0, 0.25, 0.5)]
    light_field([
        ((-1, -0.30, 0.34), 8, (1.0, 0.57, 0.29), 3.6 * k),
        ((1, -0.20, 0.10), 4.5, (0.05, 0.22, 1.0), 4.8 * k),
        ((0.35, -1, -0.55), 7, (0.03, 0.15, 0.85), 2.0 * k),
        ((0.55, 0.9, 0.05), 16, (0.10, 0.36, 1.0), 3.0 * k),
        ((0.1, 0.1, 1), 10, (0.66, 0.84, 1.0), 2.4 * k),
        ((-0.36, -0.62, 0.72), 320, (1, 1, 1), 34 * k),
        ((0.72, -0.55, 0.48), 240, (0.86, 0.95, 1.0), 20 * k),
        *strip, *edge,
    ], seen, 0.85)


def scene_orbit():
    """The ring on black. Light on black is additive, so it lifts off cleanly and can circle a headline."""
    size = (2400, 1240)
    night()
    ring = band("ribbon", 3.3, 3.3, 0.56, 0.15, lean=26, sway=15, phase=40, swell=0.18, swell_at=-80, square=0.5)
    ring.matrix_world = orbit_frame(21)
    ring.data.materials.append(glass("night", (0.40, 0.62, 1.0), 0.75))
    spot = orbit_frame(21) @ Vector((3.3 * math.cos(math.radians(50)), 3.3 * math.sin(math.radians(50)), 0.66))
    sphere("pearl", 0.2, spot, pearl_material((0.62, 0.90, 1.0), 0.25))
    camera((0, -20.5, 0.0), (0, 0, 0.12), 86)
    return size


def scene_meridian():
    """Midnight Meridian: the ring standing on a still black floor."""
    size = (2400, 1500)
    night((0.0011, 0.0021, 0.0043), 1.0)
    at = (1.75, 0, 1.92)
    ring = band("ribbon", 2.35, 2.35, 0.54, 0.15, lean=24, sway=16, phase=30, swell=0.2, swell_at=-70, square=0.5)
    ring.matrix_world = orbit_frame(25, at=at)
    ring.data.materials.append(glass("night", (0.38, 0.61, 1.0), 0.85))
    sphere("pearl", 0.185, orbit_frame(25, at=at) @ Vector((2.35 * math.cos(math.radians(54)), 2.35 * math.sin(math.radians(54)), 0.56)), pearl_material((0.62, 0.90, 1.0), 0.3))
    floor = principled("floor", **{"Base Color": (0.004, 0.006, 0.010, 1), "Roughness": 0.30, "Specular IOR Level": 0.16})
    noise_bump(floor, 2.6, 0.05)
    plane("floor", 80, (0, 0, 0), (0, 0, 0), floor)
    camera((-0.1, -15.6, 2.3), (0.0, 0, 1.72), 62, 3.2, (1.75, -2.0, 1.1))
    return size


def scene_eclipse():
    """Porcelain Eclipse: one body passing in front of another, in daylight."""
    size = (2400, 1500)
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
    camera((-0.1, -17.0, 0.35), (0.0, 0, 0.12), 72, 4.0, (1.6, 0.1, 0.1))
    return size


def scene_lens():
    """First Light: glass on champagne paper, early sun, light bent onto the page."""
    size = (2400, 1600)
    world((1.0, 0.93, 0.86), 0.30)
    paper = principled("paper", **{"Base Color": (0.80, 0.648, 0.522, 1), "Roughness": 0.95, "Specular IOR Level": 0.10})
    noise_bump(paper, 90, 0.16, 0.004)
    ground = plane("paper", 80, (0, 0, 0), (0, 0, 0), paper)

    def clear(name, colour):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        t = m.node_tree
        g = t.nodes.new("ShaderNodeBsdfGlass")
        g.inputs["Color"].default_value, g.inputs["Roughness"].default_value, g.inputs["IOR"].default_value = (*colour, 1), 0.0, 1.47
        t.links.new(g.outputs[0], t.nodes["Material Output"].inputs["Surface"])
        return m

    ring = band("ribbon", 1.62, 1.62, 0.42, 0.17, lean=22, sway=14, phase=20, swell=0.16, swell_at=-60, square=0.62)
    place = Matrix.Translation((1.45, 0.75, 0.88)) @ Matrix.Rotation(math.radians(26), 4, "Z") @ Matrix.Rotation(math.radians(-LIGHT), 4, "Y") @ Matrix.Rotation(math.radians(9), 4, "X")
    ring.matrix_world = place
    ring.data.materials.append(clear("clear", (0.995, 0.985, 0.97)))
    bead = sphere("pearl", 0.25, place @ Vector((1.62 * math.cos(math.radians(205)), 1.62 * math.sin(math.radians(205)), 0.42)), clear("bead", (0.30, 0.80, 0.77)))
    sun = bpy.data.lights.new("sun", "POINT")
    sun.energy, sun.color, sun.shadow_soft_size = 52000, (1.0, 0.85, 0.67), 0.16
    lamp = link(bpy.data.objects.new("sun", sun))
    lamp.location = (-13.5, 7.4, 8.0)
    sun.cycles.is_caustics_light = True
    for obj in (ring, bead):
        obj.cycles.is_caustics_caster = True
    ground.cycles.is_caustics_receiver = True
    area("sky", (3, -6, 9), (0, 0, 0), (9, 9), 190, (0.88, 0.93, 1.0))
    camera((-0.15, -9.8, 7.8), (-0.1, 0.05, 0.25), 58, 5.6, (1.4, 0.2, 0.6))
    return size


def scene_ribbon():
    """A close study of the material, for backgrounds and swatches."""
    size = (2000, 1250)
    night((0.0008, 0.0016, 0.0034), 0.9)
    ring = band("ribbon", 3.3, 3.3, 1.15, 0.24, lean=38, sway=20, phase=70, swell=0.10, square=0.5)
    ring.matrix_world = orbit_frame(27)
    ring.data.materials.append(glass("night", (0.36, 0.60, 1.0), 0.6, 0.006, 420.0))
    camera((0.4, -9.8, 1.9), (0.9, -2.6, -0.75), 72, 2.0, (0.9, -3.1, -1.0))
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
C.sample_clamp_indirect = 0 if opt.scene == "lens" else 14
R.resolution_x, R.resolution_y, R.resolution_percentage = size[0], size[1], round(opt.scale * 100)
R.image_settings.file_format, R.image_settings.color_mode, R.image_settings.color_depth = "PNG", "RGB", "8"
S.view_settings.view_transform = "Standard" if opt.scene == "orbit" else "AgX"
S.view_settings.look = "None" if opt.scene == "orbit" else ("AgX - Base Contrast" if opt.scene in ("eclipse", "lens") else "AgX - Medium High Contrast")
S.view_settings.exposure = {"orbit": -0.6, "meridian": 0.0, "eclipse": 0.42, "lens": 0.3, "ribbon": 0.0}[opt.scene]
os.makedirs(opt.out, exist_ok=True)
R.filepath = os.path.abspath(os.path.join(opt.out, f"{opt.scene}.png"))
start = time.monotonic()
bpy.ops.render.render(write_still=True)
receipt = {"scene": opt.scene, "renderer": f"Blender {bpy.app.version_string} Cycles CPU", "width": round(size[0] * opt.scale), "height": round(size[1] * opt.scale), "samples": opt.samples, "seconds": round(time.monotonic() - start, 1), "lightAngle": LIGHT, "generativeModel": None}
with open(os.path.join(opt.out, f"{opt.scene}.json"), "w") as f:
    json.dump(receipt, f, indent=2)
print(json.dumps(receipt))
