import {
  bookableUntil, daysFrom, formatPhone, joinSlots, kstNow, momentOf, slotsOf, startProblem, timeOf, workSpans, type DaySheet, type Rate,
} from '@/lib/booking'
import {
  bookingCode, bookingSchema, canDo, lineOf, readAnswers, readCode, weekRates, workOf, type Barber, type Booking, type VisitCalendar,
} from '@/lib/shop'
import { kstDateTime } from '@/lib/kst'
import type { BookingAPI } from '@/services/app/api/booking'
import type { ShopAPI } from '@/services/app/api/shop'
import { shop, barbers as items, questions } from './items'
import { keepBookings, keptBookings } from './kept'
import { sampleVisits } from './occupancy'

const barbers: Barber[] = items.filter(({ active }) => active).map(({ active: _active, ...barber }) => ({ ...barber, id: barber.slug }))

/** 테스트, 스토리, `pnpm seed:shop` 이 함께 쓰는 견본 내용 */
export const sampleData = { shop, barbers: items, questions }

export const sampleShopApi: ShopAPI = {
  find: async () => structuredClone({ shop, barbers, questions }),
}

const spanOf = (start: number, minutes: number) =>
  slotsOf('time', momentOf('2000-01-01', start), momentOf('2000-01-01', start + minutes)).map(timeOf)

export function sampleCalendar(at = new Date()): VisitCalendar {
  const now = kstNow(at)
  const days = daysFrom(now.day, bookableUntil(now.day, shop.booking.months))
  const mine = keptBookings().filter(({ status }) => status !== 'cancelled')
  const sheets = (barber: Barber, index: number, rates: Rate[]): DaySheet[] =>
    days.map((day) => {
      const windows = workSpans(shop.hours, rates, day)
      const slots = [...sampleVisits(shop.hours, index, day, windows), ...mine.filter((booking) => booking.barberId === barber.id && booking.day === day)]
        .flatMap(({ start, minutes }) => spanOf(start, minutes))
      return { day, windows, busy: joinSlots([...new Set(slots)]) }
    })
  return { now, barbers: Object.fromEntries(barbers.map((barber, index) => [barber.id, sheets(barber, index, weekRates(barber.week))])) }
}

const same = (booking: Booking, code: string, phone: string) =>
  booking.code === readCode(code) && booking.phone === formatPhone(phone)

/** 실제 API 와 같은 모양의 견본 예약. 규칙은 서버와 같은 함수로 본다. */
export const sampleBooking: BookingAPI = {
  calendar: async () => sampleCalendar(),
  async create(input) {
    const parsed = bookingSchema.safeParse(input)
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? '입력한 내용을 확인해 주세요.')
    const { barberId, serviceId, mm, styleId, day, start, minutes, price, answers, agreed: _agreed, agreedHealth, ...person } = parsed.data
    const barber = barbers.find(({ id }) => id === barberId)
    const work = workOf(shop, { serviceId, mm, styleId })
    if (!barber || !work || !canDo(barber, work.service)) throw new Error('지금은 받지 않는 예약입니다. 바버와 서비스를 다시 선택해 주세요.')
    if (work.minutes !== minutes || work.price !== price) throw new Error('소요 시간이나 요금이 바뀌었습니다. 예약 시간을 다시 선택해 주세요.')
    const calendar = sampleCalendar()
    const problem = startProblem(calendar.barbers[barberId].find((sheet) => sheet.day === day), start, minutes, shop.booking, calendar.now)
    if (problem) throw new Error(problem)
    const read = readAnswers(questions, work.service, answers, agreedHealth)
    if ('error' in read) throw new Error(read.error)
    const code = bookingCode()
    const booking: Booking = {
      ...person, ...lineOf(work), id: code, code, barberId, barberName: barber.name, day, start,
      answers: read.answers, status: 'requested', createdLabel: kstDateTime(new Date()).slice(0, -3),
    }
    keepBookings([booking, ...keptBookings()])
    return booking
  },
  find: async (code, phone) => keptBookings().find((booking) => same(booking, code, phone)) ?? null,
  async cancel(code, phone) {
    const found = keptBookings().find((booking) => same(booking, code, phone))
    if (!found) throw new Error('예약을 찾지 못했어요.')
    const cancelled: Booking = { ...found, status: 'cancelled' }
    keepBookings(keptBookings().map((booking) => (booking.id === found.id ? cancelled : booking)))
    return cancelled
  },
}

export { keptBookings } from './kept'
export { fullDay, sampleVisits } from './occupancy'
