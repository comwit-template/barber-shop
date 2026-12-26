'use client'

import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { focusRing } from '@/lib/interaction'
import { canDo, combOn, firstSlot, sheetOf, workDays, type ShopView, type VisitCalendar } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container, MiniComb, Photo, sectionTitle } from '@/services/app/_components'

/** 바버마다 가장 빨리 앉을 수 있는 날의 작은 빗. 누르면 그 바버의 빗이 열린다. */
export function BarberRow({ view, calendar }: { view: ShopView; calendar: VisitCalendar | null }) {
  const { shop, barbers } = view
  return (
    <section className="pt-24 md:pt-44">
      <div className={container}>
        <h2 className={sectionTitle}>바버별 가장 빠른 예약 시간</h2>
        <ul className="mt-8 grid gap-10 md:mt-14 md:grid-cols-3 md:gap-6">
          {barbers.map((barber) => {
            const service = shop.services.filter((item) => canDo(barber, item)).sort((a, b) => a.minutes - b.minutes)[0]
            const slot = calendar && service ? firstSlot(shop, barbers, calendar, { barber, service }) : null
            const sheet = calendar && slot ? sheetOf(calendar, barber, slot.day) : null
            return (
              <li key={barber.id}>
                <Link href={slot ? `/reserve?barber=${barber.slug}&service=${service.id}&day=${slot.day}&at=${clock(slot.start)}` : `/reserve?barber=${barber.slug}`} className={cn('group block max-md:grid max-md:grid-cols-[4.5rem_1fr] max-md:gap-x-4', focusRing)}>
                  <Photo image={barber.photo} alt={`${barber.name} ${barber.role}`} sizes="(min-width: 768px) 33vw, 72px" className="row-span-2 aspect-[3/4] h-auto w-full" />
                  <span className="flex flex-wrap items-baseline justify-between gap-x-2 md:mt-5">
                    <span className="text-[1.5rem] font-medium tracking-[-0.04em] underline-offset-[6px] group-hover:underline md:text-[2rem]">{barber.name} <span className="text-label font-normal">{barber.role}</span></span>
                    <span className="text-label text-soft-foreground">{workDays(shop, barber.week)}</span>
                  </span>
                  <span className="mt-1 block text-body text-pretty text-soft-foreground">{barber.line}</span>
                  <span className="col-span-full mt-5 block h-8">{calendar && sheet ? <MiniComb teeth={combOn(shop, sheet, shop.booking.step, calendar.now)} /> : null}</span>
                  <span className="col-span-full mt-2.5 block min-h-5 text-label font-medium tabular-nums">{slot ? `${dayLabel(slot.day)} ${clock(slot.start)} · ${service.name}` : calendar ? '예약 가능한 시간 없음' : ''}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
