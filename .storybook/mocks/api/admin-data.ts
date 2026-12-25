import { addDays, daysFrom, joinSlots, kstNow, weekday, workSpans, type Day, type Minute } from '../../../src/lib/booking'
import { canDo, lineName, lineOf, weekRates, workOf, type BookingStatus } from '../../../src/lib/shop'
import { sampleData, sampleVisits } from '../../../src/lib/sample-shop'
import type { AdminBooking } from '../../../src/services/admin/api/booking'
import type { AdminSheet } from '../../../src/services/admin/api/calendar'
import type { AdminShopAPI } from '../../../src/services/admin/api/shop'
import type { AdminBarber } from '../../../src/services/admin/api/barber'

type ShopContent = Awaited<ReturnType<AdminShopAPI['find']>>
type Block = { id: string; barberId: string; day: Day; from: Minute; to: Minute; reason: string }

const NAMES = ['김서윤', '이도현', '박하린', '최은재', '정우진', '한지안', '오지안', '윤가온', '강다온', '임세아', '조하율', '서이든', '문채원', '배리안']
const MEMOS = ['앞머리는 눈썹보다 길게 남기고 싶어요.', '', '', '아침에 말릴 시간이 10분뿐이에요.', '', '']

/** 견본 예약 현황에 이름을 붙인 관리자 화면. 시각은 손님 화면과 같다. */
function make() {
  const now = kstNow()
  const barbers: AdminBarber[] = sampleData.barbers.map(({ slug, ...barber }) => ({ ...structuredClone(barber), id: slug }))
  const { shop: info } = sampleData
  const works = [...info.styles.map(({ id }) => ({ serviceId: 'cut', styleId: id })), { serviceId: 'shave', styleId: null }, { serviceId: 'both', styleId: info.styles[0].id }].flatMap((pick) => workOf(info, { ...pick, mm: null }) ?? [])
  const bookings: AdminBooking[] = []
  barbers.forEach((barber, index) => {
    for (const day of daysFrom(addDays(now.day, -10), addDays(now.day, 45)))
      for (const { start, minutes } of sampleVisits(info.hours, index, day, workSpans(info.hours, weekRates(barber.week), day))) {
        const count = bookings.length
        // 견본에서 잡아 둔 길이와 같은 일을 붙인다.
        const fits = works.filter((work) => canDo(barber, work.service) && work.minutes === minutes)
        if (!fits.length) continue
        const work = fits[count % fits.length]
        const passed = day < now.day || (day === now.day && start + minutes < now.minute)
        const status: BookingStatus = passed ? 'done' : count % 4 === 0 ? 'requested' : 'confirmed'
        bookings.push({
          id: `b${count}`, code: `A${String(count % 90 + 10)}K-HRS${2 + (count % 8)}`, barberId: barber.id, barberName: barber.name, ...lineOf(work),
          day, start, minutes, name: NAMES[count % NAMES.length], phone: '010-0000-0000', memo: MEMOS[count % MEMOS.length],
          answers: [{ label: '파인투스는 처음이세요?', value: count % 3 ? '다녀간 적 있어요' : '처음이에요' }],
          status, note: '', createdLabel: `${addDays(day < now.day ? day : now.day, -1 - (weekday(day) % 3)).replaceAll('-', '. ')}. 14:2${count % 10}`,
        })
      }
  })
  const shop: ShopContent = structuredClone({ shop: sampleData.shop, questions: sampleData.questions })
  return { now, barbers, blocks: [] as Block[], bookings, shop }
}

/** 이야기마다 새로 만드는 관리자 자료. 화면에서 고치면 여기 남는다. */
export let data = make()
export const resetData = () => {
  data = make()
}

export function sheetOf(barber: AdminBarber, day: Day): AdminSheet {
  const { hours } = data.shop.shop
  const visits = data.bookings
    .filter((item) => item.barberId === barber.id && item.day === day && item.status !== 'cancelled')
    .map((item) => ({ id: item.id, from: item.start, to: item.start + item.minutes, name: item.name, status: item.status, work: lineName(item) }))
  const blocks = data.blocks.filter((item) => item.barberId === barber.id && item.day === day).map(({ id, from, to, reason }) => ({ id, from, to, reason }))
  const slots = [...visits, ...blocks].flatMap(({ from, to }) => Array.from({ length: (to - from) / 10 }, (_, index) => from + index * 10))
  return { day, windows: workSpans(hours, weekRates(barber.week), day), busy: joinSlots(slots), visits, blocks }
}
