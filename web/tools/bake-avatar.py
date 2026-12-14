"""Bake an Avaturn GLB into the static mesh + camera rig this site needs.

Scene.tsx clones the loaded glb with scene.clone(true), which breaks skinned
meshes, so the avatar is baked to a static mesh in a chosen pose. Then a camera
named `Camera` with an action named `CameraAction` (24 fps) is authored, plus the
`focus-*` empties the scroll logic looks up by name.

Run from the repo root:
  .tools\\blender-4.5.17-windows-x64\\blender.exe -b -P web/tools/bake-avatar.py
"""
import math

import bpy
from mathutils import Quaternion, Vector

SRC = r"C:\Users\Sharun Thomas\Downloads\model (2).glb"
OUT = r"G:\3D_resume\web\public\models\me.glb"

FPS = 24
FRAMES_PER_NODE = 50
NODES = 5
TOTAL_FRAMES = NODES * FRAMES_PER_NODE + 100  # 350, same as the placeholder rig
POSE_FRAME = 0  # frame of the imported idle that has a natural standing pose

# ---------------------------------------------------------------- import
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)

scene = bpy.context.scene
scene.render.fps = FPS
scene.frame_start = 0
scene.frame_end = TOTAL_FRAMES

# drop anything that isn't part of the character (Avaturn ships a unit Icosphere)
for obj in list(bpy.data.objects):
    if obj.type == "MESH" and obj.name.lower().startswith("icosphere"):
        print("removing", obj.name)
        bpy.data.objects.remove(obj, do_unlink=True)

armature = next(o for o in bpy.data.objects if o.type == "ARMATURE")
meshes = [o for o in bpy.data.objects if o.type == "MESH"]
print("meshes:", [m.name for m in meshes])

# Pose the character, then bake that deformation into the mesh VERTICES while
# keeping the rig for cursor-driven head movement.
#
# Order matters: applying the pose as "rest" does not move vertices, so glTF
# (whose inverse bind matrices come from the rest pose) would export the T-pose.
# Bake the modifier first, then reset the rig to rest and re-attach the skin.
scene.frame_set(POSE_FRAME)
bpy.context.view_layer.update()

for obj in meshes:
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    for mod in list(obj.modifiers):
        if mod.type == "ARMATURE":
            try:
                bpy.ops.object.modifier_apply(modifier=mod.name)
            except RuntimeError as exc:
                print("modifier_apply failed on", obj.name, exc)
    obj.select_set(False)

# drop the imported idle, then return the rig to its rest pose
if armature.animation_data:
    armature.animation_data.action = None
for act in list(bpy.data.actions):
    try:
        bpy.data.actions.remove(act)
    except RuntimeError as exc:
        print("could not remove action", act.name, exc)

bpy.context.view_layer.objects.active = armature
bpy.ops.object.mode_set(mode="POSE")
bpy.ops.pose.select_all(action="SELECT")
bpy.ops.pose.transforms_clear()
bpy.ops.object.mode_set(mode="OBJECT")

# re-skin: the mesh is now modelled in the standing pose, rig is at rest
for obj in meshes:
    if not any(m.type == "ARMATURE" for m in obj.modifiers):
        mod = obj.modifiers.new(name="Armature", type="ARMATURE")
        mod.object = armature

# ---------------------------------------------------------------- focus anchors
def empty(name, x, y, z):
    obj = bpy.data.objects.new(name, None)
    obj.empty_display_size = 0.1
    obj.location = (x, y, z)
    scene.collection.objects.link(obj)
    return obj

empty("focus-0", 0.0, -0.06, 1.63)  # hero: face
for k in range(1, NODES + 1):
    empty(f"focus-{k}", 0.0, 0.0, 1.34)  # timeline: chest
empty("focus-works", 0.0, 0.0, 1.16)

# ---------------------------------------------------------------- camera
cam_data = bpy.data.cameras.new("Camera")
cam_data.sensor_fit = "VERTICAL"
cam_data.angle = math.radians(23)  # matches the placeholder rig
cam = bpy.data.objects.new("Camera", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam.rotation_mode = "QUATERNION"

# Blender is Z-up and the character faces -Y, so the camera sits at -Y.
# The look-at x offset pushes the figure left of centre, clear of the résumé column.
STOPS = [
    (0, (0.72, -3.25, 1.92), (0.36, 0.0, 1.56)),
    (50, (1.85, -4.15, 1.66), (0.42, 0.0, 1.34)),
    (100, (-1.70, -4.25, 1.60), (0.42, 0.0, 1.34)),
    (150, (1.95, -3.90, 1.68), (0.42, 0.0, 1.36)),
    (200, (-1.85, -4.00, 1.72), (0.42, 0.0, 1.38)),
    (250, (0.75, -4.35, 1.66), (0.40, 0.0, 1.30)),
    (TOTAL_FRAMES, (2.75, -4.05, 1.54), (0.32, 0.0, 1.14)),
]

prev = None
for frame, pos, target in STOPS:
    cam.location = Vector(pos)
    direction = Vector(target) - cam.location
    q = direction.to_track_quat("-Z", "Y")
    if prev is not None and prev.dot(q) < 0:
        q = Quaternion((-q.w, -q.x, -q.y, -q.z))
    prev = q
    cam.rotation_quaternion = q
    cam.keyframe_insert("location", frame=frame)
    cam.keyframe_insert("rotation_quaternion", frame=frame)

action = cam.animation_data.action
action.name = "CameraAction"
action.use_fake_user = True

# smooth, non-overshooting interpolation between stops
for fcurve in action.fcurves:
    for kp in fcurve.keyframe_points:
        kp.interpolation = "BEZIER"
        kp.handle_left_type = "AUTO_CLAMPED"
        kp.handle_right_type = "AUTO_CLAMPED"

print("camera action:", action.name, "frames:", tuple(action.frame_range))

# ---------------------------------------------------------------- export
bpy.ops.object.select_all(action="DESELECT")
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    export_animations=True,
    export_animation_mode="ACTIONS",
    export_cameras=True,
    export_lights=False,
    export_apply=False,
    export_yup=True,
)
print("exported:", OUT)
