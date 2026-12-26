'use client'

import { ChevronRightIcon } from '@comwit/ui/icons'
import { clock, dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { BOOKING_STATUS, lineName } from '@/lib/shop'
import { stepTitle } from '@/services/app/_components'
import { useBooking } from '@/services/app/state/booking'

/** 견본에서만 보인다. 실제 사이트에서는 예약번호로만 찾는다. */
export function RecentList() {
  const booking = useBooking((state) => ({ recent: state.recent.load(), actions: state.actions }))
  if (!booking.recent.data.length) return null
  return (
    <section>
      <h2 className={stepTitle}>예약 체험 내역</h2>
      <p className="mt-2 text-label text-muted-foreground">이 브라우저에서만 볼 수 있으며 매장에는 접수하지 않았습니다.</p>
      <ul className="mt-6 divide-y divide-foreground/20 border-y-2 border-foreground">
        {booking.recent.data.map((item) => (
          <li key={item.id}>
            <Button type="button" variant="plain" size="none" onClick={() => booking.actions.show(item)} className="flex w-full flex-wrap items-center gap-x-5 gap-y-1 py-4 text-left md:flex-nowrap">
              <span className="text-title-lg font-medium max-md:w-full">{lineName(item)}</span>
              <span className="min-w-0 flex-1 text-label text-soft-foreground">{dayLabel(item.day)} {clock(item.start)}, {item.barberName} · {item.code}</span>
              <span className="text-label">{BOOKING_STATUS[item.status]}</span>
              <ChevronRightIcon className="size-5 text-muted-foreground" />
            </Button>
          </li>
        ))}
      </ul>
    </section>
  )
}
