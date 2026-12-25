'use client'

import Link from 'next/link'
import { clock, dayLabel } from '@/lib/booking'
import { focusRing } from '@/lib/interaction'
import { combOn, firstSlot, sheetOf, workDays, type ShopView, type VisitCalendar } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container, MiniComb, Photo, sectionTitle } from '@/services/app/_components'

/** 바버마다 가장 빨리 앉을 수 있는 날의 작은 빗. 누르면 그 바버의 빗이 열린다. */
export function BarberRow({ view, calendar }: { view: ShopView; calendar: VisitCalendar | null }) {
  const { shop, barbers } = view
  return (
    <section className="pt-24 md:pt-44">
      <div className={container}>
        <h2 className={sectionTitle}>바버마다 빗이 달라요</h2>
        <ul className="mt-8 grid gap-10 md:mt-14 md:grid-cols-3 md:gap-6">
          {barbers.map((barber) => {
            const slot = calendar ? firstSlot(shop, barbers, calendar, { barber, service: null }) : null
            const sheet = calendar && slot ? sheetOf(calendar, barber, slot.day) : null
            return (
              <li key={barber.id}>
                <Link href={`/reserve?barber=${barber.slug}`} className={cn('group block', focusRing)}>
                  <Photo image={barber.photo} alt={`${barber.name} ${barber.role}`} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/4] w-full" />
                  <span className="mt-5 flex items-baseline justify-between gap-3">
                    <span className="text-[1.5rem] font-medium tracking-[-0.04em] underline-offset-[6px] group-hover:underline md:text-[2rem]">{barber.name}</span>
                    <span className="text-label text-soft-foreground">{workDays(shop, barber.week)}</span>
                  </span>
                  <span className="mt-1 block text-body text-pretty text-soft-foreground">{barber.line}</span>
                  <span className="mt-5 block h-8">{calendar && sheet ? <MiniComb teeth={combOn(shop, sheet, shop.booking.step, calendar.now)} /> : null}</span>
                  <span className="mt-2.5 block min-h-5 text-label font-medium tabular-nums">{slot ? `${dayLabel(slot.day)} ${clock(slot.start)}부터 비어 있어요` : ''}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
