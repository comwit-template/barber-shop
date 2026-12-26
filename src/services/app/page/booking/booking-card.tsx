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
  requested: { title: '예약 신청 · 확정 대기', text: '매장에서 신청을 확인한 뒤 입력하신 번호로 확정 여부를 알려 드립니다.' },
  confirmed: { title: '예약 확정', text: '예약 시간에 맞춰 방문해 주세요.' },
  cancelled: { title: '예약 취소 내역', text: '이 예약은 취소했습니다.' },
  done: { title: '방문 완료', text: '시술 관련 문의는 매장으로 전화해 주세요.' },
}

export function BookingCard({ booking: item, view }: { booking: Booking; view: ShopView }) {
  const booking = useBooking((state) => ({ second: state.second, busy: state.busy, actions: state.actions }))
  const { shop } = view
  const head = HEADS[item.status]
  const live = item.status === 'requested' || item.status === 'confirmed'
  const rows = [
    ...(booking.second ? [] : [['예약번호', item.code]]),
    ['바버', item.barberName],
    ['서비스', `${item.service}, ${spanLabel(item.minutes)}`],
    ...(item.cut ? [['옆머리', item.mm === null ? '방문 후 결정' : `${item.mm}mm`]] : []),
    ...(item.style ? [['스타일', item.style]] : []),
    [booking.second && live ? '회당 요금' : '시술 요금', won(item.price)],
    ['예약자', `${item.name} · ${item.phone}`],
    ...item.answers.map(({ label, value }) => [label, value]),
    ...(item.memo ? [['요청 사항', item.memo]] : []),
    ['매장 주소', shop.location.address],
  ]
  return (
    <div className={cn(container, 'grid gap-14 pt-8 pb-24 md:pt-16 md:pb-40 lg:grid-cols-[minmax(0,1fr)_minmax(22rem,34rem)] lg:gap-24')}>
      <div>
        <h1 className={stepTitle}>{sampleSite ? '체험 · ' : ''}{head.title}</h1>
        <p className="mt-2 text-body text-soft-foreground">{sampleSite ? '이 브라우저에만 체험 내역을 저장했습니다. 실제 예약과 결제는 없으며 매장에서 연락하지 않습니다.' : head.text}</p>
        <p className={cn('mt-8 text-[2.75rem] leading-[1.05] font-medium tracking-[-0.055em] tabular-nums md:mt-12 md:text-[6rem]', item.status === 'cancelled' && 'text-muted-foreground line-through decoration-2')}>{dayLabel(item.day)}<br />{clock(item.start)}</p>
        {booking.second ? <p className="mt-3 text-body">이번 방문 예약번호 <strong>{item.code}</strong></p> : null}
        {live || booking.second ? <NextSeat booking={item} view={view} /> : null}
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
            <Button type="button" variant="ghost" className="h-12 px-5 text-body font-medium text-destructive" disabled={booking.busy} onClick={() => booking.actions.cancel(item).then(() => window.scrollTo({ top: 0, behavior: 'smooth' }))}>{booking.second ? '이번 방문만 취소' : '신청 취소'}</Button>
          ) : null}
          {live ? null : <Button asChild className="h-12 px-5 text-body font-medium"><Link href="/reserve">다시 예약하기</Link></Button>}
        </div>
        {live ? <p className="mt-5 text-label text-pretty text-soft-foreground">{shop.cancelNote}{item.status === 'confirmed' ? <> 매장 전화 <a href={`tel:${shop.contact.phone}`} className="tabular-nums underline underline-offset-4">{shop.contact.phone}</a></> : null}</p> : null}
      </div>
    </div>
  )
}
