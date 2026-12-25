'use server'

import { dayLabel, kstToday, workSpans } from '@/lib/booking'
import { barberSchema } from '@/lib/shop'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, shopAction, readShop, recordId, toResource } from '@/server/shop'
import { bookingRepository, resourceRepository } from '@/server/repository'
import type { AdminBarberAPI } from '../types'

const _save: AdminBarberAPI['save'] = (id, barber) =>
  shopAction(async () => {
    await requireAdmin()
    const parsed = barberSchema.parse(barber)
    assertUploaded(parsed)
    const { input, rates } = toResource(parsed)
    if (id === null) {
      await resourceRepository.create(input, rates)
      return
    }
    const barberId = recordId.parse(id)
    const upcoming = await bookingRepository.upcomingDays(kstToday(), barberId)
    if (!parsed.active && upcoming.length)
      throw new ActionError('남은 예약이 있는 바버이에요. 예약을 마치거나 취소한 뒤 숨겨 주세요.')
    if (upcoming.length) {
      const { hours } = await readShop()
      const before = (await resourceRepository.findRates([barberId])).get(barberId)!
      const lost = upcoming.find((day) => workSpans(hours, before, day).length && !workSpans(hours, rates, day).length)
      if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    }
    if (!(await resourceRepository.update(barberId, input, rates))) throw new ActionError('바버를 찾지 못했어요.')
  })

export const save = createAction(_save)
