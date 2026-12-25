import type { Query } from '@comwit/state'
import type { ShopContent } from '@/services/admin/api/shop'

export type { EditedQuestion, ShopContent } from '@/services/admin/api/shop'
export type AdminShopState = { content: Query<ShopContent | null>; busy: boolean }
export type AdminShopActions = { save(content: ShopContent): Promise<void> }
