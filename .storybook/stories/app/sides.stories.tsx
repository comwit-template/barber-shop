import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import Sides from '../../../src/services/app/page/sides'

const meta = {
  id: 'app-sides',
  title: '사용자/옆머리 길이',
  component: Sides,
  parameters: { nextjs: { navigation: { pathname: '/sides' } } },
} satisfies Meta<typeof Sides>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = { name: '기본' }
