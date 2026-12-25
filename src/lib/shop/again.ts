import { addDays, bookableUntil, daysBetween, type Day, type Minute } from '@/lib/booking'
import type { Barber, Shop, VisitCalendar } from './types'
import { sheetOf, startsFor } from './visit'

/**
 * 다시 올 자리. 같은 바버, 몇 주 뒤 같은 요일, 같은 시각을 먼저 권한다.
 *
 *   open   그 자리가 비어 있다
 *   taken  그날 일하지만 그 시각이 찼다
 *   off    그날은 바버가 쉰다
 *   later  아직 예약을 받지 않는 날이다. opensOn 부터 받는다
 *
 * others 는 권한 자리가 비어 있지 않을 때 대신 앉을 수 있는 가까운 자리다. 한 날에 하나씩 셋까지 준다.
 */
export type Again = {
  day: Day
  start: Minute
  weeks: number
  state: 'open' | 'taken' | 'off' | 'later'
  opensOn: Day | null
  others: { day: Day; start: Minute }[]
}

export function againOf(
  shop: Shop,
  calendar: VisitCalendar,
  barber: Barber,
  visit: { day: Day; start: Minute; minutes: number; weeks: number },
): Again {
  const { start, minutes, weeks } = visit
  const day = addDays(visit.day, weeks * 7)
  const today = calendar.now.day
  if (day >= bookableUntil(today, shop.booking.months)) return { day, start, weeks, state: 'later', opensOn: opensOn(day, today, shop.booking.months), others: [] }
  const near = (other: Day): Minute | undefined =>
    startsFor(shop, calendar, barber, minutes, other).sort((a, b) => Math.abs(a - start) - Math.abs(b - start) || a - b)[0]
  if (near(day) === start) return { day, start, weeks, state: 'open', opensOn: null, others: [] }
  const others = Array.from({ length: 15 }, (_, index) => addDays(day, index - 7))
    // 이번에 오는 날보다 앞서거나 같은 날을 권하지 않는다.
    .filter((other) => other > visit.day)
    .sort((a, b) => Math.abs(daysBetween(day, a)) - Math.abs(daysBetween(day, b)) || (a < b ? 1 : -1))
    .flatMap((other) => {
      const found = near(other)
      return found === undefined ? [] : [{ day: other, start: found }]
    })
    .slice(0, 3)
  return { day, start, weeks, state: sheetOf(calendar, barber, day)?.windows.length ? 'taken' : 'off', opensOn: null, others }
}

/** 그날의 예약을 처음 받는 날 */
function opensOn(day: Day, today: Day, months: number): Day {
  let open = today
  while (bookableUntil(open, months) <= day) open = addDays(open, 1)
  return open
}
