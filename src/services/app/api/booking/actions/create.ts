'use server'

import { addDays, momentOf, startProblem } from '@/lib/booking'
import { bookingCode, bookingSchema, canDo, lineOf, readAnswers, workOf } from '@/lib/shop'
import { ActionError, createAction } from '@/lib/utils'
import { bookableRange, shopAction, presentBooking, presentBarberInput, readShop, readSheets } from '@/server/shop'
import { bookingRepository, questionRepository, resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const HOUR = 60 * 60 * 1000
/** 한 번호로 한 시간에 받을 신청과, 홈페이지 전체가 한 시간에 받을 신청. */
const PER_PHONE = 5
const PER_SITE = 60

const _create: BookingAPI['create'] = (request) =>
  shopAction(async () => {
    const { barberId, serviceId, mm, styleId, day, start, minutes, price, agreed: _agreed, agreedHealth, answers, ...person } = bookingSchema.parse(request)
    const [shop, resource, questions] = await Promise.all([
      readShop(),
      resourceRepository.findById(barberId),
      questionRepository.findAll(),
    ])
    const work = workOf(shop, { serviceId, mm, styleId })
    if (!resource?.active || resource.unit !== 'time' || !work || !canDo(presentBarberInput(resource, []), work.service))
      throw new ActionError('지금은 받지 않는 예약입니다. 바버와 서비스를 다시 선택해 주세요.')
    // 시간과 값은 늘 서버에서 다시 읽는다. 손님이 본 것과 다르면 받지 않는다.
    if (work.minutes !== minutes || work.price !== price) throw new ActionError('소요 시간이나 요금이 바뀌었습니다. 예약 시간을 다시 선택해 주세요.')

    const { now, until } = bookableRange(shop)
    const sheet = day >= now.day && day < until ? (await readSheets(shop, [barberId], day, addDays(day, 1))).get(barberId)![0] : undefined
    const problem = startProblem(sheet, start, minutes, shop.booking, now)
    if (problem) throw new ActionError(problem)
    const read = readAnswers(questions, work.service, answers, agreedHealth)
    if ('error' in read) throw new ActionError(read.error)

    const since = new Date(Date.now() - HOUR)
    const [samePhone, all] = await Promise.all([
      bookingRepository.countSince(since, person.phone),
      bookingRepository.countSince(since),
    ])
    if (samePhone >= PER_PHONE || all >= PER_SITE)
      throw new ActionError('지금은 신청을 더 받을 수 없어요. 전화로 문의해 주세요.')

    // 위에서 비었는지 본 것은 안내를 위해서다. 겹침은 여기서 표의 기본 키가 막는다.
    const id = await bookingRepository.create('time', {
      ...person,
      code: bookingCode(),
      resourceId: barberId,
      startsAt: momentOf(day, start),
      endsAt: momentOf(day, start + minutes),
      people: 1,
      answers: JSON.stringify(read.answers),
      lines: JSON.stringify(lineOf(work)),
      total: work.price,
    })
    if (!id) throw new ActionError('다른 손님이 먼저 신청했습니다. 다른 예약 시간을 선택해 주세요.')
    return presentBooking((await bookingRepository.findById(id))!)
  })

export const create = createAction(_create)
