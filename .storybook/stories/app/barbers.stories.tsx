import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Barbers from '../../../src/services/app/page/barbers'

const meta = {
  id: 'app-barbers',
  title: '사용자/바버',
  component: Barbers,
  parameters: { nextjs: { navigation: { pathname: '/barbers' } } },
} satisfies Meta<typeof Barbers>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
