'use client'

import Link from 'next/link'
import { dayLabel } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { focusRing } from '@/lib/interaction'
import { canDo, combOn, workDays, type Barber, type Shop, type VisitCalendar } from '@/lib/shop'
import { cn } from '@/lib/utils'
import { container, MiniComb, pageTitle, Photo, toothButton, useVisits } from '@/services/app/_components'
import { useShop } from '@/services/app/state/shop'

export default function Barbers() {
  const view = useShop((state) => ({ view: state.view.suspend() })).view.data
  const { calendar } = useVisits()
  if (!view) return null
  return (
    <div className="pt-8 pb-24 md:pt-16 md:pb-44">
      <h1 className={cn(container, pageTitle)}>바버</h1>
      <div className="mt-8 space-y-16 md:mt-16 md:space-y-32">
        {view.barbers.map((barber, index) => <BarberPart key={barber.id} shop={view.shop} barber={barber} calendar={calendar} eager={index === 0} />)}
      </div>
    </div>
  )
}

/** 소개 옆에 앞으로 일하는 다섯 날의 빗을 세운다. 날을 누르면 그날의 빗이 열린다. */
function BarberPart({ shop, barber, calendar, eager }: { shop: Shop; barber: Barber; calendar: VisitCalendar | null; eager: boolean }) {
  const sheets = calendar?.barbers[barber.id]?.filter(({ windows }) => windows.length).slice(0, 5)
  return (
    <section id={barber.slug} className={cn(container, 'grid scroll-mt-20 gap-4 max-md:grid-cols-[5.5rem_1fr] md:grid-cols-[5fr_6fr] md:gap-14 lg:gap-20')}>
      <Photo image={barber.photo} alt={`${barber.name} ${barber.role}`} eager={eager} sizes="(min-width: 768px) 45vw, 88px" className="aspect-[3/4] h-auto w-full self-start" />
      <div className="max-md:contents md:flex md:min-w-0 md:flex-col md:justify-between">
        <div>
          <h2 className="flex flex-wrap items-baseline gap-x-3 text-[1.625rem] leading-tight font-medium tracking-[-0.05em] md:text-[4rem]">{barber.name}<span className="text-body font-normal tracking-normal text-soft-foreground">{barber.role}</span></h2>
          <p className="mt-2 max-w-lg text-body-sm md:mt-4 text-pretty md:text-title-lg md:font-normal">{barber.intro}</p>
          <p className="mt-2 text-label text-soft-foreground md:mt-4 md:text-body">{shop.services.filter((service) => canDo(barber, service)).map(({ name }) => name).join(' · ')}<br />{workDays(shop, barber.week)}</p>
        </div>
        <div className="col-span-full md:mt-9">
          <ul className="space-y-1 border-t-2 border-foreground pt-3">
            {calendar && sheets ? sheets.map((sheet) => (
              <li key={sheet.day}>
                <Link href={`/reserve?barber=${barber.slug}&day=${sheet.day}`} className={cn('group grid grid-cols-[7.5rem_1fr] items-start gap-4 py-2 md:grid-cols-[9rem_1fr]', focusRing)}>
                  <span className="text-body tabular-nums underline-offset-4 group-hover:underline">{dayLabel(sheet.day)}</span>
                  <MiniComb teeth={combOn(shop, sheet, shop.booking.step, calendar.now)} />
                </Link>
              </li>
            )) : <li aria-hidden="true" className="h-65" />}
          </ul>
          <Button asChild className={cn(toothButton, 'mt-6 max-md:w-full')}><Link href={`/reserve?barber=${barber.slug}`}>{barber.name} 예약하기</Link></Button>
        </div>
      </div>
    </section>
  )
}
