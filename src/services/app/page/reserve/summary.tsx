'use client'

import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { spanLabel, won } from '@/lib/shop'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { AgainPick, toothButton, type Draft } from '@/services/app/_components'

/** 고른 자리와 낼 금액, 다음에 올 자리, 신청 단추. 휴대폰에서는 적는 칸 아래에 이어진다. */
export function Summary({ draft, busy }: { draft: Draft; busy: boolean }) {
  const { shop, work, barber, day, start, second } = draft
  if (!barber || !day || start === null) return null
  const rows = [
    ['바버', barber.name],
    ['할 일', `${work.service.name}, ${spanLabel(work.minutes)}`],
    ...(work.service.cut ? [['옆머리', work.side ? `${work.side.mm}mm` : '가서 정하기']] : []),
    ...(work.style ? [['스타일', work.style.name]] : []),
    ['내실 금액', won(work.price)],
  ]
  return (
    <aside aria-label="고른 예약" className="self-start lg:sticky lg:top-24">
      <p className="text-body text-soft-foreground">{dayLabel(day)}</p>
      <p className="mt-1 text-[2.25rem] leading-none font-medium tracking-[-0.05em] whitespace-nowrap tabular-nums md:text-[3rem]">{clock(start)} – {clock(start + work.minutes)}</p>
      <dl className="mt-6 border-t-2 border-foreground text-body">
        {rows.map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 border-b border-foreground/20 py-3"><dt className="shrink-0 text-soft-foreground">{name}</dt><dd className="text-right font-medium tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <AgainPick draft={draft} className="mt-7" />
      {second ? <p className="mt-2 text-label text-soft-foreground tabular-nums">다음 자리도 {work.service.name} {won(work.price)}이고, 다녀가실 때마다 내요.</p> : null}
      <Button type="submit" disabled={busy} className={cn(toothButton, 'mt-7 w-full')}>{busy ? '보내는 중…' : second ? '두 자리 신청하기' : '예약 신청하기'}</Button>
      <p className="mt-3 text-label text-pretty text-soft-foreground">{sampleSite ? '견본이라 실제로 접수되지는 않아요. ' : ''}{shop.cancelNote}</p>
    </aside>
  )
}
