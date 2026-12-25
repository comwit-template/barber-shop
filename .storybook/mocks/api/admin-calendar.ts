import { fn } from 'storybook/test'
import { daysFrom } from '../../../src/lib/booking'
import { openRange } from '../../../src/lib/shop'
import type { AdminCalendarAPI } from '../../../src/services/admin/api/calendar'
import { data, sheetOf } from './admin-data'

export const adminCalendar = {
  find: fn<AdminCalendarAPI['find']>(async (from, to) => ({
    now: data.now,
    ...openRange(data.shop.shop),
    barbers: data.barbers.map((barber) => ({ id: barber.id, name: barber.name, active: barber.active, days: daysFrom(from, to).map((day) => sheetOf(barber, day)) })),
  })),
  block: fn<AdminCalendarAPI['block']>(async ({ days, ...block }) => {
    data.blocks.push(...days.map((day) => ({ ...block, day, id: `${block.barberId}${day}${block.from}` })))
  }),
  unblock: fn<AdminCalendarAPI['unblock']>(async (ids) => {
    data.blocks = data.blocks.filter(({ id }) => !ids.includes(id))
  }),
} satisfies AdminCalendarAPI
