import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Price from '../../../src/services/app/page/price'

const meta = {
  id: 'app-price',
  title: '사용자/가격',
  component: Price,
  parameters: { nextjs: { navigation: { pathname: '/price' } } },
} satisfies Meta<typeof Price>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
