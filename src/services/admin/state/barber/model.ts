import { model, query } from '@comwit/state'
import { adminBarber, type AdminBarber } from '@/services/admin/api/barber'
import type { AdminBarberState } from './types'

export const barber = model<AdminBarberState>({
  barbers: query<AdminBarber[]>({ initialData: [], queryFn: () => adminBarber.findAll() }),
  busy: false,
})
