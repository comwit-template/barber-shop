'use client'

export * from './types'

import { create } from '@comwit/state'
import { saveActions } from './actions/save'
import { shop } from './model'
import type { AdminShopActions, AdminShopState } from './types'

export const useAdminShop = create<AdminShopState, AdminShopActions>(shop, { actions: [saveActions] })
