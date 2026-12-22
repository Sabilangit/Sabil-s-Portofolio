import { WebGLRenderer, OrthographicCamera, Scene, TextureLoader, Group, Mesh, ShaderMaterial } from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { createDuo } from './duo'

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

export function mountObject(host: HTMLElement, root: string, inside = false) {
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!context) return
  // Keep the full-resolution posters on software WebGL (e.g. SwiftShader) to avoid blocking the main thread.
  const debugInfo = context.getExtension('WEBGL_debug_renderer_info')
  if (debugInfo) {
    const rendererName = String(context.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || '')
    if (/swiftshader|llvmpipe|software|subzero/i.test(rendererName)) {
      context.getExtension('WEBGL_lose_context')?.loseContext()
      return
    }
  }
  const renderer = new WebGLRenderer({ canvas, context })
  const scene = new Scene()
  const camera = new OrthographicCamera(-2.45, 2.45, 2.45, -2.45, 0.1, 40)
  camera.position.set(0, 7.2, 10)
  camera.lookAt(0, 0, 0)
  const pivot = new Group()
  scene.add(pivot, camera)
  const area = host.closest('section')!
  const stage = inside ? host : host.closest<HTMLElement>('.hero-art')!
  const dial = host.closest('.dial')
  let duo: ReturnType<typeof createDuo> | undefined
  let x = 0,
    y = 0,
    scroll = 0,
    progress = 0,
    frame = 0,
    paused = true,
    disposed = false
  let idleTimer = 0
  let pulseAt = -Infinity
  let units = 1
  function schedule() {
    if (!paused && !frame && !document.hidden && !disposed) frame = requestAnimationFrame(draw)
  }
  function draw(now: number) {
    frame = 0
    if (paused || disposed || document.hidden) return
    const rx = (inside ? 2.88 : 0) + y * 0.26 + scroll * 0.62
    const ry = x * 0.42 - scroll * 0.8
    pivot.rotation.x += (rx - pivot.rotation.x) * 0.125
    pivot.rotation.y += (ry - pivot.rotation.y) * 0.125
    const moving = Math.abs(rx - pivot.rotation.x) + Math.abs(ry - pivot.rotation.y) > 0.001
    const pulse = Math.max(0, Math.min(1, (now - pulseAt) / 900))
    if (duo) {
      // Project the existing GSAP-transformed link into the full hero canvas.
      const button = host.getBoundingClientRect()
      const bounds = stage.getBoundingClientRect()
      pivot.position
        .set(0, (bounds.top + bounds.height / 2 - button.top - button.height / 2) * units, 0)
        .applyQuaternion(camera.quaternion)
      pivot.scale.setScalar((button.width * units) / 4.9)
      duo.draw(now / 1000, x, y, progress, pulse)
    }
    renderer.render(scene, camera)
    stage.classList.add('ready')
    if (moving || pulse < 1) schedule()
    else if (duo && progress === 0) {
      // Only the floating stars need new frames while the pointer is still.
      window.clearTimeout(idleTimer)
      idleTimer = window.setTimeout(schedule, 34)
    }
  }
  function resize() {
    const w = Math.max(1, stage.clientWidth),
      h = Math.max(1, stage.clientHeight)
    units = 4.9 / Math.max(1, host.clientWidth)
    camera.right = (w * units) / 2
    camera.left = -camera.right
    camera.top = (h * units) / 2
    camera.bottom = -camera.top
    camera.updateProjectionMatrix()
    duo?.resize(w * units, h * units)
    const density = Math.min(devicePixelRatio, 1160 / host.clientWidth, Math.sqrt(2200000 / (w * h)))
    renderer.setSize(Math.round(w * density), Math.round(h * density), false)
    update()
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
  function pulse() {
    pulseAt = performance.now()
    schedule()
  }
  function update() {
    const rect = area.getBoundingClientRect()
    scroll = Math.max(0, -rect.top / innerHeight)
    progress = Math.min(1, Math.max(0, -rect.top) / Math.max(1, rect.height - stage.clientHeight) / 0.63)
    paused = rect.bottom <= 0 || rect.top >= innerHeight || (!inside && progress >= 1)
    schedule()
  }
  const view = new IntersectionObserver(update)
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
    window.clearTimeout(idleTimer)
    cancelAnimationFrame(frame)
    view.disconnect()
    resizeObserver.disconnect()
    area.removeEventListener('pointermove', move)
    area.removeEventListener('pointerleave', reset)
    dial?.removeEventListener('pointerenter', pulse)
    dial?.removeEventListener('focus', pulse)
    document.removeEventListener('visibilitychange', update)
    window.removeEventListener('scroll', update)
    canvas.removeEventListener('webglcontextlost', destroy)
    stage.classList.remove('ready')
    canvas.remove()
    release(pivot)
    duo?.dispose()
    renderer.dispose()
  }
  const loader = new GLTFLoader()
  async function load() {
    const [button, model, studio] = await Promise.allSettled([
      loader.loadAsync(root + 'button.glb'),
      inside ? undefined : loader.loadAsync(root + 'duo.glb'),
      inside ? undefined : new TextureLoader().loadAsync(root + 'studio.webp'),
    ])
    if (
      disposed ||
      button.status === 'rejected' ||
      model.status === 'rejected' ||
      studio.status === 'rejected'
    ) {
      if (button.status === 'fulfilled') release(button.value.scene)
      if (model.status === 'fulfilled' && model.value) release(model.value.scene)
      if (studio.status === 'fulfilled') studio.value?.dispose()
      destroy()
      return
    }
    if (model.value && studio.value) {
      duo = createDuo(model.value.scene, studio.value)
      camera.add(duo.group)
    }
    button.value.scene.traverse((mesh) => {
      if (mesh instanceof Mesh) {
        const old = mesh.material
        mesh.material = brushedMetal(Math.sqrt(old.color.r), old.color.b > 0.5 && old.color.r < 0.05)
        old.dispose()
      }
    })
    pivot.add(button.value.scene)
    if (inside) pivot.rotation.x = 2.88
    stage.append(canvas)
    resizeObserver.observe(stage)
    resizeObserver.observe(host)
    view.observe(host)
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerleave', reset)
    dial?.addEventListener('pointerenter', pulse)
    dial?.addEventListener('focus', pulse)
    document.addEventListener('visibilitychange', update)
    window.addEventListener('scroll', update, { passive: true })
    canvas.addEventListener('webglcontextlost', destroy)
    resize()
  }
  load().catch(destroy)
  return destroy
}
