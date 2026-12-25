'use server'

import { z } from 'zod'
import { createAction } from '@/lib/utils'
import { requireAdmin } from '@/server/auth'
import { shopAction, recordId } from '@/server/shop'
import { slotRepository } from '@/server/repository'
import type { AdminCalendarAPI } from '../types'

const _unblock: AdminCalendarAPI['unblock'] = (ids) =>
  shopAction(async () => {
    await requireAdmin()
    await slotRepository.unblock(z.array(recordId).min(1).max(100).parse(ids))
  })

export const unblock = createAction(_unblock)
