'use client'

export * from './types'

import { create } from '@comwit/state'
import { manageActions } from './actions/manage'
import { barber } from './model'
import type { AdminBarberActions, AdminBarberState } from './types'

export const useAdminBarber = create<AdminBarberState, AdminBarberActions>(barber, { actions: [manageActions] })
