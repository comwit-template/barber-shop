import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/server/db'
import { bookings, resourceSlots } from '@/server/db/schema'
import { shopFixture } from './shop-fixture'
import { temporaryDb } from './helpers'

const context = vi.hoisted(() => ({
  db: null as Database | null,
  session: null as { user: { id: string; role: string; banned: boolean } } | null,
}))
vi.mock('@/server/db', () => ({ getDb: async () => context.db! }))
vi.mock('@/server/auth/admin', () => ({ getAdminServerSession: async () => context.session }))

import { sampleFiles, seedShop } from '../scripts/seed/shop'
import { addDays, kstToday, minuteOf, momentOf, startsOn, weekday } from '@/lib/booking'
import { againOf, visitDays, workOf, type BookingInput, type Barber } from '@/lib/shop'
import { bookingRepository } from '@/server/repository'
import { adminBooking } from '@/services/admin/api/booking'
import { adminCalendar } from '@/services/admin/api/calendar'
import { adminShop } from '@/services/admin/api/shop'
import { adminBarber } from '@/services/admin/api/barber'
import { adminMedia } from '@/services/admin/api/media'
import { booking } from '@/services/app/api/booking'
import { shop } from '@/services/app/api/shop'

const BASE = 'https://assets.invalid'
const uploads = Object.fromEntries(sampleFiles().map((file) => [file, BASE + file]))
const today = kstToday()
const day = (offset: number) => addDays(today, offset)
const all = { page: 1, limit: 20 }
const CUT = '컷'
const BOTH = '함께'

let close: () => void
let barbers: Record<string, Barber>
let phone = 0

/** 화면에서 보내는 것과 같은 신청. 사흘 뒤가 기본이다. */
async function request(slug: string, start: string, change: Partial<BookingInput> = {}): Promise<BookingInput> {
  const { questions, shop: info } = await shop.find()
  const pick = { serviceId: change.serviceId ?? '면도', mm: change.mm ?? null, styleId: change.styleId ?? null }
  const work = workOf(info, pick)
  return {
    ...pick,
    barberId: barbers[slug].id,
    day: day(3),
    start: minuteOf(start),
    minutes: work?.minutes ?? 0,
    price: work?.price ?? 0,
    name: '김결',
    // 한 번호로 보낼 수 있는 횟수에 걸리지 않게 번호를 바꾼다.
    phone: `010-0000-${String(++phone).padStart(4, '0')}`,
    memo: '',
    answers: Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])),
    agreed: true,
    agreedHealth: false,
    ...change,
  }
}
const book = async (...args: Parameters<typeof request>) => booking.create(await request(...args))
const takenSlots = async () => (await context.db!.select().from(resourceSlots)).map(({ slot }) => slot.slice(11)).sort()
const sheetOn = async (slug: string, offset = 3) => (await booking.calendar()).barbers[barbers[slug].id][offset]
const freeOn = async (slug: string, minutes: number, offset = 3) => {
  const { now } = await booking.calendar()
  return startsOn(await sheetOn(slug, offset), minutes, shopFixture.shop.booking, now).map((start) => momentOf(today, start).slice(11))
}
/** 관리자가 바버숍 정보를 고친다. */
async function editShop(change: (info: typeof shopFixture.shop) => Partial<typeof shopFixture.shop>) {
  const content = await adminShop.find()
  await adminShop.save({ ...content, shop: { ...content.shop, ...change(content.shop) } })
}

beforeEach(async () => {
  const temporary = await temporaryDb()
  context.db = temporary.db
  context.session = { user: { id: 'admin', role: 'admin', banned: false } }
  close = temporary.close
  vi.stubEnv('COMWIT_STORAGE_PUBLIC_BASE_URL', BASE)
  await seedShop(uploads, shopFixture)
  barbers = Object.fromEntries((await shop.find()).barbers.map((barber) => [barber.slug, barber]))
})
afterEach(() => {
  close()
  vi.unstubAllEnvs()
})

describe('같은 바버를 같은 시각에 두 번 예약할 수 없다', () => {
  it('같은 시각을 원하는 요청 여덟 개가 동시에 와도 하나만 저장한다', async () => {
    const inputs = await Promise.all(Array.from({ length: 8 }, () => request('ga', '10:00', { serviceId: CUT })))
    const results = await Promise.allSettled(inputs.map((input) => booking.create(input)))
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
    for (const result of results)
      if (result.status === 'rejected') expect(String(result.reason)).toMatch(/다른 손님이 먼저 신청했습니다|이미 예약이 찼습니다/)
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    // 60분이라 10분 칸 여섯 개
    expect(await takenSlots()).toHaveLength(6)
  })
  it('화면 검사를 모두 지나친 뒤에도 DB 가 일부만 겹친 시각을 막는다', async () => {
    const row = (code: string, from: string, to: string) => ({
      code, resourceId: barbers.ga.id, startsAt: `${day(3)}T${from}`, endsAt: `${day(3)}T${to}`, people: 1,
      name: '김결', phone: '010-0000-0000', memo: '', answers: '[]', lines: '[]', total: 0,
    })
    const made = await Promise.all([
      bookingRepository.create('time', row('AAAA-AAAA', '10:00', '10:40')),
      bookingRepository.create('time', row('BBBB-BBBB', '10:30', '11:10')),
    ])
    expect(made.filter(Boolean)).toHaveLength(1)
    // 거절한 예약은 예약 줄도, 겹치지 않은 나머지 칸도 남기지 않는다.
    expect(await context.db!.select().from(bookings)).toHaveLength(1)
    expect(await takenSlots()).toHaveLength(4)
  })
  it('길이가 다른 일끼리도 한 칸이라도 겹치면 막고, 끝나는 시각은 바로 받는다', async () => {
    await book('ga', '10:00', { serviceId: CUT })
    for (const start of ['10:00', '10:30']) await expect(book('ga', start), start).rejects.toThrow('이미 예약이 찼습니다')
    // 앞쪽에서 들어와 겹치는 긴 일도 막는다.
    await expect(book('ga', '09:30', { serviceId: CUT })).rejects.toThrow('이미 예약이 찼습니다')
    await expect(book('ga', '09:00', { serviceId: BOTH })).rejects.toThrow('이미 예약이 찼습니다')
    await expect(book('ga', '11:00')).resolves.toMatchObject({ status: 'requested', minutes: 30 })
    await expect(book('ga', '09:30')).resolves.toBeTruthy()
  })
  it('서로 다른 길이로 겹치는 신청 여럿이 동시에 와도 겹친 예약이 남지 않는다', async () => {
    const wanted: [string, string][] = [['10:00', BOTH], ['10:30', CUT], ['11:00', BOTH], ['10:00', CUT], ['11:00', '면도'], ['09:30', BOTH], ['11:30', CUT]]
    const inputs = await Promise.all(wanted.map(([start, serviceId]) => request('ga', start, { serviceId })))
    await Promise.allSettled(inputs.map((input) => booking.create(input)))
    const rows = (await context.db!.select().from(bookings)).sort((a, b) => a.startsAt.localeCompare(b.startsAt))
    expect(rows.length).toBeGreaterThan(0)
    rows.slice(1).forEach((row, index) => expect(row.startsAt >= rows[index].endsAt, `${rows[index].startsAt} ${row.startsAt}`).toBe(true))
    const slots = await takenSlots()
    expect(new Set(slots).size).toBe(slots.length)
    expect(slots).toHaveLength(rows.reduce((sum, row) => sum + (Date.parse(`${row.endsAt}:00Z`) - Date.parse(`${row.startsAt}:00Z`)) / 600_000, 0))
  })
  it('맞닿은 두 시각의 요청이 동시에 와도 둘 다 받는다', async () => {
    const inputs = [await request('ga', '09:30'), await request('ga', '10:00')]
    await expect(Promise.all(inputs.map((input) => booking.create(input)))).resolves.toHaveLength(2)
  })
  it('다른 바버는 같은 시각에 받는다', async () => {
    await book('ga', '15:00')
    await expect(book('na', '15:00')).resolves.toMatchObject({ barberName: '나바버' })
  })
})

describe('걸리는 시간과 바버마다의 시간표를 서버가 지킨다', () => {
  it('점심시간에 걸치거나 마감을 넘기는 시각을 거절한다', async () => {
    expect(await freeOn('ga', 60)).toEqual(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'])
    expect(await freeOn('ga', 90)).not.toContain('12:00')
    await expect(book('ga', '13:00')).rejects.toThrow('영업시간 안에')
    await expect(book('ga', '12:30', { serviceId: CUT })).rejects.toThrow('영업시간 안에')
    await expect(book('ga', '17:30', { serviceId: CUT })).rejects.toThrow('영업시간 안에')
    await expect(book('ga', '12:00', { serviceId: CUT })).resolves.toBeTruthy()
    await expect(book('ga', '14:00')).resolves.toBeTruthy()
  })
  it('바버마다 다른 시간표를 따르고, 맡지 않는 일을 받지 않는다', async () => {
    expect((await sheetOn('na')).windows).toEqual([[840, 1080]])
    await expect(book('na', '10:00')).rejects.toThrow('영업시간 안에')
    await expect(book('na', '15:00', { serviceId: CUT })).rejects.toThrow('받지 않는 예약')
    await expect(book('na', '14:00')).resolves.toBeTruthy()
  })
  it('바버숍이 쉬는 날에는 어떤 바버도 받지 않는다', async () => {
    await editShop(({ hours }) => ({ hours: { ...hours, closures: [{ day: day(3), name: '학회' }, { day: day(4).slice(5), name: '개원 기념일' }] } }))
    for (const slug of ['ga', 'na']) {
      await expect(book(slug, '15:00')).rejects.toThrow('예약을 받지 않는 날')
      await expect(book(slug, '15:00', { day: day(4) })).rejects.toThrow('예약을 받지 않는 날')
      await expect(book(slug, '15:00', { day: day(5) })).resolves.toBeTruthy()
    }
    const { shop: info, barbers: views } = await shop.find()
    expect(visitDays(info, views, await booking.calendar()).slice(3, 6).map(({ state }) => state)).toEqual(['closed', 'closed', 'open'])
  })
  it('쉬는 요일을 바꾸면 달력과 신청에 바로 쓴다', async () => {
    const { id: _id, ...input } = (await adminBarber.findAll())[0]
    const off = weekday(day(3))
    await adminBarber.save(barbers.ga.id, { ...input, week: input.week.map((hour, index) => (index === off ? { ...hour, open: false } : { ...hour, opensAt: 600 })) })
    expect((await sheetOn('ga')).windows).toEqual([])
    await expect(book('ga', '15:00')).rejects.toThrow('예약을 받지 않는 날')
    // 여는 시각을 바꿔도 옛 시간이 남지 않는다.
    expect((await sheetOn('ga', 4)).windows).toEqual([[600, 780], [840, 1080]])
  })
  it('지난 날, 너무 먼 날, 간격에 맞지 않는 시각을 거절한다', async () => {
    await expect(book('ga', '10:00', { day: day(-1) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book('ga', '10:00', { day: day(90) })).rejects.toThrow('아직 예약을 받지 않는')
    await expect(book('ga', '10:10')).rejects.toThrow('예약 시간을 다시')
    await expect(book('ga', '10:00', { start: 605 })).rejects.toThrow('10분 단위')
    await expect(book('ga', '10:00', { day: '2026-02-30' })).rejects.toThrow('날짜를 골라')
    expect(await context.db!.select().from(bookings)).toHaveLength(0)
  })
  it('화면이 보낸 시간과 값을 믿지 않고, 값과 동의, 필수 질문을 확인한다', async () => {
    await expect(book('ga', '10:00', { minutes: 10 })).rejects.toThrow('시간이나 요금이 바뀌었습니다')
    await expect(book('ga', '10:00', { agreed: false as true })).rejects.toThrow('개인정보')
    await expect(book('ga', '10:00', { price: 1 })).rejects.toThrow('요금이 바뀌었습니다')
    await expect(book('ga', '10:00', { serviceId: '없는 일', minutes: 30, price: 10_000 })).rejects.toThrow('받지 않는 예약')
    await expect(book('ga', '10:00', { answers: {} })).rejects.toThrow('답해 주세요')
    await expect(book('ga', '10:00', { phone: '1234' })).rejects.toThrow('전화번호')
  })
  it('한 번호로 한 시간에 다섯 번까지만 받는다', async () => {
    for (const start of ['09:00', '09:30', '10:00', '10:30', '11:00']) await book('ga', start, { phone: '010-1111-1111' })
    await expect(book('ga', '14:00', { phone: '010-1111-1111' })).rejects.toThrow('전화로 문의')
  })
  it('공개 달력에는 누가 무엇을 예약했는지 나오지 않는다', async () => {
    await book('ga', '10:00', { name: '비밀손님' })
    await adminCalendar.block({ barberId: barbers.ga.id, days: [day(3)], from: 900, to: 960, reason: '비밀사정' })
    const calendar = await booking.calendar()
    expect(JSON.stringify(calendar)).not.toMatch(/비밀|면도/)
    expect((await sheetOn('ga')).busy).toEqual([[600, 630], [900, 960]])
    expect(Object.keys(await sheetOn('ga'))).toEqual(['day', 'windows', 'busy'])
  })
})

describe('옆머리와 스타일, 면도 전에 묻는 것', () => {
  it('스타일을 고르면 그 옆머리 길이와 주기가 예약에 남는다', async () => {
    expect(await book('ga', '10:00', { serviceId: CUT, styleId: 'plain' })).toMatchObject({ style: '단정', mm: 6, weeks: 3, minutes: 60, price: 50_000 })
    // 길이를 따로 고르면 그 길이를 따르고, 고르지 않으면 가서 정한다.
    expect(await book('ga', '11:00', { serviceId: CUT, styleId: 'plain', mm: 12 })).toMatchObject({ mm: 12, weeks: 4 })
    expect(await book('ga', '14:00', { serviceId: CUT })).toMatchObject({ mm: null, style: '', weeks: 3 })
    // 면도만 하면 옆머리가 남지 않는다.
    expect(await book('ga', '16:00', { mm: 12 })).toMatchObject({ mm: null, cut: false })
  })
  it('없는 길이와 없는 스타일은 받지 않는다', async () => {
    await expect(book('ga', '10:00', { serviceId: CUT, mm: 7 })).rejects.toThrow('받지 않는 예약')
    await expect(book('ga', '10:00', { serviceId: CUT, styleId: 'none' })).rejects.toThrow('받지 않는 예약')
  })
  it('상처에 답하면 따로 동의해야 하고, 건너뛰면 그대로 받는다', async () => {
    const { questions } = await shop.find()
    const [first, wound] = questions.map(({ id }) => id)
    const answers = { [first]: '네', [wound]: '있어요' }
    await expect(book('ga', '10:00', { answers })).rejects.toThrow('동의하거나')
    expect((await book('ga', '10:00', { answers, agreedHealth: true })).answers).toEqual([{ label: '처음이세요?', value: '네' }, { label: '상처가 있나요?', value: '있어요' }])
    expect((await book('ga', '11:00')).answers).toEqual([{ label: '처음이세요?', value: '네' }])
    // 면도를 하지 않으면 보낸 답도 남기지 않는다.
    expect((await book('ga', '14:00', { serviceId: CUT, answers })).answers).toEqual([{ label: '처음이세요?', value: '네' }])
  })
})

describe('3주 뒤 같은 시각', () => {
  const againFor = async (slug: string, mine: { day: string; start: number; minutes: number; weeks: number }) => {
    const { shop: info, barbers: views } = await shop.find()
    return againOf(info, await booking.calendar(), views.find((item) => item.slug === slug)!, mine)
  }
  it('권한 자리를 그대로 신청할 수 있고, 다른 분이 먼저 잡으면 가까운 자리를 권한다', async () => {
    const mine = await book('ga', '10:00', { serviceId: CUT, mm: 6 })
    const again = await againFor('ga', mine)
    expect(again).toMatchObject({ day: addDays(mine.day, 21), start: 600, weeks: 3, state: 'open' })
    await book('ga', '10:30', { day: again.day })
    const next = await againFor('ga', mine)
    expect(next.state).toBe('taken')
    expect(next.others[0]).toEqual({ day: again.day, start: 570 })
    for (const slot of next.others) await expect(book('ga', '10:00', { serviceId: CUT, ...slot })).resolves.toBeTruthy()
  })
})

describe('예약의 상태', () => {
  it('신청한 분은 예약번호와 전화번호가 모두 맞아야 보고, 확정 전까지만 취소한다', async () => {
    const mine = await book('ga', '10:00')
    expect(await booking.find(mine.code.toLowerCase(), mine.phone.replaceAll('-', ''))).toMatchObject({ id: mine.id })
    expect(await booking.find(mine.code, '010-9999-9999')).toBeNull()
    await adminBooking.setStatus(mine.id, 'requested', 'confirmed')
    await expect(booking.cancel(mine.code, mine.phone)).rejects.toThrow('전화로 취소')
    const other = await book('na', '15:00')
    expect(await booking.cancel(other.code, other.phone)).toMatchObject({ status: 'cancelled' })
    await expect(book('na', '15:00')).resolves.toBeTruthy()
  })
  it('취소하면 시각이 다시 열리고, 그 사이 찼으면 되살릴 수 없다', async () => {
    const first = await book('ga', '10:00')
    await adminBooking.setStatus(first.id, 'requested', 'cancelled')
    expect(await takenSlots()).toHaveLength(0)
    const second = await book('ga', '10:00', { serviceId: CUT })
    await expect(adminBooking.setStatus(first.id, 'cancelled', 'requested')).rejects.toThrow('다른 예약이 들어온')
    await adminBooking.setStatus(second.id, 'requested', 'cancelled')
    await adminBooking.setStatus(first.id, 'cancelled', 'requested')
    expect(await takenSlots()).toEqual(['10:00', '10:10', '10:20'])
  })
  it('화면에서 보던 상태가 아니면 바꾸지 않는다', async () => {
    const mine = await book('ga', '10:00')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await expect(adminBooking.setStatus(mine.id, 'requested', 'confirmed')).rejects.toThrow('그 사이 상태가')
    await expect(adminBooking.setStatus(mine.id, 'cancelled', 'done')).rejects.toThrow('이 상태로는')
  })
  it('신청한 분의 취소와 바버숍의 확정이 동시에 와도 하나만 이긴다', async () => {
    const mine = await book('ga', '10:00')
    await Promise.allSettled([booking.cancel(mine.code, mine.phone), adminBooking.setStatus(mine.id, 'requested', 'confirmed')])
    const { status } = (await adminBooking.find(mine.id))!
    expect(await takenSlots()).toHaveLength(status === 'cancelled' ? 0 : 3)
  })
  it('목록에서 상태와 이름으로 찾고, 마친 예약만 완전히 지운다', async () => {
    const mine = await book('ga', '10:00', { name: '김보름' })
    await book('na', '15:00')
    expect(await adminBooking.counts()).toEqual({ requested: 2, confirmed: 0, cancelled: 0, done: 0 })
    expect((await adminBooking.findAll({ status: null, search: '보름' }, all)).items).toMatchObject([{ id: mine.id, barberName: '가바버' }])
    expect((await adminBooking.findAll({ status: 'done', search: '' }, all)).total).toBe(0)
    await adminBooking.setNote(mine.id, '옆머리 6mm')
    await expect(adminBooking.remove(mine.id)).rejects.toThrow('다녀간 예약만')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminBooking.remove(mine.id)
    expect(await adminBooking.find(mine.id)).toBeNull()
  })
})

describe('관리자', () => {
  it('로그인하지 않으면 아무것도 읽거나 쓰지 못한다', async () => {
    const mine = await book('ga', '10:00')
    const content = await adminShop.find()
    const [barber] = await adminBarber.findAll()
    for (const session of [null, { user: { id: 'x', role: 'user', banned: false } }, { user: { id: 'x', role: 'admin', banned: true } }]) {
      context.session = session
      for (const work of [
        () => adminBooking.findAll({ status: null, search: '' }, all),
        () => adminBooking.find(mine.id),
        () => adminBooking.counts(),
        () => adminBooking.setStatus(mine.id, 'requested', 'confirmed'),
        () => adminBooking.setNote(mine.id, ''),
        () => adminBooking.remove(mine.id),
        () => adminCalendar.find(day(0), day(7)),
        () => adminCalendar.block({ barberId: barber.id, days: [day(3)], from: 600, to: 660, reason: '' }),
        () => adminCalendar.unblock([barber.id]),
        () => adminBarber.findAll(),
        () => adminBarber.save(barber.id, barber),
        () => adminBarber.reorder([barber.id]),
        () => adminShop.find(),
        () => adminShop.save(content),
        () => adminMedia.prepare('image/webp'),
      ])
        await expect(work()).rejects.toThrow('관리자 로그인이 필요해요.')
    }
  })
  it('막은 시간은 예약되지 않고, 예약이 하나라도 섞이면 아무 날도 막지 않는다', async () => {
    const barberId = barbers.ga.id
    await adminCalendar.block({ barberId, days: [day(3), day(4)], from: 600, to: 720, reason: '학회' })
    await expect(book('ga', '10:30')).rejects.toThrow('이미 예약이 찼습니다')
    await expect(book('ga', '09:30', { serviceId: CUT })).rejects.toThrow('이미 예약이 찼습니다')
    await expect(book('ga', '09:30')).resolves.toBeTruthy()
    await expect(book('na', '14:00')).resolves.toBeTruthy()
    await book('ga', '15:00', { day: day(5) })
    await expect(adminCalendar.block({ barberId, days: [day(6), day(5)], from: 540, to: 1080, reason: '휴가' })).rejects.toThrow('예약이 있거나')
    const [sheets] = (await adminCalendar.find(day(3), day(7))).barbers.filter(({ id }) => id === barberId)
    expect(sheets.days.map(({ blocks, visits }) => [blocks.map(({ from, to, reason }) => [from, to, reason]), visits.map(({ from, name }) => [from, name])])).toEqual([
      [[[600, 720, '학회']], [[570, '김결']]], [[[600, 720, '학회']], []], [[], [[900, '김결']]], [[], []],
    ])
    await adminCalendar.unblock([sheets.days[0].blocks[0].id])
    await expect(book('ga', '10:30')).resolves.toBeTruthy()
    await expect(book('ga', '10:30', { day: day(4) })).rejects.toThrow('이미 예약이 찼습니다')
  })
  it('한 달을 하루 종일 막아도 저장하고, 첫 화면에는 그 바버 없이 센 상태가 나온다', async () => {
    const days = Array.from({ length: 31 }, (_, index) => day(index + 1))
    for (const slug of ['ga', 'na']) await adminCalendar.block({ barberId: barbers[slug].id, days, from: 540, to: 1080, reason: '공사' })
    const { shop: info, barbers: views } = await shop.find()
    expect(new Set(visitDays(info, views, await booking.calendar()).slice(1, 32).map(({ state }) => state))).toEqual(new Set(['full']))
  })
  it('예약과 막기가 동시에 와도 한쪽만 된다', async () => {
    const input = await request('ga', '10:00')
    const results = await Promise.allSettled([booking.create(input), adminCalendar.block({ barberId: barbers.ga.id, days: [day(3)], from: 540, to: 1080, reason: '' })])
    expect(results.filter(({ status }) => status === 'fulfilled')).toHaveLength(1)
  })
  it('예약이 남은 날은 쉬는 날로 바꿀 수 없다', async () => {
    const mine = await book('ga', '10:00')
    const close = () => editShop(({ hours }) => ({ hours: { ...hours, closures: [{ day: day(3), name: '휴무' }] } }))
    await expect(close()).rejects.toThrow('예약이 있어요')
    const { id, ...input } = (await adminBarber.findAll())[0]
    const rest = { ...input, week: input.week.map((hour, index) => (index === weekday(day(3)) ? { ...hour, open: false } : hour)) }
    await expect(adminBarber.save(id, rest)).rejects.toThrow('예약이 있어요')
    await expect(adminBarber.save(id, { ...input, active: false })).rejects.toThrow('남은 예약')
    await adminBooking.setStatus(mine.id, 'requested', 'cancelled')
    await adminBarber.save(id, rest)
    await expect(close()).resolves.toBeUndefined()
  })
  it('바버 사진을 등록하고 지워도 같은 바버가 남는다', async () => {
    const { id, ...input } = (await adminBarber.findAll())[0]
    const photo = { url: BASE + '/portrait.webp', width: 300, height: 400 }
    await adminBarber.save(id, { ...input, photo })
    expect((await shop.find()).barbers[0]).toMatchObject({ id, photo })
    await adminBarber.save(id, { ...input, photo: null })
    expect((await shop.find()).barbers[0]).toMatchObject({ id, photo: null })
  })
  it('바버를 더하고 차례를 바꾸고 숨긴다. 올린 사진만 쓴다', async () => {
    const list = await adminBarber.findAll()
    const { id, ...na } = list.find(({ name }) => name === '나바버')!
    await adminBarber.reorder([id, ...list.filter((item) => item.id !== id).map((item) => item.id)])
    expect((await shop.find()).barbers[0].name).toBe('나바버')
    await adminBarber.save(null, { ...na, name: '다바버' })
    expect((await shop.find()).barbers.at(-1)!.name).toBe('다바버')
    await adminBarber.save(id, { ...na, active: false })
    expect((await shop.find()).barbers.map(({ name }) => name)).toEqual(['가바버', '다바버'])
    await expect(book('na', '14:00')).rejects.toThrow('받지 않는 예약')
    await expect(adminBarber.save(id, { ...na, photo: { width: 300, height: 400, url: 'https://other.invalid/a.webp' } })).rejects.toThrow('올린 사진만')
  })
  it('바버숍 정보와 예약 질문을 고치면 화면과 신청에 바로 쓴다', async () => {
    const content = await adminShop.find()
    await adminShop.save({
      shop: { ...content.shop, koreanName: '새 이름', booking: { ...content.shop.booking, months: 1, step: 10 } },
      questions: [{ ...content.questions[0], label: '처음 오세요?' }, { id: null, label: '보호자 이름', kind: 'text', options: [], required: false, shave: false }],
    })
    const saved = await shop.find()
    expect(saved.shop.koreanName).toBe('새 이름')
    expect((await booking.calendar()).barbers[barbers.ga.id].length).toBeLessThan(33)
    const made = await book('ga', '10:10', { answers: { [saved.questions[0].id]: '네', [saved.questions[1].id]: '김보호' } })
    expect(made.answers).toEqual([{ label: '처음 오세요?', value: '네' }, { label: '보호자 이름', value: '김보호' }])
  })
})
