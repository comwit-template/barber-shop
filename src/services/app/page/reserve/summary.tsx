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
    ['서비스', `${work.service.name}, ${spanLabel(work.minutes)}`],
    ...(work.service.cut ? [['옆머리', work.side ? `${work.side.mm}mm` : '방문 후 결정']] : []),
    ...(work.style ? [['스타일', work.style.name]] : []),
    [second ? '회당 요금' : '요금', won(work.price)],
  ]
  return (
    <aside aria-label="예약 신청 내역" className="self-start lg:sticky lg:top-24">
      <p className="text-body text-soft-foreground">이번 방문 · {dayLabel(day)}</p>
      <p className="mt-1 text-[2.25rem] leading-none font-medium tracking-[-0.05em] whitespace-nowrap tabular-nums md:text-[3rem]">{clock(start)} – {clock(start + work.minutes)}</p>
      <dl className="mt-6 border-t-2 border-foreground text-body">
        {rows.map(([name, value]) => (
          <div key={name} className="flex justify-between gap-4 border-b border-foreground/20 py-3"><dt className="shrink-0 text-soft-foreground">{name}</dt><dd className="text-right font-medium tabular-nums">{value}</dd></div>
        ))}
      </dl>
      <AgainPick draft={draft} className="mt-7" />
      {second ? <p className="mt-2 text-label text-soft-foreground tabular-nums">두 번 모두 {work.service.name} · 회당 {won(work.price)}입니다.{sampleSite ? '' : ' 방문할 때마다 결제합니다.'}</p> : null}
      {sampleSite ? <p className="mt-4 text-label font-medium">예약 체험 중에는 매장에 신청을 보내지 않습니다. 실제 예약이나 결제는 없습니다.</p> : <p className="mt-4 text-label">매장에서 신청을 확인한 뒤 예약을 확정합니다.</p>}
      <Button type="submit" disabled={busy} className={cn(toothButton, 'mt-7 w-full')}>{busy ? '처리 중…' : second ? '예약 2건 신청하기' : '예약 신청하기'}</Button>
      <p className="mt-3 text-label text-pretty text-soft-foreground">{shop.cancelNote}</p>
    </aside>
  )
}
