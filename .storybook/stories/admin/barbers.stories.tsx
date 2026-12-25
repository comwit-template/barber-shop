import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminBarbers from '../../../src/services/admin/page/barbers'

const meta = {
  id: 'admin-barbers',
  title: '어드민/바버와 시간표',
  component: AdminBarbers,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.barbers } } },
} satisfies Meta<typeof AdminBarbers>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
export const Editing: Story = {
  name: '고치기',
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const [first] = await canvas.findAllByRole('button', { name: / 고치기$/ })
    await userEvent.click(first)
    await expect(await within(document.body).findByRole('dialog')).toBeVisible()
  },
}
