import { SOCIAL_LINKS } from '@/config/links'

import Link from '../link'

const SocialLinks = () => {
  return (
    <div className='not-prose my-8 flex flex-wrap items-center justify-center gap-6'>
      {SOCIAL_LINKS.map((link) => {
        const { href, title, icon: Icon } = link

        return (
          <Link
            key={href}
            href={href}
            aria-label={title}
            title={title}
            className='text-muted-foreground hover:text-foreground transition-colors'
          >
            <Icon className='size-7' />
          </Link>
        )
      })}
    </div>
  )
}

export default SocialLinks
