'use client'

import { useTranslations } from '@simbashrd/i18n/client'
import { motion, useInView } from 'motion/react'
import { useTheme } from 'next-themes'
import { useRef } from 'react'

import ScrambleText from '@/components/mdx/scramble-text'
import AnimatedButton from '@/components/ui/animated-button'
import { FireSphere } from '@/components/ui/fire-sphere'

// Light mode: light-blue fire (border and base RGB). Dark mode keeps the default fire colours.
const FIRE_BORDER: [number, number, number] = [14, 116, 190]
const FIRE_BASE: [number, number, number] = [56, 189, 248]

const variants = {
  initial: {
    y: 40,
    opacity: 0
  },
  animate: {
    y: 0,
    opacity: 1
  }
}

const GetInTouch = () => {
  const cardsRef = useRef<HTMLDivElement>(null)
  const isInView = useInView(cardsRef, { once: true, margin: '-100px' })
  const t = useTranslations()
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === 'light'

  return (
    <motion.div
      className='relative p-1'
      initial='initial'
      animate={isInView ? 'animate' : 'initial'}
      variants={variants}
      ref={cardsRef}
      transition={{
        duration: 0.5
      }}
    >
      <div className='flex flex-col gap-6 p-4 lg:p-6'>
        <div className='relative h-96'>
          {/* The mask fades the glow out before the canvas edges, so no box is visible */}
          <div
            aria-hidden
            className='absolute inset-0 [mask-image:radial-gradient(closest-side,black_55%,transparent_100%)]'
          >
            <FireSphere
              transparent
              cameraDistance={2.8}
              offsetY={0.35}
              color0={isLight ? FIRE_BORDER : undefined}
              color1={isLight ? FIRE_BASE : undefined}
            />
          </div>
          <div className='relative flex h-full flex-col items-center gap-3 px-4 pt-4 text-center'>
            <p className='max-w-xl text-balance text-3xl font-semibold sm:text-4xl'>
              <ScrambleText text={t('homepage.get-in-touch.title')} />
            </p>
            <p className='text-foreground/80 max-w-md text-balance'>
              <ScrambleText text={t('homepage.get-in-touch.description')} />
            </p>
            <AnimatedButton href='mailto:lucaimbalzano@gmail.com' className='mt-2 text-sm'>
              {t('homepage.get-in-touch.cta')}
            </AnimatedButton>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export default GetInTouch
