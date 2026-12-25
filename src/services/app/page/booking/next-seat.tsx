'use client'

import { useState } from 'react'
import { clock, dayLabel, type Day, type Minute } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { againOf, type Booking, type ShopView } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { toothButton, useVisits } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

/** 예약을 마치면 옆머리 길이에 맞춘 다음 자리를 권한다. 이름을 다시 적지 않고 한 번에 잡는다. */
export function NextSeat({ booking: item, view }: { booking: Booking; view: ShopView }) {
  const booking = useBooking((state) => ({ second: state.second, busy: state.busy, actions: state.actions }))
  const { calendar } = useVisits()
  const [other, setOther] = useState<{ day: Day; start: Minute } | null>(null)
  const { second } = booking
  if (second)
    return (
      <section aria-label="다음에 올 자리" className="mt-12 border-t-2 border-foreground pt-5">
        <h2 className="text-body text-soft-foreground">다음 자리도 잡았어요</h2>
        <p className="mt-2 text-[1.75rem] leading-tight font-medium tracking-[-0.04em] tabular-nums md:text-[2.5rem]">{dayLabel(second.day)} {clock(second.start)}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-5 text-body">
          <span>예약번호 <span className="font-semibold tracking-wider tabular-nums">{second.code}</span></span>
          <Button type="button" variant="plain" size="none" className="h-11 underline underline-offset-4" disabled={booking.busy} onClick={() => booking.actions.cancel(second)}>이 자리만 취소</Button>
        </p>
      </section>
    )
  const barber = view.barbers.find(({ id }) => id === item.barberId)
  if (!calendar || !barber) return null
  const again = againOf(view.shop, calendar, barber, item)
  const picked = again.state === 'open' ? { day: again.day, start: again.start } : other
  return (
    <section aria-label="다음에 올 자리" className="mt-12 border-t-2 border-foreground pt-5">
      <h2 className="text-body text-soft-foreground">{again.weeks}주 뒤 같은 시각</h2>
      <p className={cn('mt-2 text-[1.75rem] leading-tight font-medium tracking-[-0.04em] tabular-nums md:text-[2.5rem]', again.state !== 'open' && 'text-muted-foreground')}>{dayLabel(again.day)} {clock(again.start)}</p>
      {again.opensOn ? <p className="mt-2 text-body text-soft-foreground">{dayLabel(again.opensOn)}부터 예약할 수 있어요.</p> : null}
      {again.others.length ? (
        <>
          <p className="mt-2 text-body text-soft-foreground">그 시각에는 앉으실 수 없어요. 가까운 자리는 이래요.</p>
          <div role="radiogroup" aria-label="가까운 자리" className="mt-3 flex flex-wrap gap-2">
            {again.others.map((slot) => {
              const on = other?.day === slot.day
              return <Button key={slot.day} type="button" variant="plain" size="none" role="radio" aria-checked={on} onClick={() => setOther(slot)} className={cn('h-11 rounded-[3px] border px-4 text-label font-medium tabular-nums', on ? 'border-foreground bg-foreground text-background' : 'border-foreground/45 hover:border-foreground')}>{dayLabel(slot.day)} {clock(slot.start)}</Button>
            })}
          </div>
        </>
      ) : null}
      {picked ? (
        <>
          <Button type="button" disabled={booking.busy} className={cn(toothButton, 'mt-6 max-md:w-full md:min-w-72')} onClick={() => booking.actions.again(item, picked)}>이 자리도 신청하기</Button>
          <p className="mt-3 text-label text-soft-foreground">{item.name} 님 이름과 번호, 같은 일로 신청해요.</p>
        </>
      ) : null}
    </section>
  )
}
