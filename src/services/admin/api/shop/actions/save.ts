'use server'

import { dayLabel, kstToday, openSpans } from '@/lib/booking'
import { shopSchema, questionsSchema } from '@/lib/shop'
import { ActionError, createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { assertUploaded, shopAction, readShop } from '@/server/shop'
import { bookingRepository, questionRepository, siteRepository } from '@/server/repository'
import type { AdminShopAPI } from '../types'

const _save: AdminShopAPI['save'] = (content) =>
  shopAction(async () => {
    await requireAdmin()
    const [shop, questions] = [shopSchema.parse(content.shop), questionsSchema.parse(content.questions)]
    assertUploaded(shop)
    // 예약이 남은 날을 모르고 쉬는 날로 바꾸지 않게 한다.
    const [before, upcoming] = await Promise.all([readShop(), bookingRepository.upcomingDays(kstToday())])
    const lost = upcoming.find((day) => openSpans(before.hours, day).length && !openSpans(shop.hours, day).length)
    if (lost) throw new ActionError(`${dayLabel(lost)}에 예약이 있어요. 예약을 옮기거나 취소한 뒤 쉬는 날로 바꿔 주세요.`)
    await siteRepository.save(shop)
    await questionRepository.saveAll(questions)
  })

export const save = createAction(_save)
