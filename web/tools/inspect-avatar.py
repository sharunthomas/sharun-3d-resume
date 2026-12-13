"""Diagnostics: inspect an imported Avaturn GLB (rig, pose, bounds).

Run:  .tools\\blender-4.5.17-windows-x64\\blender.exe -b -P web/tools/inspect-avatar.py
"""
import bpy

SRC = r"C:\Users\Sharun Thomas\Downloads\model (2).glb"

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=SRC)

print("\n=== OBJECTS ===")
for o in bpy.data.objects:
    print(f"  {o.type:10s} {o.name!r} parent={o.parent.name if o.parent else None}")

arm = next((o for o in bpy.data.objects if o.type == "ARMATURE"), None)
print("\n=== ARMATURE ===", arm.name if arm else None)
if arm:
    print("bones:", len(arm.data.bones))
    print("actions:", [(a.name, tuple(a.frame_range)) for a in bpy.data.actions])
    print("fps:", bpy.context.scene.render.fps, "range:", bpy.context.scene.frame_start, bpy.context.scene.frame_end)

print("\n=== MESH BOUNDS (world) ===")
for o in bpy.data.objects:
    if o.type != "MESH":
        continue
    pts = [o.matrix_world @ v.co for v in o.data.vertices]
    xs = [p.x for p in pts]; ys = [p.y for p in pts]; zs = [p.z for p in pts]
    print(f"  {o.name}: verts={len(pts)} x=[{min(xs):.3f},{max(xs):.3f}] y=[{min(ys):.3f},{max(ys):.3f}] z=[{min(zs):.3f},{max(zs):.3f}]")

if arm:
    print("\n=== POSE SAMPLES (bone head, world) ===")
    dg = bpy.context.evaluated_depsgraph_get()
    for frame in (0, 1, 12, 24, 60, 120):
        bpy.context.scene.frame_set(frame)
        dg.update()
        a = arm.evaluated_get(dg)
        row = []
        for name in ("Hips", "Head", "LeftHand", "RightHand", "LeftFoot", "RightFoot"):
            pb = a.pose.bones.get(name)
            if pb:
                w = a.matrix_world @ pb.head
                row.append(f"{name}=({w.x:.2f},{w.y:.2f},{w.z:.2f})")
        print(f"  f{frame}: " + "  ".join(row))
