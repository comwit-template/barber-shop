'use server'

import { createAction } from '@/lib/utils'
import { questionRepository, resourceRepository } from '@/server/repository'
import { presentBarber, readShop, shopAction } from '@/server/shop'
import type { ShopAPI } from '../types'

const _find: ShopAPI['find'] = () =>
  shopAction(async () => {
    const [shop, rows, questions] = await Promise.all([
      readShop(),
      resourceRepository.findAll({ active: true }),
      questionRepository.findAll(),
    ])
    const rates = await resourceRepository.findRates(rows.map(({ id }) => id))
    return { shop, barbers: rows.map((row) => presentBarber(row, rates.get(row.id)!)), questions }
  })

export const find = createAction(_find)
