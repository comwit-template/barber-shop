'use client'

export * from './types'

import { create } from '@comwit/state'
import { loadActions } from './actions/load'
import { shop } from './model'
import type { ShopActions, ShopState } from './types'

export const useShop = create<ShopState, ShopActions>(shop, { actions: [loadActions] })
