'use client'

import { useTranslations } from '@simbashrd/i18n/client'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'

import RidgelineDitherFooter, {
  type RidgelineSocialIcon
} from '@/components/ui/ridgeline-dither-footer'
import { ThinkingOrb } from '@/components/ui/thinking-orbs'
import { FOOTER_LINKS, SOCIAL_LINKS } from '@/config/links'
import { SITE_GITHUB_REPO_URL, SITE_NAME } from '@/lib/constants'

type FooterPalette = {
  paper: string
  ink: string
  muted: string
  line: string
  heart: string
  tones: string[]
}

// `paper` matches the page background of each theme, so the footer blends into
// the page. `tones` run from the paper to the nearest ridge.
const LIGHT_PALETTE: FooterPalette = {
  paper: '#ffffff',
  ink: '#0a0a0a',
  muted: '#737373',
  line: '#e5e5e5',
  heart: '#e5484d',
  tones: ['#ffffff', '#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0284c7', '#0c4a6e']
}

const DARK_PALETTE: FooterPalette = {
  paper: '#050505',
  ink: '#ffffff',
  muted: '#999999',
  line: '#242424',
  heart: '#ff6369',
  tones: ['#050505', '#1a0d05', '#3a1a08', '#6b2f0c', '#a8551a', '#d98a35', '#f5c56b']
}

const SOCIAL_ICONS: Record<string, RidgelineSocialIcon> = {
  GitHub: 'github',
  X: 'x',
  Instagram: 'instagram',
  YouTube: 'youtube',
  LinkedIn: 'linkedin'
}

const noop = () => {
  // Nothing to unsubscribe from
}
const subscribe = () => noop

const Footer = () => {
  const t = useTranslations()
  const { resolvedTheme } = useTheme()
  // The server cannot know the theme and renders the dark palette. React keeps
  // server-rendered styles during hydration, so the light palette is only
  // applied in a second render, once this flips to true on the client.
  const isClient = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
  const isLight = isClient && resolvedTheme === 'light'

  const columns = [
    {
      title: t('layout.links'),
      links: FOOTER_LINKS.flatMap((list) =>
        list.links.map((link) => ({ label: t(`layout.${link.key}`), href: link.href }))
      )
    }
  ]

  const socials = SOCIAL_LINKS.flatMap((link) => {
    const icon = SOCIAL_ICONS[link.title]

    return icon ? [{ icon, href: link.href, label: link.title }] : []
  })

  return (
    <RidgelineDitherFooter
      name={SITE_NAME}
      brandHref='/'
      logo={<ThinkingOrb state='solving' size={32} aria-label='Planet' />}
      tagline={t('metadata.site-description')}
      columns={columns}
      socials={socials}
      copyright={`© ${new Date().getFullYear()} Simbashrd · From another planet`}
      credit={{ label: SITE_NAME, href: SITE_GITHUB_REPO_URL }}
      preset={isLight ? 'glacier' : 'night'}
      palette={isLight ? LIGHT_PALETTE : DARK_PALETTE}
      seed={23}
      maxWidth='64rem'
      height='620px'
      className='footer-links-two-columns'
      fontFamily='inherit'
      monoFamily='var(--font-geist-mono), ui-monospace, Menlo, monospace'
    />
  )
}

export default Footer
