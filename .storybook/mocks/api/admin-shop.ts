import { fn } from 'storybook/test'
import type { AdminShopAPI } from '../../../src/services/admin/api/shop'
import { data } from './admin-data'

export const adminShop = {
  find: fn<AdminShopAPI['find']>(async () => structuredClone(data.shop)),
  save: fn<AdminShopAPI['save']>(async (content) => {
    data.shop = structuredClone(content)
  }),
} satisfies AdminShopAPI
