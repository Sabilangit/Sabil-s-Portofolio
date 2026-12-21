import {
  Color,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  Mesh,
  Object3D,
  ShaderMaterial,
  type Texture,
} from 'three'

// The two Blender layouts use a 14.4 × 9 and a 3.9 × 8.44 camera gate.
// Each row is [x, y, radius, rotation x/y/z, finish] in Blender's Z-up space.
const finCount = 48
const desktop = [
  [-4.92, 2.52, 1.08, 0.51, -0.42, 0.31, 0],
  [-3.78, 2.28, 0.41, 0.31, -0.35, -0.38, 2],
  [4.69, -2.12, 1.04, -0.5, 0.41, -0.47, 0],
  [5.84, -2.34, 0.45, -0.3, 0.13, 0.52, 1],
] as const
const mobile = [
  [-1.04, 2.43, 0.68, 0.39, -0.37, 0.3, 0],
  [-0.29, 2.89, 0.27, 0.34, -0.35, -0.41, 2],
  [1.18, -1.89, 0.54, -0.5, 0.37, -0.43, 0],
] as const

// The studio texture contains three Blender material captures, sampled by the
// view-space normal. Instance colors select the finish and its brightness.
export function createDuo(model: Group, studio: Texture) {
  const material = new ShaderMaterial({
    uniforms: { studio: { value: studio } },
    vertexShader: `
      varying vec3 n;
      varying vec2 finish;
      void main() {
        mat3 basis = mat3(instanceMatrix);
        vec3 scale2 = vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        n = normalMatrix * basis * (normal / scale2);
        finish = instanceColor.rg;
        gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.);
      }`,
    fragmentShader: `
      uniform sampler2D studio;
      varying vec3 n;
      varying vec2 finish;
      void main() {
        vec2 uv = normalize(n).xy * .492 + .5;
        uv.x = (finish.x + uv.x) / 3.;
        gl_FragColor = vec4(texture2D(studio, uv).rgb * finish.y, 1.);
      }`,
  })
  function copies(name: string, count: number) {
    const source = model.getObjectByName(name) as Mesh
    if (Array.isArray(source.material)) source.material.forEach((m) => m.dispose())
    else source.material.dispose()
    const mesh = new InstancedMesh(source.geometry, material, count)
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    return mesh
  }
  const group = new Group()
  const fins = copies('Fin', 2 * finCount)
  const stars = copies('Star', desktop.length)
  const part = new Object3D()
  group.add(fins, stars)
  group.position.z = -19
  const tint = new Color()
  const path = Array.from({ length: finCount }, (_, i) => {
    const t = i / (finCount - 1)
    const silver = i === 10 || i === 11 || (i >= 31 && i <= 33)
    tint.setRGB(silver ? 0 : 1, silver ? 0.92 : i % 2 ? 0.84 : 1, 0)
    fins.setColorAt(i, tint)
    fins.setColorAt(i + finCount, tint)
    return {
      t,
      x: 1.35 + t * 6.95,
      y: 2.22 * Math.sin(3.45 * t - 0.24) + 0.58 * t,
      z: -0.6 * Math.cos(t * Math.PI * 2),
      tangent: Math.atan2(2.22 * 3.45 * Math.cos(3.45 * t - 0.24) + 0.58, 6.95),
      roll: Math.PI * (-0.27 + 1.68 * t),
      tilt: 0.19 + 0.17 * Math.sin(t * 3 * Math.PI),
      span: 0.52 + 1.69 * Math.sin(t * Math.PI) ** 0.9,
    }
  })
  let portrait = false
  function resize(width: number, height: number) {
    portrait = width / height <= 0.8
    const layout = portrait ? mobile : desktop
    const sx = width / (portrait ? 3.9 : 14.4)
    const sy = height / (portrait ? 8.44 : 9)
    const scale = Math.min(sx, sy)
    group.scale.set(sx, sy, scale)
    // Preserve the star silhouettes on wide screens and tablets.
    stars.scale.set(scale / sx, scale / sy, 1)
    fins.rotation.z = portrait ? 0.49 : 0
    fins.position.y = portrait ? 0.38 : 0.22
    fins.scale.setScalar(portrait ? 0.436 : 1)
    stars.count = layout.length
    layout.forEach((row, i) => stars.setColorAt(i, tint.setRGB(row[6], 1, 0)))
    stars.instanceColor!.needsUpdate = true
  }

  function draw(time: number, x: number, y: number, progress: number, pulse: number) {
    const away = progress * progress
    const scale = portrait ? 0.45 : 1
    const layout = portrait ? mobile : desktop
    layout.forEach(([sx, sy, r, rx, ry, rz], i) => {
      const drift = time * 1.1 + i * 1.7
      const parallax = scale * (i % 2 ? 0.52 : 0.27)
      part.position.set(
        (sx * (1 + away * 0.88) + x * parallax) / stars.scale.x,
        (sy * (1 + away * 0.85) - y * parallax + scale * 0.065 * Math.sin(drift)) / stars.scale.y,
        0,
      )
      part.rotation.set(
        rx + 0.1 * Math.cos(drift) + 0.24 * y,
        ry + 0.16 * Math.sin(drift) + 0.38 * x,
        rz + progress * (sx < 0 ? -1 : 1),
        'ZYX',
      )
      part.scale.setScalar(r)
      part.updateMatrix()
      stars.setMatrixAt(i, part.matrix)
    })
    stars.instanceMatrix.needsUpdate = true

    for (let i = 0; i < fins.count; i++) {
      const side = i < finCount ? -1 : 1
      const a = path[i % finCount]!
      // A crest moves towards the button as the pointer enters or scroll advances.
      const distance = (a.t + pulse * 1.94 - 1.47) * 5
      const ripple = Math.exp(-distance * distance)
      const turn = Math.min(1, Math.max(0, progress * 2 + a.t - 1))
      part.position.set(side * a.x + x * a.t * 0.42, side * a.y - y * a.t * 0.38, a.z)
      part.rotation.set(
        a.roll + 0.83 * ripple + Math.PI * turn + y * 0.24,
        a.tilt + x * 0.22,
        a.tangent + (side < 0 ? Math.PI : 0),
        'ZYX',
      )
      part.scale.set(1, (a.span / 0.52) * (1 + 0.16 * ripple) * (1 - 0.83 * away), 1 - 0.72 * away)
      part.updateMatrix()
      fins.setMatrixAt(i, part.matrix)
    }
    fins.instanceMatrix.needsUpdate = true
  }
  function dispose() {
    fins.geometry.dispose()
    stars.geometry.dispose()
    fins.dispose()
    stars.dispose()
    material.dispose()
    studio.dispose()
  }
  return { group, resize, draw, dispose }
}
