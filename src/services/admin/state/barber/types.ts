import type { Query } from '@comwit/state'
import type { BarberInput } from '@/lib/shop'
import type { AdminBarber } from '@/services/admin/api/barber'

export type { AdminBarber } from '@/services/admin/api/barber'
export type AdminBarberState = { barbers: Query<AdminBarber[]>; busy: boolean }
export type AdminBarberActions = {
  /** 저장하면 true. 실패하면 까닭을 알리고 false. */
  save(id: string | null, barber: BarberInput): Promise<boolean>
  reorder(ids: string[]): Promise<void>
}
