import { model, query } from '@comwit/state'
import type { ShopView } from '@/lib/shop'
import { shopApi } from '../source'
import type { ShopState } from './types'

export const shop = model<ShopState>({
  view: query<ShopView | null>({ initialData: null, queryFn: () => shopApi.find() }),
})
