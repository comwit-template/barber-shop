import { fn } from 'storybook/test'
import type { AdminBarberAPI } from '../../../src/services/admin/api/barber'
import { data } from './admin-data'

export const adminBarber = {
  findAll: fn<AdminBarberAPI['findAll']>(async () => structuredClone(data.barbers)),
  save: fn<AdminBarberAPI['save']>(async (id, barber) => {
    if (id) data.barbers = data.barbers.map((item) => (item.id === id ? { ...barber, id } : item))
    else data.barbers.push({ ...barber, id: `barber-${data.barbers.length}` })
  }),
  reorder: fn<AdminBarberAPI['reorder']>(async (ids) => {
    data.barbers.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }),
} satisfies AdminBarberAPI
