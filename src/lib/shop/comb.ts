import { clock, startsOn, type DaySheet, type Minute, type Now, type Span } from '@/lib/booking'
import type { Shop } from './types'
import { openRange } from './visit'

/**
 * 하루를 빗 하나로 본다. 빗살 하나가 예약 간격(보통 30분)이고, 빗의 길이는 한 주 내내 같다.
 *
 *   free   남아 있는 살
 *   taken  이미 예약이 있어 빠진 살
 *   off    그 바버가 일하지 않는 시간이라 빠진 살
 *   past   오늘 이미 지났거나 너무 가까운 시각. 살은 남아 있지만 누를 수 없다
 */
export type ToothState = 'free' | 'taken' | 'off' | 'past'
/** canStart 는 여기서 시작하면 필요한 만큼 이어진다는 뜻이다. */
export type Tooth = { start: Minute; state: ToothState; canStart: boolean }

/** 아직 어느 날인지 모를 때 그리는 온전한 빗 */
export function fullComb(shop: Shop): Tooth[] {
  const { from, to } = openRange(shop)
  const { step } = shop.booking
  const first = Math.floor(from / step) * step
  return Array.from({ length: Math.ceil((to - first) / step) }, (_, index) => ({ start: first + index * step, state: 'free', canStart: false }))
}

/** 한 바버의 하루를 빗으로 그린다. minutes 는 고른 일에 걸리는 시간이다. */
export function combOn(shop: Shop, sheet: DaySheet, minutes: number, now: Now): Tooth[] {
  const { step } = shop.booking
  const starts = new Set(startsOn(sheet, minutes, shop.booking, now))
  /** 예약이 없는 살. 지난 시각도 넣는다 */
  const kept = new Set(startsOn(sheet, step, { ...shop.booking, lead: 0 }, { day: sheet.day, minute: 0 }))
  /** 지금부터 받을 수 있는 살 */
  const open = new Set(startsOn(sheet, step, shop.booking, now))
  const covers = ([from, to]: Span, start: Minute) => from <= start && start + step <= to
  return fullComb(shop).map(({ start }) => {
    const state: ToothState = !sheet.windows.some((span) => covers(span, start)) ? 'off' : !kept.has(start) ? 'taken' : open.has(start) ? 'free' : 'past'
    return { start, state, canStart: starts.has(start) }
  })
}

/** 고른 시각에서 함께 들리는 살. 60분이면 두 개다. */
export const inPick = (tooth: Tooth, start: Minute | null, minutes: number): boolean =>
  start !== null && start <= tooth.start && tooth.start < start + minutes

const NOTE: Record<ToothState, string> = { free: '이어서 빈 시간이 모자라요', taken: '예약이 있어요', off: '일하지 않는 시간이에요', past: '지난 시각이에요' }
/** 화면 읽기가 읽는 말. 14:00부터 15:00까지 예약할 수 있어요 */
export const toothLabel = ({ start, state, canStart }: Tooth, minutes: number): string =>
  canStart ? `${clock(start)}부터 ${clock(start + minutes)}까지` : `${clock(start)}, ${NOTE[state]}`

/** 화살표로 옮길 때 다음으로 누를 수 있는 살. 없으면 null */
export function nextTooth(teeth: Tooth[], from: Minute, step: 1 | -1): Minute | null {
  const able = teeth.filter(({ canStart }) => canStart).map(({ start }) => start)
  return (step === 1 ? able.find((start) => start > from) : able.findLast((start) => start < from)) ?? null
}
