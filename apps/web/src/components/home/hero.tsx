'use client'

import { useTranslations } from '@simbashrd/i18n/client'
// import Spline from '@splinetool/react-spline'
import { motion } from 'motion/react'
import localFont from 'next/font/local'
import { useTheme } from 'next-themes'
import { useState } from 'react'

import CrystalizedBall from '@/components/crystalized-ball/crystalized-ball'
import ScrambleText from '@/components/mdx/scramble-text'

const montserrat = localFont({
  src: '../../../public/fonts/Montserrat/Montserrat-VariableFont_wght.ttf',
  weight: '100 900',
  display: 'swap'
})

// Seconds between characters settling in ScrambleText, used to chain the four
// pieces so the title decodes from its first character to its last
const SETTLE_STEP = 0.035

const gradientStyle = {
  backgroundSize: '200% auto',
  WebkitBackgroundClip: 'text' as const,
  color: 'transparent'
}

const gradientClassName =
  'bg-[linear-gradient(90deg,#111111,#6b7280_45%,#6b7280)] dark:bg-[linear-gradient(90deg,rgb(129_167_195),#ffffff_45%,#ffffff)]'

const GradientAccent = (props: { children: React.ReactNode }) => {
  const { children } = props
  const [forward, setForward] = useState(() => Math.random() > 0.5)

  return (
    <motion.span
      className={gradientClassName}
      style={gradientStyle}
      animate={{
        backgroundPosition: forward ? ['0% 0', '200% 0'] : ['200% 0', '0% 0']
      }}
      transition={{ duration: 1.5, ease: 'easeInOut' }}
      onAnimationComplete={() => {
        setForward(Math.random() > 0.45)
      }}
    >
      {children}
    </motion.span>
  )
}

const Hero = () => {
  const t = useTranslations()
  const { resolvedTheme } = useTheme()
  const isLight = resolvedTheme === 'light'
  const lineOnePrefix = t('homepage.hero.line-one-prefix')
  const lineOneAccent = t('homepage.hero.line-one-accent')
  const lineTwoPrefix = t('homepage.hero.line-two-prefix')
  const lineTwoAccent = t('homepage.hero.line-two-accent')

  return (
    <div className='my-16 space-y-6'>
      <div className='relative flex h-[32rem] flex-col items-center justify-center gap-8'>
        <div className='absolute inset-0 opacity-50'>
          <CrystalizedBall
            preset='plasma'
            theme={isLight ? 'light' : 'dark'}
            color={isLight ? '#38bdf8' : '#b492b4'}
            size={0.9}
            crackle={0.85}
            fill={0.5}
            interactive
            hoverStrength={0.7}
          />
        </div>
        <div className='pointer-events-none relative flex flex-col gap-4 text-center text-2xl font-light sm:text-3xl'>
          <h1
            className={`${montserrat.className} flex flex-col flex-wrap items-center gap-2 text-2xl font-light text-black sm:text-3xl dark:text-white`}
          >
            <motion.div
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 0.5 }}
              transition={{ ease: 'easeOut' }}
              className='flex flex-wrap justify-center gap-x-2'
            >
              <span>
                <ScrambleText text={lineOnePrefix} />
              </span>
              <GradientAccent>
                <ScrambleText text={lineOneAccent} delay={lineOnePrefix.length * SETTLE_STEP} />
              </GradientAccent>
            </motion.div>
            <motion.div
              initial={{ x: 30, opacity: 0.5 }}
              animate={{ x: 0, opacity: 0.5 }}
              transition={{ ease: 'easeOut' }}
              className='flex flex-wrap justify-center gap-x-2'
            >
              <span>
                <ScrambleText
                  text={lineTwoPrefix}
                  delay={(lineOnePrefix.length + lineOneAccent.length) * SETTLE_STEP}
                />
              </span>
              <GradientAccent>
                <ScrambleText
                  text={lineTwoAccent}
                  delay={
                    (lineOnePrefix.length + lineOneAccent.length + lineTwoPrefix.length) *
                    SETTLE_STEP
                  }
                />
              </GradientAccent>
            </motion.div>
          </h1>
        </div>
        {/* <div className='relative h-96 w-96'>
          <Spline
            scene='https://prod.spline.design/eK88pRzI7VUHDuIt/scene.splinecode'
            className={`h-full w-full scale-150`}
            style={{ maxWidth: '80%', maxHeight: '100%' }}
          />
        </div> */}
      </div>
    </div>
  )
}

export default Hero
