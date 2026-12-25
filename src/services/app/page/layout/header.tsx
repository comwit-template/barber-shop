'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Shop } from '@/lib/shop'
import { focusRing } from '@/lib/interaction'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

const link = cn('flex min-h-11 items-center text-label font-medium whitespace-nowrap underline-offset-8 hover:underline', focusRing)

/** 첫 화면에서는 빗등의 이름이 로고라서 막대에는 한글 이름만 작게 둔다. */
export function Header({ shop }: { shop: Shop }) {
  const pathname = usePathname()
  const home = pathname === '/'
  const items = [...menu, { href: '/booking', label: '예약 확인' }]
  return (
    <header className={cn('z-sticky', home ? 'absolute inset-x-0 top-0' : 'sticky top-0 bg-background/94 backdrop-blur-xl')}>
      <div className={cn(container, 'flex h-13 items-center justify-between gap-6 md:h-18')}>
        <Link href="/" aria-label={`${shop.name} ${shop.koreanName} 첫 화면`} className={cn('flex min-h-11 items-center leading-none', home ? 'text-body font-semibold tracking-[-0.03em]' : 'font-serif text-[1.125rem] tracking-[0.16em] md:text-[1.375rem]', focusRing)}>
          {home ? shop.koreanName : shop.name}
        </Link>
        <nav aria-label="주요 메뉴">
          <ul className="flex items-center gap-5 md:gap-6 lg:gap-9">
            {items.map(({ href, label }) => (
              <li key={href} className={cn(href !== '/location' && href !== '/booking' && 'max-md:hidden')}>
                <Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn(link, pathname === href && 'underline decoration-1')}>{label}</Link>
              </li>
            ))}
            {home || pathname === '/reserve' ? null : (
              <li className="max-md:hidden">
                <Link href="/reserve" className={cn('tooth-button flex h-10 items-center rounded-l-[3px] rounded-r-full pr-6 pl-5 text-label font-medium text-background', focusRing)}>예약하기</Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  )
}
