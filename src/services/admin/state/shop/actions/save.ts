import { action } from '@comwit/state'
import { toast } from '@/lib/components/ui/toast'
import { adminShop, type ShopContent } from '@/services/admin/api/shop'
import { toastError } from '../../reason'
import { shop } from '../model'
import type { AdminShopActions } from '../types'

export const saveActions = action<AdminShopActions>(({ state }) => {
  class SaveActions {
    private model = state(shop)

    async save(content: ShopContent) {
      if (this.model.busy) return
      this.model.busy = true
      try {
        await adminShop.save(content)
        await this.model.content.refetch()
        toast.success('저장했어요. 사이트에 바로 보여요.')
      } catch (error) {
        toastError(error)
      } finally {
        this.model.busy = false
      }
    }
  }
  return new SaveActions()
})
