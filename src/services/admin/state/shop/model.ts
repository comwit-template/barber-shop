import { model, query } from '@comwit/state'
import { adminShop, type ShopContent } from '@/services/admin/api/shop'
import type { AdminShopState } from './types'

export const shop = model<AdminShopState>({
  content: query<ShopContent | null>({ initialData: null, queryFn: () => adminShop.find() }),
  busy: false,
})
