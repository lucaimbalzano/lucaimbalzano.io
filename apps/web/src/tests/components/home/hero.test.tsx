import { NextIntlClientProvider } from '@simbashrd/i18n/client'
import messages from '@simbashrd/i18n/messages/en.json'
import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import Hero from '@/components/home/hero'

// next/font is compiled by Next.js and the ball draws on a WebGL canvas; neither runs in jsdom
vi.mock('next/font/local', () => ({ default: () => ({ className: 'font-mock' }) }))
vi.mock('@/components/crystalized-ball/crystalized-ball', () => ({ default: () => null }))

vi.stubGlobal('matchMedia', () => ({
  matches: true,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn()
}))

describe('<Hero />', () => {
  it('should render the headline', () => {
    render(
      <NextIntlClientProvider locale='en' messages={messages}>
        <Hero />
      </NextIntlClientProvider>
    )

    const heading = screen.getByRole('heading', { level: 1 })

    expect(heading).toHaveTextContent('Dreams from the')
    expect(heading).toHaveTextContent('Built for')
  })
})
