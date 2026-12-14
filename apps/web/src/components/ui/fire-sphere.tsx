'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'
import { CopyShader } from 'three/examples/jsm/shaders/CopyShader.js'

const vert = `
  varying vec3 vNormal;
  void main() {
    vNormal = normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const frag = `
  #define NUM_OCTAVES 5
  uniform vec4 resolution;
  uniform vec3 color1;
  uniform vec3 color0;
  uniform float time;
  varying vec3 vNormal;

  float rand(vec2 n) { return fract(sin(dot(n, vec2(12.9898, 4.1414))) * 43758.5453); }

  float noise(vec2 p){
    vec2 ip = floor(p);
    vec2 u = fract(p);
    u = u*u*(3.0-2.0*u);
    float res = mix(
      mix(rand(ip),rand(ip+vec2(1.0,0.0)),u.x),
      mix(rand(ip+vec2(0.0,1.0)),rand(ip+vec2(1.0,1.0)),u.x),u.y);
    return res*res;
  }

  float fbm(vec2 x) {
    float v = 0.0;
    float a = 0.5;
    vec2 shift = vec2(100.0);
    mat2 rot = mat2(cos(0.5), sin(0.5), -sin(0.5), cos(0.50));
    for (int i = 0; i < NUM_OCTAVES; ++i) {
      v += a * noise(x);
      x = rot * x * 2.0 + shift;
      a *= 0.5;
    }
    return v;
  }

  vec3 rgbcol(float r, float g, float b) { return vec3(r/255.0,g/255.0,b/255.0); }

  float setOpacity(float r, float g, float b) {
    float tone = (r + g + b) / 3.0;
    return tone < 0.99 ? 0.0 : 1.0;
  }

  void main(){
    vec2 uv = normalize(vNormal).xy * 0.5 + 0.5;
    vec2 newUv = uv + vec2(0.0, -time*0.0004);
    float scale = 12.0;
    vec2 p = newUv * scale;
    float n = fbm(p + fbm(p));

    vec4 backColor = vec4(1.0 - uv.y) + vec4(vec3(n*(1.0 - uv.y)), 1.0);
    backColor.a = setOpacity(backColor.r, backColor.g, backColor.b);
    backColor.rgb = rgbcol(color1.r, color1.g, color1.b);

    vec4 frontColor = vec4(1.08 - uv.y) + vec4(vec3(n*(1.0 - uv.y)), 1.0);
    frontColor.a = setOpacity(frontColor.r, frontColor.g, frontColor.b);
    frontColor.rgb = rgbcol(color0.r, color0.g, color0.b);

    // edge
    frontColor.a = frontColor.a - backColor.a;

    gl_FragColor = frontColor.a > 0.0 ? frontColor : backColor;
  }
`

export type FireSphereProps = {
  /** Bloom intensity (default 1.7) */
  bloomStrength?: number
  /** Bloom radius (default 0.8) */
  bloomRadius?: number
  /** Bloom threshold (default 0) */
  bloomThreshold?: number
  /** Border RGB in 0–255 (default [74,30,0]) */
  color0?: [number, number, number]
  /** Base RGB in 0–255 (default [201,158,72]) */
  color1?: [number, number, number]
  /** Render only the fire, on a transparent canvas, so the page shows through (default false) */
  transparent?: boolean
  /** Camera distance; lower values make the sphere larger. About 3 fills the container height (default 5) */
  cameraDistance?: number
  /** Vertical shift of the sphere in world units; positive moves it up (default 0) */
  offsetY?: number
  /** Whether to animate (default true) */
  animate?: boolean
  /** Optional extra classes for the wrapper */
  className?: string
}

type FireSphereApi = {
  uniforms?: {
    time: { value: number }
    resolution: { value: THREE.Vector4 }
    color1: { value: THREE.Vector3 }
    color0: { value: THREE.Vector3 }
  }
  bloomPass?: UnrealBloomPass
}

const DEFAULT_COLOR0: [number, number, number] = [74, 30, 0]
const DEFAULT_COLOR1: [number, number, number] = [201, 158, 72]

const FireSphere = (props: FireSphereProps) => {
  const {
    bloomStrength = 1.7,
    bloomRadius = 0.8,
    bloomThreshold = 0,
    color0 = DEFAULT_COLOR0,
    color1 = DEFAULT_COLOR1,
    transparent = false,
    cameraDistance = 5,
    offsetY = 0,
    animate = true,
    className = ''
  } = props
  const mountRef = useRef<HTMLDivElement | null>(null)
  const apiRef = useRef<FireSphereApi>({})
  const animateRef = useRef(animate)

  useEffect(() => {
    animateRef.current = animate
  }, [animate])

  // init, mount once
  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    let width = mount.clientWidth
    let height = mount.clientHeight

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000)
    camera.position.z = cameraDistance

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: transparent })
    if (transparent) renderer.setClearColor(0x00_00_00, 0)
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio, 2))
    renderer.setSize(width, height)
    mount.append(renderer.domElement)

    const composer = new EffectComposer(renderer)
    composer.addPass(new RenderPass(scene, camera))
    const bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 1.5, 0.4, 0.85)
    composer.addPass(bloomPass)
    // When the bloom pass draws to the screen itself it forces the canvas opaque.
    // A final copy pass keeps the alpha channel, so only the fire is visible.
    if (transparent) composer.addPass(new ShaderPass(CopyShader))

    const uniforms = {
      time: { value: 0 },
      resolution: { value: new THREE.Vector4(width, height, 1, 1) },
      color1: { value: new THREE.Vector3(...DEFAULT_COLOR1) },
      color0: { value: new THREE.Vector3(...DEFAULT_COLOR0) }
    }

    const geometry = new THREE.SphereGeometry(1.7, 64, 64)
    const material = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      vertexShader: vert,
      fragmentShader: frag
    })
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.y = offsetY
    scene.add(mesh)

    const onResize = () => {
      width = mount.clientWidth
      height = mount.clientHeight
      if (!width || !height) return
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      composer.setSize(width, height)
      uniforms.resolution.value.set(width, height, 1, 1)
    }
    const resizeObserver = new ResizeObserver(onResize)
    resizeObserver.observe(mount)

    const startedAt = performance.now()
    let raf = 0
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (animateRef.current) {
        uniforms.time.value = performance.now() - startedAt
      }
      composer.render()
    }
    tick()

    apiRef.current = { uniforms, bloomPass }

    return () => {
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      geometry.dispose()
      material.dispose()
      composer.dispose()
      renderer.dispose()
      scene.clear()
      renderer.domElement.remove()
      apiRef.current = {}
    }
  }, [transparent, cameraDistance, offsetY])

  // push prop changes to GPU/PP without re-creating scene
  useEffect(() => {
    const { uniforms } = apiRef.current
    if (!uniforms) return
    uniforms.color0.value.set(...color0)
    uniforms.color1.value.set(...color1)
  }, [color0, color1])

  useEffect(() => {
    const { bloomPass } = apiRef.current
    if (!bloomPass) return
    bloomPass.threshold = bloomThreshold
    bloomPass.strength = bloomStrength
    bloomPass.radius = bloomRadius
  }, [bloomStrength, bloomRadius, bloomThreshold])

  return (
    <div className={`relative size-full ${className}`}>
      <div ref={mountRef} className='absolute inset-0' />
    </div>
  )
}

export { FireSphere }
