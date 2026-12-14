'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js'

type NebulaPalette = {
  /** Base hue of the particles, 0-360 */
  hue: number
  /** How far the hue may drift between particles */
  hueVariance: number
  saturation: number
  lightness: number
  /** Particle opacity, 0-1 */
  opacity: number
  /** Particle diameter in CSS pixels */
  size: number
  /** Additive blending + bloom glow. Only reads well on dark backgrounds. */
  glow: boolean
}

const palettes: Record<'dark' | 'light', NebulaPalette> = {
  // Cyan glow on the dark background
  dark: {
    hue: 200,
    hueVariance: 20,
    saturation: 1,
    lightness: 0.6,
    opacity: 0.7,
    size: 1.2,
    glow: true
  },
  // Violet ink on the light background
  light: {
    hue: 262,
    hueVariance: 24,
    saturation: 0.85,
    lightness: 0.5,
    opacity: 0.55,
    size: 1.6,
    glow: false
  }
}

const config = {
  particles: {
    maxCount: 50_000,
    // One particle for every N CSS pixels of canvas area
    pixelsPerParticle: 45,
    depth: 5
  },
  simulation: {
    noiseSpeed: 0.1,
    noiseScale: 1.2,
    noiseForce: 0.001,
    mouseRepulsion: 0.005,
    mouseRadius: 2,
    friction: 0.95
  },
  bloom: {
    strength: 0.6,
    radius: 0.4,
    threshold: 0.1
  },
  camera: {
    fov: 75,
    distance: 5,
    parallaxIntensity: 0.005
  }
}

const vertexShader = /* glsl */ `
  attribute vec3 color;
  varying vec3 vColor;
  uniform float u_pointSize;
  uniform float u_distance;

  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = u_pointSize * (u_distance / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  uniform float u_opacity;

  void main() {
    if (distance(gl_PointCoord, vec2(0.5)) > 0.5) discard;
    gl_FragColor = vec4(vColor, u_opacity);
  }
`

const wrap = (value: number, half: number) => {
  if (value > half) return value - half * 2
  if (value < -half) return value + half * 2
  return value
}

type QuantumNebulaProps = {
  theme?: 'dark' | 'light'
  className?: string
}

const QuantumNebula = (props: QuantumNebulaProps) => {
  const { theme = 'dark', className = 'absolute inset-0 z-0 h-full w-full' } = props
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    const palette = palettes[theme]
    const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)').matches

    let width = Math.max(mount.clientWidth, 1)
    let height = Math.max(mount.clientHeight, 1)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(config.camera.fov, width / height, 0.1, 1000)
    camera.position.z = config.camera.distance

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      // WebGL unavailable: leave the area empty
      return
    }
    renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio, 2))
    renderer.setSize(width, height)
    renderer.setClearColor(0x00_00_00, 0)
    mount.append(renderer.domElement)

    let composer: EffectComposer | null = null
    if (palette.glow) {
      composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      composer.addPass(
        new UnrealBloomPass(
          new THREE.Vector2(width, height),
          config.bloom.strength,
          config.bloom.radius,
          config.bloom.threshold
        )
      )
    }

    // The particle volume fills whatever the camera sees at z = 0,
    // so the nebula spans the container whatever its aspect ratio.
    const halfDepth = config.particles.depth / 2
    let halfX = 1
    let halfY = 1
    const updateBounds = () => {
      halfY = Math.tan(THREE.MathUtils.degToRad(config.camera.fov / 2)) * config.camera.distance
      halfX = halfY * camera.aspect
      // Overscan so the nearest particles also cover the edges
      halfX *= 1.15
      halfY *= 1.15
    }
    updateBounds()

    const count = Math.min(
      config.particles.maxCount,
      Math.max(1500, Math.round((width * height) / config.particles.pixelsPerParticle))
    )
    const positions = new Float32Array(count * 3)
    const colors = new Float32Array(count * 3)
    const velocities = new Float32Array(count * 3)

    const seedPositions = () => {
      for (let i = 0; i < count; i++) {
        const i3 = i * 3
        positions[i3] = (Math.random() * 2 - 1) * halfX
        positions[i3 + 1] = (Math.random() * 2 - 1) * halfY
        positions[i3 + 2] = (Math.random() * 2 - 1) * halfDepth
      }
      velocities.fill(0)
    }
    seedPositions()

    const color = new THREE.Color()
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      const hue = (palette.hue + (Math.random() - 0.5) * palette.hueVariance + 360) % 360
      // Shader output is written straight to the canvas, so keep the colours in sRGB
      color.setHSL(hue / 360, palette.saturation, palette.lightness, THREE.SRGBColorSpace)
      color.convertLinearToSRGB()
      colors[i3] = color.r
      colors[i3 + 1] = color.g
      colors[i3 + 2] = color.b
    }

    const geometry = new THREE.BufferGeometry()
    const positionAttribute = new THREE.BufferAttribute(positions, 3)
    positionAttribute.setUsage(THREE.DynamicDrawUsage)
    geometry.setAttribute('position', positionAttribute)
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))

    const material = new THREE.ShaderMaterial({
      uniforms: {
        u_pointSize: { value: palette.size * renderer.getPixelRatio() },
        u_distance: { value: config.camera.distance },
        u_opacity: { value: palette.opacity }
      },
      vertexShader,
      fragmentShader,
      transparent: true,
      blending: palette.glow ? THREE.AdditiveBlending : THREE.NormalBlending,
      depthWrite: false,
      depthTest: false
    })

    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    scene.add(points)

    // Pointer position in normalised canvas coordinates (-1..1)
    const mouse = { x: 0, y: 0, active: false }
    const render = () => {
      if (composer) composer.render()
      else renderer.render(scene, camera)
    }

    const { noiseSpeed, noiseScale, noiseForce, mouseRepulsion, mouseRadius, friction } =
      config.simulation
    const start = performance.now()

    const step = () => {
      const t = ((performance.now() - start) / 1000) * noiseSpeed
      const mouseX = mouse.x * halfX
      const mouseY = mouse.y * halfY

      for (let i = 0; i < count; i++) {
        const i3 = i * 3
        let x = positions[i3]!
        let y = positions[i3 + 1]!
        let z = positions[i3 + 2]!

        // Swirling flow field
        let fx = Math.sin(y * noiseScale + t)
        let fy = Math.cos(z * noiseScale + t)
        let fz = Math.sin(x * noiseScale + t)
        const length = Math.hypot(fx, fy, fz) || 1
        fx = (fx / length) * noiseForce
        fy = (fy / length) * noiseForce
        fz = (fz / length) * noiseForce

        // Pointer repulsion
        if (mouse.active) {
          const dx = x - mouseX
          const dy = y - mouseY
          const distance = Math.hypot(dx, dy, z)
          if (distance < mouseRadius && distance > 0) {
            const push = mouseRepulsion / (distance * (distance + 0.1))
            fx += dx * push
            fy += dy * push
            fz += z * push
          }
        }

        const vx = (velocities[i3]! + fx) * friction
        const vy = (velocities[i3 + 1]! + fy) * friction
        const vz = (velocities[i3 + 2]! + fz) * friction
        velocities[i3] = vx
        velocities[i3 + 1] = vy
        velocities[i3 + 2] = vz

        x += vx
        y += vy
        z += vz

        // Wrap around the volume
        x = wrap(x, halfX)
        y = wrap(y, halfY)
        z = wrap(z, halfDepth)

        positions[i3] = x
        positions[i3 + 1] = y
        positions[i3 + 2] = z
      }
      positionAttribute.needsUpdate = true

      camera.position.x += (mouse.x * config.camera.parallaxIntensity - camera.position.x) * 0.02
      camera.position.y += (-mouse.y * config.camera.parallaxIntensity - camera.position.y) * 0.02
      camera.lookAt(scene.position)
    }

    let frameId = 0
    let visible = true
    const loop = () => {
      step()
      render()
      frameId = requestAnimationFrame(loop)
    }
    const startLoop = () => {
      if (reducedMotion || frameId !== 0 || !visible || document.hidden) return
      frameId = requestAnimationFrame(loop)
    }
    const stopLoop = () => {
      cancelAnimationFrame(frameId)
      frameId = 0
    }

    const handleResize = () => {
      const nextWidth = Math.max(mount.clientWidth, 1)
      const nextHeight = Math.max(mount.clientHeight, 1)
      if (nextWidth === width && nextHeight === height) return
      width = nextWidth
      height = nextHeight
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height)
      composer?.setSize(width, height)
      updateBounds()
      seedPositions()
      positionAttribute.needsUpdate = true
      render()
    }

    const handlePointerMove = (event: PointerEvent) => {
      const rect = mount.getBoundingClientRect()
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      mouse.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1)
      mouse.active = true
    }

    const handleVisibility = () => {
      if (document.hidden) stopLoop()
      else startLoop()
    }

    const resizeObserver = new ResizeObserver(handleResize)
    resizeObserver.observe(mount)

    // Don't burn CPU simulating particles nobody can see
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? true
      if (visible) startLoop()
      else stopLoop()
    })
    intersectionObserver.observe(mount)

    globalThis.addEventListener('pointermove', handlePointerMove, { passive: true })
    document.addEventListener('visibilitychange', handleVisibility)

    render()
    startLoop()

    return () => {
      stopLoop()
      resizeObserver.disconnect()
      intersectionObserver.disconnect()
      globalThis.removeEventListener('pointermove', handlePointerMove)
      document.removeEventListener('visibilitychange', handleVisibility)
      renderer.domElement.remove()
      geometry.dispose()
      material.dispose()
      composer?.dispose()
      renderer.dispose()
    }
  }, [theme])

  return <div ref={mountRef} aria-hidden='true' className={className} />
}

export default QuantumNebula
