import { type IconType, SiGithub, SiX } from '@icons-pack/react-simple-icons'
import { FlameIcon, PencilIcon, UserCircleIcon } from 'lucide-react'

import { SITE_GITHUB_URL, SITE_X_URL } from '@/lib/constants'

type SocialLinks = Array<{
  href: string
  title: string
  icon: IconType
}>

export const HEADER_LINKS = [
  {
    icon: <PencilIcon className='size-3.5' />,
    href: '/blog',
    key: 'blog'
  },
  {
    icon: <FlameIcon className='size-3.5' />,
    href: '/projects',
    key: 'projects'
  },
  {
    icon: <UserCircleIcon className='size-3.5' />,
    href: '/about',
    key: 'about'
  }
  // {
  //   icon: <MonitorIcon className='size-3.5' />,
  //   href: '/uses',
  //   key: 'uses'
  // }
] as const

export const FOOTER_LINKS = [
  {
    id: 1,
    links: [
      { href: '/', key: 'home' },
      { href: '/about', key: 'about' }
    ]
  },
  {
    id: 2,
    links: [
      // { href: '/uses', key: 'uses' },
      { href: '/projects', key: 'projects' },
      { href: '/blog', key: 'blog' }
      // { href: 'https://links.honghong.me', key: 'links' }
    ]
  }
] as const

export const SOCIAL_LINKS: SocialLinks = [
  {
    href: SITE_GITHUB_URL,
    title: 'GitHub',
    icon: SiGithub
  },
  // {
  //   href: SITE_FACEBOOK_URL,
  //   title: 'Facebook',
  //   icon: SiFacebook
  // },
  {
    href: SITE_X_URL,
    title: 'X',
    icon: SiX
  }
  // {
  //   href: SITE_YOUTUBE_URL,
  //   title: 'YouTube',
  //   icon: SiYoutube
  // }
]
