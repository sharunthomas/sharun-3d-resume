// Generates a placeholder `me.glb` that honours the contract Scene.tsx expects:
//   - a camera node + an animation clip literally named `CameraAction` (24 fps)
//   - empties named `focus-0`, `focus-1` … `focus-5`, `focus-works`
//   - a stand-in figure, so the scroll-driven camera has something to orbit
//
// Frame convention (see web/src/data/focusPoints.ts):
//   frame 0        → hero (`focus-0`)
//   frame 50 * k   → k-th timeline node (`focus-k`)
//   last frame     → works (`focus-works`)
//
// Run from web/:  node tools/make-placeholder-model.mjs
import { writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as THREE from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'

// three's GLTFExporter wraps the binary chunk in a Blob and reads it back through
// FileReader; Node has Blob but not FileReader, so provide the one method it uses.
if (typeof globalThis.FileReader === 'undefined') {
  globalThis.FileReader = class {
    readAsArrayBuffer(blob) {
      blob.arrayBuffer().then((buf) => {
        this.result = buf
        this.onloadend?.()
      })
    }
  }
}

const FPS = 24
const NODES = 5
const FRAMES_PER_NODE = 50
const RESUME_FRAMES = NODES * FRAMES_PER_NODE // 250
const WORKS_FRAMES = 100 // tail segment, any length
const TOTAL_FRAMES = RESUME_FRAMES + WORKS_FRAMES // 350

const root = new THREE.Group()
root.name = 'root'

// ---------------------------------------------------------------- figure
// A deliberately monochrome stand-in: this gets replaced by the real avatar,
// so it reads as a sculpture rather than a half-finished person.
const stone = new THREE.MeshStandardMaterial({ color: '#3c4655', roughness: 0.42, metalness: 0.18 })

const figure = new THREE.Group()
figure.name = 'figure'

function add(geo, mat, pos, rot, scale, name) {
  const mesh = new THREE.Mesh(geo, mat)
  if (pos) mesh.position.set(...pos)
  if (rot) mesh.rotation.set(...rot)
  if (scale) mesh.scale.set(...scale)
  if (name) mesh.name = name
  mesh.castShadow = true
  mesh.receiveShadow = true
  figure.add(mesh)
  return mesh
}

// legs
add(new THREE.CapsuleGeometry(0.076, 0.62, 6, 12), stone, [-0.088, 0.46, 0], null, null, 'leg-left')
add(new THREE.CapsuleGeometry(0.076, 0.62, 6, 12), stone, [0.088, 0.46, 0], null, null, 'leg-right')
// feet
add(new THREE.BoxGeometry(0.11, 0.055, 0.24), stone, [-0.088, 0.028, 0.04], null, null, 'foot-left')
add(new THREE.BoxGeometry(0.11, 0.055, 0.24), stone, [0.088, 0.028, 0.04], null, null, 'foot-right')
// hips + torso
add(new THREE.CapsuleGeometry(0.155, 0.2, 6, 16), stone, [0, 0.95, 0], null, null, 'hips')
add(new THREE.CapsuleGeometry(0.165, 0.26, 6, 16), stone, [0, 1.22, 0], null, null, 'torso')
// shoulders
add(new THREE.SphereGeometry(0.072, 16, 12), stone, [-0.198, 1.43, 0], null, null, 'shoulder-left')
add(new THREE.SphereGeometry(0.072, 16, 12), stone, [0.198, 1.43, 0], null, null, 'shoulder-right')
// arms, hanging with a slight outward angle
add(new THREE.CapsuleGeometry(0.042, 0.46, 6, 12), stone, [-0.225, 1.13, 0], [0, 0, 0.07], null, 'arm-left')
add(new THREE.CapsuleGeometry(0.042, 0.46, 6, 12), stone, [0.225, 1.13, 0], [0, 0, -0.07], null, 'arm-right')
// neck + head
add(new THREE.CylinderGeometry(0.048, 0.052, 0.09, 16), stone, [0, 1.5, 0], null, null, 'neck')
add(new THREE.SphereGeometry(0.108, 24, 18), stone, [0, 1.62, 0.005], null, [0.94, 1.1, 1], 'head')

root.add(figure)

// ---------------------------------------------------------------- focus anchors
function empty(name, x, y, z) {
  const o = new THREE.Object3D()
  o.name = name
  o.position.set(x, y, z)
  root.add(o)
  return o
}

const head = new THREE.Vector3(0, 1.62, 0)
const chest = new THREE.Vector3(0, 1.24, 0)

empty('focus-0', head.x, head.y, head.z - 0.02)
for (let k = 1; k <= NODES; k++) empty(`focus-${k}`, chest.x, chest.y, chest.z)
empty('focus-works', 0, 1.1, 0)

// ---------------------------------------------------------------- camera
const camera = new THREE.PerspectiveCamera(23, 1.6, 0.1, 100)
camera.name = 'Camera'
root.add(camera)

// One key pose per stop: [frame, camera position, look-at point].
// Distances are tuned against the 23° glb FOV: hero ≈ 1.9 units from the head
// (head ≈ 1/3 of frame height), timeline stops ≈ 3 units (standing portrait).
// A small yaw offset pushes the figure left of centre, clear of the résumé column.
const stops = [
  { frame: 0, pos: [0.5, 1.66, 1.78], look: [0, 1.6, 0] }, // hero: face
  { frame: 50, pos: [1.35, 1.5, 2.55], look: [0, 1.3, 0] },
  { frame: 100, pos: [-1.25, 1.42, 2.6], look: [0, 1.3, 0] },
  { frame: 150, pos: [1.5, 1.52, 2.2], look: [0, 1.32, 0] },
  { frame: 200, pos: [-1.4, 1.55, 2.35], look: [0, 1.34, 0] },
  { frame: 250, pos: [0.45, 1.5, 2.75], look: [0, 1.28, 0] },
  { frame: TOTAL_FRAMES, pos: [2.0, 1.36, 2.6], look: [0, 1.12, 0] }, // works pan
]

const YAW = THREE.MathUtils.degToRad(-9)
const yawQ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), YAW)

const posValues = []
const quatValues = []
const times = []
const up = new THREE.Vector3(0, 1, 0)
const m = new THREE.Matrix4()
const prev = new THREE.Quaternion()
let flip = false

for (const [i, s] of stops.entries()) {
  const p = new THREE.Vector3(...s.pos)
  const t = new THREE.Vector3(...s.look)
  m.lookAt(p, t, up)
  const q = new THREE.Quaternion().setFromRotationMatrix(m).multiply(yawQ)
  // keep quaternions on the same hemisphere so slerp never takes the long way round
  if (i > 0 && prev.dot(q) < 0) {
    q.set(-q.x, -q.y, -q.z, -q.w)
    flip = !flip
  }
  prev.copy(q)
  times.push(s.frame / FPS)
  posValues.push(p.x, p.y, p.z)
  quatValues.push(q.x, q.y, q.z, q.w)
}

const clip = new THREE.AnimationClip('CameraAction', TOTAL_FRAMES / FPS, [
  new THREE.VectorKeyframeTrack('Camera.position', times, posValues),
  new THREE.QuaternionKeyframeTrack('Camera.quaternion', times, quatValues),
])

root.updateMatrixWorld(true)

// ---------------------------------------------------------------- export
const scene = new THREE.Scene()
scene.name = 'Scene'
scene.add(root)

const exporter = new GLTFExporter()
const glb = await new Promise((res, rej) => {
  exporter.parse(scene, res, rej, { binary: true, animations: [clip] })
})

const out = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'models', 'me.glb')
writeFileSync(out, Buffer.from(glb))
console.log(
  `wrote ${out} (${(glb.byteLength / 1024).toFixed(1)} KB, ${TOTAL_FRAMES} frames @ ${FPS}fps, editor quat flip=${flip})`,
)
