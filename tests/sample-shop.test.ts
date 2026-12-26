import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { sampleFiles } from '../scripts/seed/shop'
import { addDays } from '@/lib/booking'
import { againOf, barberSchema, canDo, combOn, firstSlot, questionSchema, sheetOf, shopSchema, startsFor, visitDays, workOf, DAY_NOTE, type VisitPick } from '@/lib/shop'
import { sampleBooking, sampleCalendar, sampleData, sampleShopApi } from '@/lib/sample-shop'
import { SETUP_PROMPT } from '@/lib/setup-prompt'

const { shop, barbers, questions } = sampleData
/** 한 해 동안 며칠 간격으로 여러 시각에 열어 본다. */
const openDays = Array.from({ length: 53 }, (_, index) => new Date(Date.parse('2026-12-24T00:30:00Z') + index * 7.13 * 86_400_000))

describe('견본', () => {
  it('관리자 입력 한도 안에 있다', () => {
    expect(shopSchema.safeParse(shop).error).toBeUndefined()
    for (const { slug, ...barber } of barbers) expect(barberSchema.safeParse(barber).error, slug).toBeUndefined()
    for (const { id, ...question } of questions) expect(questionSchema.safeParse(question).error, id).toBeUndefined()
  })
  it('쓰는 사진이 모두 있다', () => {
    expect(barbers.every((barber) => barber.photo === null)).toBe(true)
    expect(sampleFiles().filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
  it('하는 일마다 맡는 바버가 있고, 바버는 있는 일만 맡는다', () => {
    const services = shop.services.map(({ id }) => id)
    for (const service of shop.services) expect(barbers.some((barber) => canDo(barber, service)), service.id).toBe(true)
    for (const barber of barbers) expect(barber.serviceIds.filter((id) => !services.includes(id)), barber.slug).toEqual([])
  })
  it('면도 전에 묻는 것은 모두 건너뛸 수 있다', () => {
    expect(questions.filter(({ shave, required }) => shave && required)).toEqual([])
    expect(questionSchema.safeParse({ label: '상처', kind: 'text', options: [], required: true, shave: true }).success).toBe(false)
  })
  it('빗살로 나누어떨어지지 않는 시간과 지운 옆머리 길이는 저장하지 않는다', () => {
    const bad = shopSchema.safeParse({ ...shop, services: [{ ...shop.services[0], minutes: shop.booking.step + 10 }] })
    expect(bad.error?.issues[0].message).toContain('나누어떨어지게')
    expect(shopSchema.safeParse({ ...shop, sides: shop.sides.filter(({ mm }) => mm !== shop.styles[0].mm) }).success).toBe(false)
  })
  it('두피 치료를 말하거나 지어낸 이력을 적지 않는다', () => {
    const words = JSON.stringify([shop, barbers, questions])
    expect(words.match(/탈모|두피 ?(치료|관리|케어)|후기|할인|이벤트|무료|최고|최초|유일|1위|수상|경력|\d+년 ?차/g)).toBeNull()
  })
  it('세팅 프롬프트가 어디서나 같은 글이고, 채울 빈칸이 줄마다 하나씩 있다', () => {
    // 인용 표시와 들여쓰기만 떼고 줄까지 비교한다.
    for (const file of ['README.md', 'AGENTS.md'])
      expect(readFileSync(file, 'utf8').replaceAll(/^ *> ?/gm, ''), file).toContain(SETUP_PROMPT)
    expect(SETUP_PROMPT.length).toBeLessThanOrEqual(1000)
    const blanks = SETUP_PROMPT.split('\n').filter((line) => line.endsWith(':')).length
    expect(blanks).toBeGreaterThanOrEqual(5)
    expect(blanks).toBeLessThanOrEqual(8)
  })
})

describe('견본 예약 현황', () => {
  it('언제 열어도 두 주 안에 가능한 날, 마감인 날, 휴무가 함께 있다', async () => {
    const { barbers: views } = await sampleShopApi.find()
    for (const now of openDays) {
      const states = visitDays(shop, views, sampleCalendar(now)).slice(0, 14).map(({ state }) => state)
      expect(states.filter((state) => state === 'open').length, now.toISOString()).toBeGreaterThan(5)
      expect(states, now.toISOString()).toContain('full')
      expect(states, now.toISOString()).toContain('closed')
    }
  })
  it('같은 날은 언제 봐도 같은 모습이고, 바버를 바꾸면 빠진 살의 자리가 달라진다', () => {
    const [early, late] = [sampleCalendar(new Date('2026-12-24T00:00:00Z')), sampleCalendar(new Date('2026-12-30T00:00:00Z'))]
    for (const [id, sheets] of Object.entries(late.barbers))
      for (const sheet of sheets.slice(0, 40)) expect(sheet).toEqual(early.barbers[id].find(({ day }) => day === sheet.day))
    const looks = Object.values(late.barbers).map((sheets) => JSON.stringify(sheets.slice(1, 15).map((sheet) => combOn(shop, sheet, 30, late.now).map(({ state }) => state))))
    expect(new Set(looks).size).toBe(looks.length)
  })
})

describe('첫 화면과 예약 화면은 같은 날을 같은 말로 보여 준다', () => {
  it('무엇을 고르든 마감과 휴무는 같고, 가능한 날에는 누를 빗살이 반드시 있다', async () => {
    const { barbers: views } = await sampleShopApi.find()
    const picks: VisitPick[] = [null, ...shop.services].flatMap((service) => [null, ...views].map((barber) => ({ service, barber })))
    for (const now of openDays.slice(0, 6)) {
      const calendar = sampleCalendar(now)
      const home = visitDays(shop, views, calendar)
      for (const pick of picks)
        visitDays(shop, views, calendar, pick).forEach(({ day, state }, index) => {
          const seen = home[index].state
          if (seen !== 'open' || state !== 'away') expect(DAY_NOTE[state], day).toBe(DAY_NOTE[seen])
          const able = (pick.barber ? [pick.barber] : views).filter((barber) => !pick.service || canDo(barber, pick.service))
          const teeth = able.flatMap((barber) => combOn(shop, sheetOf(calendar, barber, day)!, pick.service?.minutes ?? 30, calendar.now))
          expect(teeth.some(({ canStart }) => canStart), `${day} ${state}`).toBe(state === 'open')
        })
    }
  })
  it('처음 들려 있는 빗살은 가장 이른 자리고 그대로 예약된다', async () => {
    const { barbers: views } = await sampleShopApi.find()
    for (const now of openDays) {
      const calendar = sampleCalendar(now)
      for (const service of shop.services) {
        const slot = firstSlot(shop, views, calendar, { barber: null, service })!
        expect(startsFor(shop, calendar, slot.barber, service.minutes, slot.day)[0]).toBe(slot.start)
        expect(slot.day <= addDays(calendar.now.day, 7), now.toISOString()).toBe(true)
      }
    }
  })
  it('다시 올 자리로 권한 시각은 모두 실제로 비어 있다', async () => {
    const { barbers: views } = await sampleShopApi.find()
    const seen = new Set<string>()
    for (const now of openDays.slice(0, 20)) {
      const calendar = sampleCalendar(now)
      for (const barber of views)
        for (const { minutes } of shop.services.filter((service) => canDo(barber, service)))
          for (const { day } of calendar.barbers[barber.id].slice(0, 12))
            for (const start of startsFor(shop, calendar, barber, minutes, day).slice(0, 3)) {
              const again = againOf(shop, calendar, barber, { day, start, minutes, weeks: shop.booking.weeks })
              seen.add(again.state)
              for (const slot of again.state === 'open' ? [again] : again.others) expect(startsFor(shop, calendar, barber, minutes, slot.day)).toContain(slot.start)
            }
    }
    expect(seen).toContain('open')
    expect(seen).toContain('taken')
  })
  it('화면은 하루의 상태를 직접 계산하지 않는다', () => {
    const read = (file: string) => readFileSync(`src/services/app/_components/${file}`, 'utf8')
    expect(read('use-draft.ts')).toContain('visitDays(shop, barbers, calendar')
    expect(read('use-draft.ts')).toContain('combOn(shop, sheet')
    for (const file of ['use-draft.ts', 'visit-calendar.tsx', 'comb/comb.tsx', 'comb/comb-board.tsx', 'comb/day-pick.tsx', 'comb/picked.tsx', 'again-pick.tsx'])
      expect(read(file), file).not.toMatch(/dayState|startsOn|'마감'|'휴무'/)
  })
})

describe('견본 예약', () => {
  const ready = async (service = shop.services[0]) => {
    const { barbers: views } = await sampleShopApi.find()
    const calendar = await sampleBooking.calendar()
    const { barber, day, start } = firstSlot(shop, views, { ...calendar, now: { day: addDays(calendar.now.day, 1), minute: 0 } }, { barber: null, service })!
    const work = workOf(shop, { serviceId: service.id, mm: null, styleId: null })!
    return {
      barber,
      input: {
        barberId: barber.id, serviceId: service.id, mm: null, styleId: null, day, start, minutes: work.minutes, price: work.price, name: '김결', phone: '01000000000', memo: '',
        answers: Object.fromEntries(questions.filter(({ required }) => required).map(({ id, options }) => [id, options[0]])), agreed: true as const, agreedHealth: false,
      },
    }
  }
  it('브라우저 저장이 막혀도 신청, 찾기, 취소가 이어지고 신청한 만큼 빗살이 빠진다', async () => {
    const { barber, input } = await ready()
    const made = await sampleBooking.create(input)
    expect(made).toMatchObject({ barberName: barber.name, status: 'requested', phone: '010-0000-0000', minutes: input.minutes, price: input.price })
    await expect(sampleBooking.create(input)).rejects.toThrow('이미 예약이 찼습니다')
    const calendar = await sampleBooking.calendar()
    const gone = combOn(shop, sheetOf(calendar, barber, input.day)!, shop.booking.step, calendar.now).filter(({ start }) => input.start <= start && start < input.start + input.minutes)
    expect(gone.map(({ state }) => state)).toEqual(Array.from({ length: input.minutes / shop.booking.step }, () => 'taken'))
    expect(await sampleBooking.find(made.code, '010-0000-0000')).toEqual(made)
    expect(await sampleBooking.cancel(made.code, made.phone)).toMatchObject({ status: 'cancelled' })
    await expect(sampleBooking.create(input)).resolves.toBeTruthy()
  })
  it('바뀐 시간과 값, 동의하지 않은 신청을 받지 않는다', async () => {
    const { input } = await ready()
    await expect(sampleBooking.create({ ...input, serviceId: 'none' })).rejects.toThrow('받지 않는 예약')
    await expect(sampleBooking.create({ ...input, minutes: 10 })).rejects.toThrow('시간이나 요금이 바뀌었습니다')
    await expect(sampleBooking.create({ ...input, price: 0 })).rejects.toThrow('시간이나 요금이 바뀌었습니다')
    await expect(sampleBooking.create({ ...input, agreed: false as true })).rejects.toThrow('개인정보')
  })
  it('아무 데도 요청을 보내지 않는다', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch')
    await sampleShopApi.find()
    await sampleBooking.calendar()
    const { input } = await ready()
    await sampleBooking.create(input)
    expect(fetch).not.toHaveBeenCalled()
  })
})
