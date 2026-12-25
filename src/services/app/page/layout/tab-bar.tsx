'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

const tabs = [
  { href: '/', label: '오늘의 빗' },
  { href: '/styles', label: '스타일' },
  { href: '/sides', label: '옆머리' },
  { href: '/barbers', label: '바버' },
  { href: '/price', label: '가격' },
]

/** 휴대폰의 아래 막대. 고른 자리에는 빗살 하나가 내려온다. 예약하는 화면은 아래에 그 화면의 단추를 둔다. */
export function TabBar() {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  return (
    <>
      <div aria-hidden="true" className="h-[calc(3.5rem+env(safe-area-inset-bottom))] bg-foreground md:hidden" />
      <nav aria-label="바로가기" className="fixed inset-x-0 bottom-0 z-appbar bg-foreground pb-[env(safe-area-inset-bottom)] text-background md:hidden">
        <ul className="grid h-14 grid-cols-5">
          {tabs.map(({ href, label }) => {
            const current = pathname === href
            return (
              <li key={href}>
                <Link href={href} aria-current={current ? 'page' : undefined} className={cn('relative flex h-full items-center justify-center text-label', current ? 'font-semibold' : 'text-background/65')}>
                  {current ? <span aria-hidden="true" className="absolute top-0 h-2.5 w-1.5 rounded-b-full bg-background" /> : null}
                  {label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
