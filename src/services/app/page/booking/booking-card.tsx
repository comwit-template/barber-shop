'use client'

import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { spanLabel, won, type Booking, type ShopView } from '@/lib/shop'
import { sampleSite } from '@/lib/site-mode'
import { cn } from '@/lib/utils'
import { container, stepTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'
import { NextSeat } from './next-seat'

const HEADS: Record<Booking['status'], { title: string; text: string }> = {
  requested: { title: '신청이 들어갔어요', text: '바버숍에서 확인하고 적어 주신 번호로 확정을 알려 드려요.' },
  confirmed: { title: '예약이 확정됐어요', text: '시각에 맞춰 오시면 바로 앉으실 수 있어요.' },
  cancelled: { title: '취소한 예약이에요', text: '다른 날이 필요하면 다시 골라 주세요.' },
  done: { title: '다녀가신 예약이에요', text: '마음에 걸리는 곳이 있으면 전화로 알려 주세요.' },
}

export function BookingCard({ booking: item, view }: { booking: Booking; view: ShopView }) {
  const booking = useBooking((state) => ({ busy: state.busy, actions: state.actions }))
  const { shop } = view
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ['예약번호', item.code],
    ['바버', item.barberName],
    ['할 일', `${item.service}, ${spanLabel(item.minutes)}`],
    ...(item.cut ? [['옆머리', item.mm === null ? '가서 정하기' : `${item.mm}mm`]] : []),
    ...(item.style ? [['스타일', item.style]] : []),
    ['내실 금액', won(item.price)],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['미리 한 말', item.memo]] : []),
    ['오시는 곳', shop.location.address],
  ]
  return (
    <div className={cn(container, 'grid gap-14 pt-8 pb-24 md:pt-16 md:pb-40 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,34rem)] lg:gap-24')}>
      <div>
        <h1 className={stepTitle}>{head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{head.text}{sampleSite && live ? ' 견본이라 실제로 접수되지는 않았어요.' : ''}</p>
        <p className={cn('mt-8 text-[2.75rem] leading-[1.05] font-medium tracking-[-0.055em] tabular-nums md:mt-12 md:text-[6rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-2')}>{dayLabel(item.day)}<br />{clock(item.start)}</p>
        {live ? <NextSeat booking={item} view={view} /> : null}
      </div>
      <div>
        <dl className="border-t-2 border-foreground">
          {rows.map(([name, value]) => (
            <div key={name} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-foreground/20 py-3.5">
              <dt className="text-body text-soft-foreground">{name}</dt>
              <dd className={cn('text-body whitespace-pre-line tabular-nums', name === '예약번호' && 'font-semibold tracking-wider')}>{value}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-7 flex flex-wrap gap-2">
          <Button type="button" variant="outline" className="h-12 border-foreground bg-transparent px-5 text-body font-medium" onClick={() => booking.actions.show(null)}>다른 예약 찾기</Button>
          {item.status === 'requested' ? (
            <Button type="button" variant="ghost" className="h-12 px-5 text-body font-medium text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>신청 취소</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5 text-body font-medium"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {live ? <p className="mt-5 text-label text-pretty text-soft-foreground">{shop.cancelNote}{item.status === 'confirmed' ? <> 전화는 <a href={`tel:${shop.contact.phone}`} className="tabular-nums underline underline-offset-4">{shop.contact.phone}</a>이에요.</> : null}</p> : null}
      </div>
    </div>
  )
}
