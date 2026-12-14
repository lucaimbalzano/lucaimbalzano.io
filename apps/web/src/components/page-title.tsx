'use client'

import { Separator } from '@simbashrd/ui'
import { motion } from 'motion/react'
import { useTheme } from 'next-themes'
import { useEffect, useRef, useState } from 'react'

import QuantumNebula from '@/components/ui/quantum-nebula'

type PageTitleProps = {
  title: string
  description: string
  animate?: boolean
  /** Particle band behind the title (default true) */
  nebula?: boolean
}

const animation = {
  hide: {
    x: -30,
    opacity: 0
  },
  show: {
    x: 0,
    opacity: 1
  }
}

const PageTitle = (props: PageTitleProps) => {
  const { title, description, animate = true, nebula: showNebula = true } = props
  const { resolvedTheme } = useTheme()
  const nebulaRef = useRef<HTMLDivElement>(null)
  const separatorRef = useRef<HTMLDivElement>(null)
  const [nebulaHeight, setNebulaHeight] = useState(0)

  // The nebula fills the band between the top of the page and the separator
  useEffect(() => {
    const nebula = nebulaRef.current
    const separator = separatorRef.current
    if (!nebula || !separator) return

    const measure = () => {
      const height = separator.getBoundingClientRect().top - nebula.getBoundingClientRect().top
      setNebulaHeight(Math.max(0, Math.round(height)))
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)

    return () => {
      observer.disconnect()
    }
  }, [])

  return (
    <div className='mb-16 mt-6 sm:mb-24 sm:mt-12'>
      {showNebula && (
        <div
          ref={nebulaRef}
          className='pointer-events-none absolute inset-x-0 top-0 -z-10 overflow-hidden'
          style={{ height: nebulaHeight }}
        >
          {resolvedTheme && nebulaHeight > 0 && (
            <QuantumNebula theme={resolvedTheme === 'light' ? 'light' : 'dark'} />
          )}
        </div>
      )}
      <motion.h1
        className='my-4 text-4xl font-bold md:text-5xl'
        {...(animate && {
          initial: animation.hide,
          animate: animation.show
        })}
      >
        {title}
      </motion.h1>
      <motion.h2
        className='text-muted-foreground mb-8'
        {...(animate && {
          initial: animation.hide,
          animate: animation.show,
          transition: {
            delay: 0.1
          }
        })}
      >
        <div dangerouslySetInnerHTML={{ __html: description }} />
      </motion.h2>
      <div ref={separatorRef} className='absolute inset-x-0 translate-y-2 sm:translate-y-6'>
        <Separator />
      </div>
    </div>
  )
}

export default PageTitle
