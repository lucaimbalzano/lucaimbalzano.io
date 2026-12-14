'use client'

import { useTheme } from 'next-themes'

import { FireSphere } from '@/components/ui/fire-sphere'

type Rgb = [number, number, number]

// Light mode: a light-blue fire on a transparent canvas, so the white page shows through.
const LIGHT_BORDER: Rgb = [14, 116, 190]
const LIGHT_BASE: Rgb = [56, 189, 248]

// Dark mode: the sphere renders on an opaque black canvas, and `screen` drops the black.
const FireSphereBackground = () => {
  const { resolvedTheme } = useTheme()

  if (!resolvedTheme) return null

  if (resolvedTheme === 'light') {
    return (
      <div aria-hidden className='pointer-events-none fixed inset-0 -z-10 opacity-70'>
        <FireSphere transparent color0={LIGHT_BORDER} color1={LIGHT_BASE} bloomStrength={0.8} />
      </div>
    )
  }

  return (
    <div
      aria-hidden
      className='pointer-events-none fixed inset-0 -z-10 opacity-70 mix-blend-screen'
    >
      <FireSphere />
    </div>
  )
}

export default FireSphereBackground
