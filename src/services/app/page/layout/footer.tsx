'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Shop } from '@/lib/shop'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container } from '@/services/app/_components'
import { menu } from './menu'

export function Footer({ shop }: { shop: Shop }) {
  const pathname = usePathname()
  if (pathname === '/reserve') return null
  const { contact, location } = shop
  const facts = [
    contact.owner && `대표 ${contact.owner}`,
    contact.businessNumber && `사업자등록번호 ${contact.businessNumber}`,
    contact.license && `이용사 면허 ${contact.license}`,
    contact.permit && `영업신고 ${contact.permit}`,
  ].filter(Boolean)
  return (
    <footer className="mt-auto bg-foreground text-background/75">
      <div className={cn(container, 'pt-14 pb-10 md:pt-24')}>
        <p aria-hidden="true" className="comb-foot font-serif text-[clamp(2.35rem,10.5vw,11rem)] leading-none tracking-[0.06em] whitespace-nowrap">{shop.name}</p>
        <div className="mt-10 grid gap-9 md:mt-16 md:grid-cols-[1fr_auto] md:items-end">
          <address className="space-y-1.5 text-label not-italic">
            <p className="text-body font-medium text-background">{shop.koreanName}</p>
            <p>{location.address}</p>
            <p><a href={`tel:${contact.phone}`} className="tabular-nums underline-offset-4 hover:underline">{contact.phone}</a></p>
            {contact.email ? <p>{contact.email}</p> : null}
            {contact.instagram ? <p><Link href={contact.instagram} prefetch={false} target="_blank" rel="noreferrer" className="underline-offset-4 hover:underline">인스타그램</Link></p> : null}
            {facts.length ? <p className="max-w-xl text-pretty">{facts.join(' · ')}</p> : null}
          </address>
          <nav aria-label="아래 메뉴">
            <ul className="flex flex-wrap gap-x-6 text-label md:justify-end">
              {[...menu, { href: '/booking', label: '예약 확인' }].map(({ href, label }) => (
                <li key={href}><Link href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link></li>
              ))}
            </ul>
          </nav>
        </div>
        {sampleSite ? <p className="mt-8 text-caption text-background/60">견본 사이트예요. 바버숍과 바버, 가격, 예약 현황은 가상이고 사진은 AI로 만들었어요.</p> : null}
      </div>
    </footer>
  )
}
