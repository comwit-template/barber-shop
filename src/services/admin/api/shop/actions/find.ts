'use server'

import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { questionRepository } from '@/server/repository'
import { readShop, shopAction } from '@/server/shop'
import type { AdminShopAPI } from '../types'

const _find: AdminShopAPI['find'] = () =>
  shopAction(async () => {
    await requireAdmin()
    const [shop, questions] = await Promise.all([readShop(), questionRepository.findAll()])
    return { shop, questions }
  })

export const find = createAction(_find)
