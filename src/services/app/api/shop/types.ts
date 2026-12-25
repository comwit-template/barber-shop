import type { ShopView } from '@/lib/shop'

export interface ShopAPI {
  /** 바버숍 정보, 바버, 예약할 때 묻는 것. 모든 손님 화면이 함께 쓴다. */
  find: () => Promise<ShopView>
}
