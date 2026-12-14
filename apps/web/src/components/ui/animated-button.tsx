'use client'

import { cn } from '@simbashrd/utils'
import { motion } from 'motion/react'

type AnimatedButtonProps = {
  children: React.ReactNode
  className?: string
  href?: string
  onClick?: () => void
}

const maskImage =
  'linear-gradient(-75deg, white calc(var(--mask-x) + 20%), transparent calc(var(--mask-x) + 30%), white calc(var(--mask-x) + 100%))'

const borderMask = 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)'

const shineTransition = {
  repeat: Infinity,
  duration: 1,
  ease: 'linear',
  repeatDelay: 1
} as const

// Adapted from VengeanceUI's animated button: a shine sweeps across the label
// and around the border every two seconds.
const AnimatedButton = (props: AnimatedButtonProps) => {
  const { children, className, href, onClick } = props
  const Component = href ? motion.a : motion.button

  return (
    <Component
      href={href}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30, mass: 0.5 }}
      className={cn(
        'bg-background border-border text-foreground relative inline-flex items-center justify-center overflow-hidden rounded-xl border px-6 py-2 font-medium',
        'focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-1',
        '[--shine:rgba(0,0,0,.66)] dark:[--shine:rgba(255,255,255,.66)]',
        className
      )}
    >
      <motion.span
        className='relative z-10 flex size-full items-center justify-center font-light tracking-wide'
        style={{ WebkitMaskImage: maskImage, maskImage }}
        initial={{ '--mask-x': '100%' }}
        animate={{ '--mask-x': '-100%' }}
        transition={shineTransition}
      >
        {children}
      </motion.span>
      <motion.span
        aria-hidden
        className='absolute inset-0 block rounded-xl p-px'
        style={{
          background: 'linear-gradient(-75deg, transparent 30%, var(--shine) 50%, transparent 70%)',
          backgroundSize: '200% 100%',
          mask: borderMask,
          maskComposite: 'exclude',
          WebkitMask: borderMask,
          WebkitMaskComposite: 'xor'
        }}
        initial={{ backgroundPosition: '100% 0', opacity: 0 }}
        animate={{ backgroundPosition: ['100% 0', '0% 0'], opacity: [0, 1, 0] }}
        transition={shineTransition}
      />
    </Component>
  )
}

export default AnimatedButton
