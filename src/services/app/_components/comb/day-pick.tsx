'use client'

import { useState } from 'react'
import { CalendarDaysIcon } from '@comwit/ui/icons'
import { dayLabel, WEEKDAYS, weekday, type Day } from '@/lib/booking'
import { Button } from '@/lib/components/ui/button'
import { Dialog, DialogContent, DialogTitle } from '@/lib/components/ui/dialog'
import { DAY_NOTE } from '@/lib/shop'
import { cn } from '@/lib/utils'
import type { Draft } from '../use-draft'
import { VisitCalendar } from '../visit-calendar'

/** 큰 날짜와 앞으로 두 주. 그 뒤의 날은 달력에서 고른다. */
export function DayPick({ draft, onPick }: { draft: Draft; onPick(day: Day): void }) {
  const { day, days, now } = draft
  const [open, setOpen] = useState(false)
  const [month, date] = day ? day.slice(5).split('-').map(Number) : []
  const strip = days?.slice(0, 14)
  return (
    <div className="min-w-0">
      <h2 className="flex items-baseline gap-2.5 text-[2.25rem] leading-none font-medium tracking-[-0.055em] tabular-nums md:-ml-[0.05em] md:gap-4 md:text-[clamp(3rem,min(5.6vw,10svh),5.5rem)]">
        {day ? <>{month}월 {date}일<span className="text-[1.25rem] tracking-[-0.03em] md:text-[2rem]">{day === now?.day ? '오늘' : `${WEEKDAYS[weekday(day)]}요일`}</span></> : '오늘의 빗'}
      </h2>
      <div className="mt-2 flex h-12 items-center gap-1 md:mt-3">
        <ul className="no-scrollbar -ml-2 flex min-w-0 overflow-x-auto max-md:flex-1">
          {strip?.map((item) => {
            const on = item.day === day
            const shut = item.state === 'closed' || item.state === 'full'
            return (
              <li key={item.day} className="shrink-0">
                <Button
                  type="button"
                  variant="plain"
                  size="none"
                  disabled={item.state === 'closed'}
                  aria-pressed={on}
                  aria-label={`${dayLabel(item.day)}, ${DAY_NOTE[item.state]}`}
                  onClick={() => onPick(item.day)}
                  className={cn('flex h-12 w-10 flex-col items-center justify-center gap-0.5 rounded-[3px] tabular-nums disabled:opacity-100 md:w-11', on ? 'bg-foreground text-background' : 'hover:bg-foreground/8', !on && (shut || item.state === 'away') && 'text-foreground/45')}
                >
                  <span className="text-micro font-normal">{WEEKDAYS[weekday(item.day)]}</span>
                  <span className={cn('text-body leading-none font-medium', shut && 'line-through decoration-1')}>{Number(item.day.slice(8))}</span>
                </Button>
              </li>
            )
          })}
        </ul>
        {days ? (
          <Button type="button" variant="plain" size="none" aria-label="달력에서 날짜 고르기" onClick={() => setOpen(true)} className="size-11 rounded-[3px] hover:bg-foreground/8"><CalendarDaysIcon className="size-5" /></Button>
        ) : null}
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent glassVariant="frosted" className="max-w-md bg-card">
          <DialogTitle className="text-title-lg">날짜 고르기</DialogTitle>
          {days ? <VisitCalendar days={days} value={day} onChange={(next) => { onPick(next); setOpen(false) }} /> : null}
        </DialogContent>
      </Dialog>
    </div>
  )
}
