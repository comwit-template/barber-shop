import type { BarberInput } from '@/lib/shop'

export type AdminBarber = BarberInput & { id: string }

export interface AdminBarberAPI {
  /** 숨긴 바버까지 모두, 보이는 차례대로 */
  findAll: () => Promise<AdminBarber[]>
  /** id 가 null 이면 새 바버를 맨 뒤에 만든다. */
  save: (id: string | null, barber: BarberInput) => Promise<void>
  /** 보이는 차례를 바꾼다. */
  reorder: (ids: string[]) => Promise<void>
}
