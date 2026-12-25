import type { Query } from '@comwit/state'
import type { ShopView } from '@/lib/shop'

export type ShopState = { view: Query<ShopView | null> }
export type ShopActions = { refresh(): Promise<void> }
