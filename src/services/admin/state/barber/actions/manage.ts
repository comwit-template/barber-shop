import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import type { BarberInput } from '@/lib/shop'
import { adminBarber } from '@/services/admin/api/barber'
import { toastError } from '../../reason'
import { barber } from '../model'
import type { AdminBarberActions } from '../types'

export const manageActions = action<AdminBarberActions>(({ state }) => {
  class ManageActions {
    private model = state(barber)

    async save(id: string | null, input: BarberInput) {
      if (this.model.busy) return false
      this.model.busy = true
      try {
        await adminBarber.save(id, input)
        await this.model.barbers.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
        return true
      } catch (error) {
        toastError(error)
        return false
      } finally {
        this.model.busy = false
      }
    }

    async reorder(ids: string[]) {
      try {
        await adminBarber.reorder(ids)
      } catch (error) {
        toastError(error)
      }
      await this.model.barbers.refetch()
    }
  }
  return new ManageActions()
})
