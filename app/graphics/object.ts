import { WebGLRenderer, OrthographicCamera, Scene, Group, Mesh, ShaderMaterial } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

// Softbox reflections in view space, without a full environment-map convolution.
function brushedMetal(tone: number, blue: boolean) {
  return new ShaderMaterial({
    uniforms: { tone: { value: tone }, accent: { value: blue } },
    vertexShader: `
      varying vec3 n;
      varying vec3 local;
      void main() {
        local = position;
        n = normalMatrix * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      }
    `,
    fragmentShader: `
      uniform float tone;
      uniform bool accent;
      varying vec3 n;
      varying vec3 local;
      void main() {
        vec3 v = normalize(n);
        vec3 r = reflect(vec3(0.,0.,-1.), v);
        float outer = pow(1.0-max(0., v.z), 3.);
        float band = exp(-pow(abs(r.x + .27*r.y + .56)*4.,2.));
        float edge = exp(-pow(abs(r.y - .22)*11.,2.));
        float sheen = pow(max(dot(r,normalize(vec3(-.8,.4,.1))),0.),12.);
        float k = .018 + tone*.19 + .062*max(v.y,0.) + .24*outer;
        k += (.17+tone) * (band*.65 + edge*1.15 + sheen*1.35);
        k += .42 * exp(-pow(abs(r.x + .4*r.y - .72)*16.,2.));
        float grain = fract(sin(dot(local.xy, vec2(322., 614.)))*43758.);
        vec3 col = vec3(k + grain*.022) * vec3(.94,.96,1.04);
        if(accent) col = vec3(.04,.20,.96)+.5*k;
        gl_FragColor = vec4(col,1.);
      }
    `,
  })
}

export function mountObject(host: HTMLElement, url: string, inside = false) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  const camera = new OrthographicCamera(-2.45, 2.45, 2.45, -2.45, 0.1, 40)
  camera.position.set(0, 7.2, 10)
  camera.lookAt(0, 0, 0)
  const pivot = new Group()
  scene.add(pivot)
  let x = 0,
    y = 0,
    scroll = 0,
    frame = 0,
    visible = false,
    ready = false,
    disposed = false
  const area = host.closest('section')!
  function schedule() {
    if (visible && ready && !frame && !document.hidden && !disposed) frame = requestAnimationFrame(draw)
  }
  function draw() {
    frame = 0
    if (!visible || disposed) return
    const rx = (inside ? 2.88 : 0) + y * 0.26 + scroll * 0.62
    const ry = x * 0.42 - scroll * 0.8
    pivot.rotation.x += (rx - pivot.rotation.x) * 0.125
    pivot.rotation.y += (ry - pivot.rotation.y) * 0.125
    renderer.render(scene, camera)
    host.classList.add('ready')
    if (Math.abs(rx - pivot.rotation.x) + Math.abs(ry - pivot.rotation.y) > 0.001) schedule()
  }
  function resize() {
    const size = Math.max(1, Math.round(Math.min(host.clientWidth * devicePixelRatio, 1160)))
    renderer.setSize(size, size, false)
    schedule()
  }
  function move(e: PointerEvent) {
    if (e.pointerType === 'touch') return
    x = e.clientX / innerWidth - 0.5
    y = e.clientY / innerHeight - 0.5
    schedule()
  }
  function reset() {
    x = y = 0
    schedule()
  }
  function update() {
    if (!visible) return
    const next = Math.max(0, -area.getBoundingClientRect().top / innerHeight)
    if (!inside && next > 0.53) {
      cancelAnimationFrame(frame)
      frame = 0
      return
    }
    scroll = next
    schedule()
  }
  const view = new IntersectionObserver(([entry]) => {
    visible = !!entry?.isIntersecting
    update()
  })
  const resizeObserver = new ResizeObserver(resize)
  function release(model: Group) {
    model.traverse((obj) => {
      if (!(obj instanceof Mesh)) return
      obj.geometry.dispose()
      obj.material.dispose()
    })
  }
  function destroy() {
    if (disposed) return
    disposed = true
    cancelAnimationFrame(frame)
    view.disconnect()
    resizeObserver.disconnect()
    area.removeEventListener('pointermove', move)
    area.removeEventListener('pointerleave', reset)
    document.removeEventListener('visibilitychange', update)
    window.removeEventListener('scroll', update)
    canvas.removeEventListener('webglcontextlost', destroy)
    host.classList.remove('ready')
    canvas.remove()
    release(pivot)
    renderer.dispose()
  }
  new GLTFLoader().load(
    url,
    ({ scene: model }) => {
      if (disposed) return release(model)
      model.traverse((mesh) => {
        if (mesh instanceof Mesh) {
          const old = mesh.material
          mesh.material = brushedMetal(Math.sqrt(old.color.r), old.color.b > 0.5 && old.color.r < 0.05)
          old.dispose()
        }
      })
      pivot.add(model)
      if (inside) pivot.rotation.x = 2.88
      host.append(canvas)
      ready = true
      resizeObserver.observe(host)
      view.observe(host)
      area.addEventListener('pointermove', move)
      area.addEventListener('pointerleave', reset)
      window.addEventListener('scroll', update, { passive: true })
      document.addEventListener('visibilitychange', update)
      canvas.addEventListener('webglcontextlost', destroy)
    },
    undefined,
    destroy,
  )
  return destroy
}
