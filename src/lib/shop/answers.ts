import type { Booking, Question, Service } from './types'

/** 고른 일에 맞는 질문. 면도 전에 묻는 것은 면도를 할 때만 나온다. */
export const questionsFor = (questions: Question[], service: Pick<Service, 'shave'>): Question[] =>
  questions.filter(({ shave }) => !shave || service.shave)

/**
 * 답을 질문 글과 함께 묶는다. 질문이 나중에 바뀌어도 예약에는 그때 물은 말이 남는다.
 * 면도 전에 묻는 상처, 피부, 약에 답했으면 건강 정보에 따로 동의해야 한다.
 */
export function readAnswers(
  asked: Question[],
  service: Pick<Service, 'shave'>,
  answers: Record<string, string>,
  agreedHealth: boolean,
): { error: string } | { answers: Booking['answers'] } {
  const questions = questionsFor(asked, service)
  const read: Booking['answers'] = []
  if (!agreedHealth && questions.some(({ id, shave }) => shave && answers[id]?.trim())) return { error: '면도 전에 답한 내용을 쓰는 데 동의하거나 답을 비워 주세요.' }
  for (const { id, label, kind, options, required } of questions) {
    const value = answers[id]?.trim() ?? ''
    if (!value) {
      if (required) return { error: `‘${label}’에 답해 주세요.` }
      continue
    }
    if (kind === 'choice' && !options.includes(value)) return { error: `‘${label}’을 다시 골라 주세요.` }
    read.push({ label, value })
  }
  return { answers: read }
}

const LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'
/** 예약번호. 헷갈리는 0·O·1·I 를 뺀 여덟 글자. 32개라 치우침 없이 고른다. */
export function bookingCode(): string {
  const picked = [...crypto.getRandomValues(new Uint8Array(8))].map((byte) => LETTERS[byte % 32]).join('')
  return `${picked.slice(0, 4)}-${picked.slice(4)}`
}
/** 적어 준 예약번호를 저장한 모양으로 바꾼다. */
export function readCode(value: string): string {
  const letters = value.toUpperCase().replaceAll(/[^0-9A-Z]/g, '').slice(0, 8)
  return letters.length > 4 ? `${letters.slice(0, 4)}-${letters.slice(4)}` : letters
}
