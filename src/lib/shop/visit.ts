import { dayState, startsOn, WEEKDAYS, type Day, type DaySheet, type DayState, type Minute, type Rate } from '@/lib/booking'
import type { Barber, BarberInput, Service, Shop, VisitCalendar } from './types'
import { canDo } from './work'

/** 달력 한 칸. away 는 바버숍은 열지만 고른 바버와 일로는 받을 시각이 없는 날이다. */
export type VisitDay = { day: Day; state: DayState | 'away' }
export type VisitPick = { barber: Barber | null; service: Service | null }

export const DAY_NOTE: Record<VisitDay['state'], string> = { open: '가능', full: '마감', closed: '휴무', away: '자리 없음' }

export const barbersFor = (barbers: Barber[], { barber, service }: VisitPick): Barber[] =>
  (barber ? [barber] : barbers).filter((item) => !service || canDo(item, service))

const shortest = ({ services }: Shop) => Math.min(...services.map(({ minutes }) => minutes))
export const sheetOf = (calendar: VisitCalendar, barber: Barber, day: Day): DaySheet | undefined =>
  calendar.barbers[barber.id]?.find((sheet) => sheet.day === day)
const daysOf = (barbers: Barber[], calendar: VisitCalendar): Day[] => (calendar.barbers[barbers[0]?.id] ?? []).map(({ day }) => day)

/** 그 바버가 그날 이 일을 시작할 수 있는 시각. 필요한 빗살이 모두 이어져 있는 시각만 준다. */
export function startsFor(shop: Shop, calendar: VisitCalendar, barber: Barber, minutes: number, day: Day): Minute[] {
  const sheet = sheetOf(calendar, barber, day)
  return sheet ? startsOn(sheet, minutes, shop.booking, calendar.now) : []
}

/**
 * 첫 화면과 예약 화면이 함께 쓰는 하루하루의 상태.
 * 마감과 휴무는 바버숍 전체로만 정하므로 무엇을 골랐든, 어느 화면에서 보든 같은 날은 같은 말이 나온다.
 * 고른 바버나 일 때문에 받을 수 없는 날은 마감이 아니라 '자리 없음'이다.
 */
export function visitDays(shop: Shop, barbers: Barber[], calendar: VisitCalendar, pick: VisitPick = { barber: null, service: null }): VisitDay[] {
  const able = barbersFor(barbers, pick)
  const minutes = pick.service?.minutes ?? shortest(shop)
  return daysOf(barbers, calendar).map((day) => {
    const sheets = barbers.flatMap((barber) => sheetOf(calendar, barber, day) ?? [])
    const state = dayState(sheets, shortest(shop), shop.booking, calendar.now)
    if (state !== 'open') return { day, state }
    return { day, state: able.some((barber) => startsFor(shop, calendar, barber, minutes, day).length) ? 'open' : 'away' }
  })
}

export type Slot = { barber: Barber; day: Day; start: Minute }
/** 가장 빨리 앉을 수 있는 자리. 같은 날이면 이른 시각이 먼저고, 받을 자리가 없으면 null */
export function firstSlot(shop: Shop, barbers: Barber[], calendar: VisitCalendar, pick: VisitPick): Slot | null {
  const minutes = pick.service?.minutes ?? shortest(shop)
  for (const day of daysOf(barbers, calendar)) {
    const slots = barbersFor(barbers, pick).flatMap((barber) => startsFor(shop, calendar, barber, minutes, day).slice(0, 1).map((start) => ({ barber, day, start })))
    if (slots.length) return slots.reduce((first, slot) => (slot.start < first.start ? slot : first))
  }
  return null
}

/** 화 · 수 · 금 처럼 일하는 요일. 바버숍이 쉬는 요일은 뺀다. */
export const workDays = (shop: Shop, week: BarberInput['week']): string =>
  [1, 2, 3, 4, 5, 6, 0].filter((day) => week[day].open && shop.hours.week[day].open).map((day) => WEEKDAYS[day]).join(' · ')

/** 요일마다 일하는 시간을 표에 넣는 줄로 바꾼다. 값은 하는 일마다 정하므로 0 으로 둔다. */
export const weekRates = (week: BarberInput['week']): Rate[] => week.map((hour, day) => ({ ...hour, day: String(day), price: 0 }))

/** 바버숍이 한 주 가운데 가장 일찍 여는 시각과 가장 늦게 닫는 시각 */
export function openRange({ hours }: Shop): { from: Minute; to: Minute } {
  const open = hours.week.filter((hour) => hour.open)
  if (!open.length) return { from: 660, to: 1200 }
  return { from: Math.min(...open.map(({ opensAt }) => opensAt)), to: Math.max(...open.map(({ closesAt }) => closesAt)) }
}
