import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect, userEvent, within } from 'storybook/test'
import { sampleData } from '../../../src/lib/sample-shop'
import Reserve from '../../../src/services/app/page/reserve'

const { services, styles } = sampleData.shop
const cut = services.find((service) => service.cut) ?? services[0]
const shave = services.find((service) => service.shave) ?? services[0]
const at = (query: Record<string, string>) => ({ nextjs: { navigation: { pathname: '/reserve', query } } })
const meta = {
  id: 'app-reserve',
  title: '사용자/예약',
  component: Reserve,
  parameters: at({}),
} satisfies Meta<typeof Reserve>

export default meta
type Story = StoryObj<typeof meta>
export const Default: Story = {
  name: '빗살로 시각 고르기',
  play: async ({ canvasElement }) => {
    const comb = await within(canvasElement).findByRole('group', { name: /시각 고르기/ })
    await expect((await within(comb).findAllByRole('button', { name: /부터 .*까지/ })).length).toBeGreaterThan(0)
  },
}
export const FromStyle: Story = { name: '스타일에서 옴', parameters: at({ style: styles[0].id }) }
export const Side: Story = { name: '옆머리 길이', parameters: at({ service: cut.id, step: 'side' }) }
export const Person: Story = { name: '예약자', parameters: at({ service: cut.id, step: 'person', next: 'same' }) }
export const Shave: Story = {
  name: '면도 전에 묻기',
  parameters: at({ service: shave.id, step: 'person' }),
  play: async ({ canvasElement }) => {
    const box = within(await within(canvasElement).findByRole('region', { name: '면도 전에' }))
    await userEvent.click((await box.findAllByRole('radio'))[0])
    await expect(await box.findByText(/건강 정보를/)).toBeVisible()
  },
}
