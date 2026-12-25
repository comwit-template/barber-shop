import { describe, expect, it } from 'vitest'
import { addDays, bookableUntil, daysFrom, minuteOf, weekday, type DaySheet, type Span } from '@/lib/booking'
import { againOf, combOn, fullComb, inPick, lineOf, nextTooth, toothLabel, workOf, type Barber, type Tooth, type VisitCalendar } from '@/lib/shop'
import { shopFixture } from './shop-fixture'

const at = minuteOf
const spans = (list: [string, string][]) => list.map(([from, to]) => [at(from), at(to)] as Span)
const monday = '2026-12-28'
const early = { day: '2026-12-25', minute: 0 }
/** 11시부터 20시까지 살 열여덟 개인 바버숍 */
const shop = {
  ...shopFixture.shop,
  hours: { ...shopFixture.shop.hours, week: Array.from({ length: 7 }, () => ({ open: true, opensAt: at('11:00'), closesAt: at('20:00'), lunch: false })) },
  booking: { ...shopFixture.shop.booking, lead: 30 },
}
const sheet = (busy: [string, string][] = [], windows: [string, string][] = [['11:00', '20:00']], day = monday): DaySheet => ({ day, windows: spans(windows), busy: spans(busy) })
const tooth = (teeth: Tooth[], time: string) => teeth.find(({ start }) => start === at(time))!

describe('하루는 빗 하나다', () => {
  it('11시부터 20시까지 30분마다 살이 열여덟 개고, 한 주 내내 길이가 같다', () => {
    expect(fullComb(shop)).toHaveLength(18)
    expect(combOn(shop, sheet([], [['13:00', '17:00']]), 60, early)).toHaveLength(18)
    expect(fullComb({ ...shop, booking: { ...shop.booking, step: 60 } })).toHaveLength(9)
  })
  it('예약이 있는 살과 일하지 않는 살은 빠지고, 지난 살은 남아 있지만 누를 수 없다', () => {
    const teeth = combOn(shop, sheet([['14:00', '15:00']], [['12:00', '20:00']]), 30, { day: monday, minute: at('12:40') })
    expect(['11:30', '12:00', '13:00', '13:30', '14:00', '14:30', '15:00'].map((time) => tooth(teeth, time).state)).toEqual(['off', 'past', 'past', 'free', 'taken', 'taken', 'free'])
    expect(teeth.filter(({ canStart }) => canStart).every(({ state }) => state === 'free')).toBe(true)
  })
  it('필요한 만큼 이어진 살이 없으면 살이 남아 있어도 시작할 수 없다', () => {
    const busy: [string, string][] = [['12:00', '13:00'], ['13:30', '15:00']]
    const start = (minutes: number, time: string) => tooth(combOn(shop, sheet(busy), minutes, early), time).canStart
    expect([start(30, '13:00'), start(60, '13:00'), start(60, '11:00'), start(90, '11:00'), start(90, '15:00')]).toEqual([true, false, true, false, true])
    expect(tooth(combOn(shop, sheet(busy), 60, early), '13:00').state).toBe('free')
    // 마감 전에 끝나야 한다.
    expect([start(60, '19:00'), start(60, '19:30'), start(30, '19:30')]).toEqual([true, false, true])
  })
  it('고른 시각에서 걸리는 시간만큼의 살이 함께 들린다', () => {
    const lifted = (minutes: number) => fullComb(shop).filter((item) => inPick(item, at('14:00'), minutes)).map(({ start }) => start)
    expect(lifted(30)).toEqual([840])
    expect(lifted(60)).toEqual([840, 870])
    expect(lifted(90)).toEqual([840, 870, 900])
    expect(fullComb(shop).some((item) => inPick(item, null, 60))).toBe(false)
  })
  it('자판은 누를 수 있는 살로만 옮기고, 끝에서는 멈춘다', () => {
    const teeth = combOn(shop, sheet([['12:00', '15:00']]), 60, early)
    expect(nextTooth(teeth, at('11:00'), 1)).toBe(at('15:00'))
    expect(nextTooth(teeth, at('15:00'), -1)).toBe(at('11:00'))
    expect([nextTooth(teeth, at('11:00'), -1), nextTooth(teeth, at('19:00'), 1)]).toEqual([null, null])
  })
  it('화면 읽기에는 시각과 까닭으로 읽힌다', () => {
    const teeth = combOn(shop, sheet([['12:00', '13:00'], ['13:30', '15:00']]), 60, early)
    expect(['11:00', '12:00', '13:00'].map((time) => toothLabel(tooth(teeth, time), 60))).toEqual(['11:00부터 12:00까지', '12:00, 예약이 있어요', '13:00, 이어서 빈 시간이 모자라요'])
  })
})

describe('다시 올 자리', () => {
  const barber: Barber = { ...shopFixture.barbers[0], id: 'ga' }
  /** 오늘부터 두 달. 고른 날만 다른 모습으로 바꾼다. */
  const calendar = (change: Record<string, Partial<DaySheet>> = {}, today = '2026-12-25'): VisitCalendar => ({
    now: { day: today, minute: 0 },
    barbers: { ga: daysFrom(today, bookableUntil(today, 2)).map((day) => ({ ...sheet([], undefined, day), ...change[day] })) },
  })
  const visit = { day: monday, start: at('14:00'), minutes: 60, weeks: 3 }

  it('3주 뒤 같은 요일, 같은 시각이다. 해를 넘겨도 하루가 밀리지 않는다', () => {
    const again = againOf(shop, calendar(), barber, visit)
    expect(again).toEqual({ day: '2027-01-18', start: 840, weeks: 3, state: 'open', opensOn: null, others: [] })
    for (const day of daysFrom('2026-12-25', '2027-01-20')) expect(weekday(againOf(shop, calendar(), barber, { ...visit, day }).day), day).toBe(weekday(day))
  })
  it('옆머리 길이마다 다른 주기를 따르고, 고르지 않으면 바버숍의 주기를 쓴다', () => {
    const weeks = (serviceId: string, mm: number | null) => lineOf(workOf(shopFixture.shop, { serviceId, mm, styleId: null })!).weeks
    expect([weeks('컷', 0), weeks('컷', 6), weeks('컷', 12), weeks('컷', null), weeks('면도', 0)]).toEqual([2, 3, 4, 3, 3])
    expect(againOf(shop, calendar(), barber, { ...visit, weeks: 2 }).day).toBe('2027-01-11')
  })
  it('그 시각이 찼으면 같은 날의 가까운 시각부터 가까운 날까지 셋을 준다', () => {
    const again = againOf(shop, calendar({ '2027-01-18': { busy: spans([['13:30', '15:00']]) } }), barber, visit)
    expect(again.state).toBe('taken')
    expect(again.others).toEqual([{ day: '2027-01-18', start: at('15:00') }, { day: '2027-01-19', start: 840 }, { day: '2027-01-17', start: 840 }])
  })
  it('그날 바버가 쉬면 쉰다고 하고, 다른 날의 같은 시각을 준다', () => {
    const again = againOf(shop, calendar({ '2027-01-18': { windows: [] } }), barber, visit)
    expect(again.state).toBe('off')
    expect(again.others[0]).toEqual({ day: '2027-01-19', start: 840 })
  })
  it('이번에 오는 날이나 그 앞은 권하지 않는다', () => {
    const closed = Object.fromEntries(daysFrom('2026-12-31', '2027-01-20').map((day) => [day, { windows: [] }]))
    const again = againOf(shop, calendar(closed), barber, { ...visit, weeks: 1 })
    expect(again.others.every(({ day }) => day > visit.day)).toBe(true)
  })
  it('아직 예약을 받지 않는 날이면 언제부터 받는지 알려 준다', () => {
    const late = { ...visit, day: '2027-02-20' }
    const again = againOf(shop, calendar(), barber, late)
    expect(again).toMatchObject({ day: '2027-03-13', state: 'later', others: [] })
    const opens = again.opensOn!
    expect(bookableUntil(opens, 2) > again.day).toBe(true)
    expect(bookableUntil(addDays(opens, -1), 2) > again.day).toBe(false)
  })
})
