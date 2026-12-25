'use server'

import { createAction } from '@/lib/utils'
import { bookableRange, shopAction, publicSheets, readShop, readSheets } from '@/server/shop'
import { resourceRepository } from '@/server/repository'
import type { BookingAPI } from '../types'

const _calendar: BookingAPI['calendar'] = () =>
  shopAction(async () => {
    const [shop, barbers] = await Promise.all([readShop(), resourceRepository.findAll({ active: true })])
    const { now, until } = bookableRange(shop)
    const sheets = await readSheets(shop, barbers.map(({ id }) => id), now.day, until)
    return { now, barbers: Object.fromEntries([...sheets].map(([id, list]) => [id, publicSheets(list)])) }
  })

export const calendar = createAction(_calendar)
