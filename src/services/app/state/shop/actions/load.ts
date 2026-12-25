import { action } from '@comwit/state'
import { shop } from '../model'
import type { ShopActions } from '../types'

export const loadActions = action<ShopActions>(({ state }) => {
  class LoadActions {
    private model = state(shop)
    async refresh() {
      await this.model.view.refetch()
    }
  }
  return new LoadActions()
})
