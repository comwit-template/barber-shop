import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { adminRoutes } from '../../../src/lib/admin-routes'
import AdminShop from '../../../src/services/admin/page/shop'

const meta = {
  id: 'admin-shop',
  title: '어드민/바버숍 정보',
  component: AdminShop,
  parameters: { nextjs: { navigation: { pathname: adminRoutes.shop } } },
} satisfies Meta<typeof AdminShop>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
