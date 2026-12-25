'use client'

import { useSearchParams } from 'next/navigation'
import { clock, dayOf, isDay, minuteOf, momentOf, timeOf, type Day, type Minute } from '@/lib/booking'
import { againOf, barbersFor, canDo, combOn, firstSlot, fullComb, sheetOf, startsFor, visitDays, workOf, type ShopView, type VisitCalendar } from '@/lib/shop'

export const STEPS = ['time', 'side', 'person'] as const
export type Step = (typeof STEPS)[number]

/** 같은 시각을 따라간다는 뜻. 처음 시각을 바꾸면 다음 자리도 함께 바뀐다. */
const SAME = 'same'

type Change = {
  service?: string
  barber?: string
  day?: Day
  at?: Minute
  mm?: number | null
  style?: string | null
  next?: 'same' | { day: Day; start: Minute } | null
  step?: Step
}
const DAY_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/

/**
 * 고르는 중인 예약을 주소에 둔다. 첫 화면의 빗과 예약 화면의 빗이 같은 주소를 읽어서,
 * 첫 화면에서 고른 것이 그대로 이어지고 새로 고치거나 뒤로 가도 남는다.
 * 이름과 전화번호 같은 개인정보는 주소에 넣지 않는다.
 */
export function useDraft({ shop, barbers }: ShopView, calendar: VisitCalendar | null) {
  const params = useSearchParams()

  // 주소는 누구나 고칠 수 있으므로 지금도 되는 것만 남긴다.
  const styleId = shop.styles.some(({ id }) => id === params.get('style')) ? params.get('style') : null
  const asked = barbers.find(({ slug }) => slug === params.get('barber')) ?? null
  const wanted = shop.services.find(({ id }) => id === params.get('service')) ?? shop.services.find(({ cut }) => cut || !styleId) ?? shop.services[0]
  const askedMm = params.get('mm')
  const mm = askedMm && shop.sides.some((side) => String(side.mm) === askedMm) ? Number(askedMm) : null
  /** 옆머리를 정하지 않고 가서 정하기로 했는지 */
  const later = askedMm === 'later'
  const work = workOf(shop, { serviceId: wanted.id, mm, styleId: later ? null : styleId })!
  const { service } = work

  const askedBarber = asked && canDo(asked, service) ? asked : null
  const days = calendar ? visitDays(shop, barbers, calendar, { barber: askedBarber, service }) : null
  const wantedDay = params.get('day')
  const askedDay = wantedDay && isDay(wantedDay) && days?.some(({ day, state }) => day === wantedDay && state !== 'closed') ? wantedDay : null
  const first = calendar ? firstSlot(shop, barbers, calendar, { barber: askedBarber, service }) : null
  const onDay = calendar && askedDay ? barbersFor(barbers, { barber: null, service }).find((item) => startsFor(shop, calendar, item, work.minutes, askedDay).length) : undefined
  const barber = askedBarber ?? (askedDay ? (onDay ?? barbersFor(barbers, { barber: null, service })[0]) : first?.barber) ?? null
  const day = askedDay ?? first?.day ?? null

  const starts = calendar && barber && day ? startsFor(shop, calendar, barber, work.minutes, day) : []
  const at = params.get('at')
  const near = at && /^\d{2}:\d{2}$/.test(at) ? minuteOf(at) : null
  /** 고른 시각. 바버나 일을 바꿔 그 시각이 없어지면 가장 가까운 시각으로 옮기고, 고르지 않았으면 가장 이른 시각이다. */
  const start = starts.length ? starts.reduce((best, item) => (near !== null && Math.abs(item - near) < Math.abs(best - near) ? item : best)) : null
  const sheet = calendar && barber && day ? sheetOf(calendar, barber, day) : undefined
  const teeth = calendar && sheet ? combOn(shop, sheet, work.minutes, calendar.now) : fullComb(shop)

  const again = calendar && barber && day && start !== null ? againOf(shop, calendar, barber, { day, start, minutes: work.minutes, weeks: work.weeks }) : null
  const next = params.get('next')
  const second = secondOf()
  function secondOf(): { day: Day; start: Minute } | null {
    if (!next || !again || !calendar || !barber || !day) return null
    if (next === SAME) return again.state === 'open' ? { day: again.day, start: again.start } : null
    if (!DAY_TIME.test(next) || dayOf(next) <= day) return null
    const slot = { day: dayOf(next), start: timeOf(next) }
    return startsFor(shop, calendar, barber, work.minutes, slot.day).includes(slot.start) ? slot : null
  }

  const steps = STEPS.filter((item) => item !== 'side' || service.cut)
  const asking = steps.indexOf(params.get('step') as Step)
  const step: Step = start === null || asking < 0 ? 'time' : steps[asking]

  /** 바꾼 것만 덮은 주소. 첫 자리를 옮기면 따로 고른 다음 자리는 지우고, 같은 시각을 따라가던 것은 남긴다. */
  function query({ at: time, mm: side, next: follow, ...change }: Change): string {
    const query = new URLSearchParams(params)
    const set = (key: string, value: string | null | undefined) => (value === undefined ? undefined : value === null ? query.delete(key) : query.set(key, value))
    if ((change.barber || change.day || change.service || time !== undefined) && next !== SAME) query.delete('next')
    for (const [key, value] of Object.entries(change)) set(key, value)
    set('at', time === undefined ? undefined : clock(time))
    set('mm', side === undefined ? undefined : side === null ? 'later' : String(side))
    set('next', follow === undefined || follow === null || follow === SAME ? follow : momentOf(follow.day, follow.start))
    return query.toString()
  }
  /** 지금 고른 것을 모두 적은 주소. 저절로 고른 시각도 넣어서 다음 화면에서 달라지지 않게 한다. */
  const link = (to: Step): string =>
    `/reserve?${query({ step: to, service: service.id, ...(barber ? { barber: barber.slug } : {}), ...(day ? { day } : {}), ...(start === null ? {} : { at: start }), ...(second ? { next: next === SAME ? SAME : second } : {}) })}`
  function go(change: Change, how: 'push' | 'replace' = 'replace') {
    window.history[how === 'push' ? 'pushState' : 'replaceState'](null, '', `?${query(change)}`)
    if (how === 'push') window.scrollTo({ top: 0 })
  }
  return { shop, barbers, now: calendar?.now ?? null, ready: calendar !== null, work, later, days, barber, day, starts, start, teeth, again, second, steps, step, link, go }
}
export type Draft = ReturnType<typeof useDraft>
