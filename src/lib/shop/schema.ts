import { z } from 'zod'
import { isDay } from '@/lib/booking/day'
import { formatPhone, isPhone } from '@/lib/booking/phone'

/**
 * 화면, 관리자 입력, DB, 견본이 함께 쓰는 내용의 모양과 입력 한도.
 * 새 칸은 여기에 먼저 더하고 관리자 입력 화면과 견본(`src/lib/sample-shop`)을 함께 고친다.
 */
const text = (max: number, name: string) =>
  z.string().trim().min(1, `${name} 칸을 채워 주세요.`).max(max, `${name} 칸은 ${max}자까지 쓸 수 있어요.`)
const optional = (max: number) => z.string().trim().max(max, `${max}자까지 쓸 수 있어요.`)
const link = z
  .string()
  .trim()
  .max(500)
  .refine((value) => !value || value.startsWith('https://'), 'https:// 로 시작하는 주소를 넣어 주세요.')
/** 하루 안의 시각. 0시부터 센 분이고 10분 단위다. DB 의 한 칸이 10분이라 그보다 잘게 쓰지 않는다. */
const minute = z.number().int().min(0).max(1440).multipleOf(10, '시각은 10분 단위로 정해 주세요.')
const itemId = z.string().min(1).max(40)
const weeks = z.number().int('몇 주 뒤인지 숫자로 적어 주세요.').min(1, '한 주부터 정할 수 있어요.').max(12, '열두 주까지 정할 수 있어요.')
const millimetre = z.number().int('길이는 mm 단위 숫자로 적어 주세요.').min(0).max(50, '길이는 50mm까지 적을 수 있어요.')

/** 사진 한 장. 자리마다 비율이 정해져 있으므로 새 사진도 견본과 같은 비율로 준비한다. */
export const imageSchema = z.object({
  url: z.string().min(1).max(500),
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  thumb: z.string().max(500).optional(),
})
const guides = (max: number) => z.array(z.object({ title: text(30, '제목'), text: text(300, '내용') })).max(max)

/** 하는 일 하나. 한 번에 하나만 고르므로 둘을 함께 하는 것도 한 줄로 적는다. */
export const serviceSchema = z.object({
  id: itemId,
  name: text(20, '이름'),
  line: optional(60),
  /** 감기, 말리기, 자리 정리까지 모두 넣은 시간. 빗살 간격으로 나누어떨어져야 한다. */
  minutes: z.number().int().min(10, '걸리는 시간은 10분부터 정할 수 있어요.').max(300, '걸리는 시간은 300분까지 정할 수 있어요.'),
  price: z.number().int('값은 원 단위로 적어 주세요.').min(0, '값은 0원부터 적을 수 있어요.').max(10_000_000, '값이 너무 커요.'),
  /** 머리를 자르면 옆머리 길이를 묻는다. */
  cut: z.boolean(),
  /** 면도를 하면 상처와 약을 묻는다. */
  shave: z.boolean(),
})
/** 옆머리 길이 하나. 다시 오기 좋은 주기가 길이마다 다르다. */
export const sideSchema = z.object({
  mm: millimetre,
  line: text(60, '한 줄 설명'),
  weeks,
  /** 같은 사람, 같은 빛, 같은 자리에서 길이만 바꾼 옆모습. 정사각형 */
  image: imageSchema,
})
export const styleSchema = z.object({
  id: itemId.regex(/^[a-z0-9-]+$/, '스타일 주소는 영어 소문자와 숫자로 적어 주세요.'),
  name: text(20, '스타일 이름'),
  line: text(80, '한 줄 설명'),
  /** 이 머리에 맞는 옆머리 길이 */
  mm: millimetre,
  /** 집에서 말리고 만지는 법 */
  care: optional(200),
  /** 세로 4:5 */
  image: imageSchema,
})

const weekHour = z
  .object({ open: z.boolean(), opensAt: minute, closesAt: minute, lunch: z.boolean() })
  .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '닫는 시각은 여는 시각보다 뒤여야 해요.')

/** 한 시간을 고르게 나누는 간격만 쓴다. */
export const STEPS = [10, 20, 30, 60] as const

/** 바버숍 정보와 화면의 글. 한 벌만 있어서 JSON 하나로 저장한다. */
export const shopSchema = z
  .object({
    /** 빗등에 금박으로 새기는 영어 이름 */
    name: text(16, '영어 이름'),
    koreanName: text(20, '한글 이름'),
    /** 빗 아래에 까는 천. 넓은 화면은 가로 16:9, 휴대폰은 세로 9:16 */
    cloth: z.object({ image: imageSchema, mobileImage: imageSchema }),
    services: z.array(serviceSchema).min(1, '하는 일을 하나 넘게 적어 주세요.').max(6, '하는 일은 여섯 가지까지 넣을 수 있어요.'),
    /** 가격표 아래에 적는 말 */
    priceNote: optional(200),
    sides: z.array(sideSchema).min(1, '옆머리 길이를 하나 넘게 적어 주세요.').max(8, '옆머리 길이는 여덟 가지까지 넣을 수 있어요.'),
    styles: z.array(styleSchema).min(1, '스타일을 하나 넘게 적어 주세요.').max(40, '스타일은 마흔 개까지 넣을 수 있어요.'),
    /** 바버가 쓰는 도구. 정사각형 */
    tools: z.array(z.object({ name: text(20, '이름'), text: optional(120), image: imageSchema })).max(6, '도구는 여섯 개까지 넣을 수 있어요.'),
    /** 공간 사진. 모두 가로 3:2 이고 첫 장이 들어오는 문이다. */
    space: z.array(z.object({ name: text(20, '이름'), text: optional(120), image: imageSchema })).min(1, '공간 사진을 하나 넘게 넣어 주세요.').max(8, '공간 사진은 여덟 장까지 넣을 수 있어요.'),
    hours: z
      .object({
        week: z.array(weekHour).length(7),
        lunch: z.object({ from: minute, to: minute }),
        closures: z
          .array(
            z.object({
              day: z.string().refine((value) => isDay(value) || isDay(`2028-${value}`), '쉬는 날을 12-25 나 2027-02-08 처럼 적어 주세요.'),
              name: text(20, '쉬는 까닭'),
            }),
          )
          .max(80),
      })
      .refine(({ lunch }) => lunch.from < lunch.to, '점심이 끝나는 시각은 시작보다 뒤여야 해요.'),
    booking: z.object({
      step: z.number().refine((value) => STEPS.some((step) => step === value), '빗살 간격은 10, 20, 30, 60분 가운데에서 골라 주세요.'),
      lead: z.number().int().min(0).max(2880, '이틀 전까지 정할 수 있어요.'),
      months: z.number().int().min(1, '한 달부터 정할 수 있어요.').max(6, '여섯 달까지 정할 수 있어요.'),
      /** 옆머리 길이를 고르지 않았을 때 다시 오기를 권하는 주기 */
      weeks,
    }),
    /** 취소와 지각 기준. 예약하는 화면과 예약 확인에 나온다. */
    cancelNote: optional(200),
    guides: guides(8),
    location: z.object({ address: text(100, '주소'), mapUrl: link, guides: guides(6) }),
    contact: z.object({
      phone: text(20, '전화'),
      email: optional(80),
      owner: optional(20),
      businessNumber: optional(20),
      /** 이용사 면허와 영업신고. 비우면 나오지 않는다. */
      license: optional(40),
      permit: optional(40),
      instagram: link,
    }),
  })
  .superRefine(({ services, sides, styles, booking }, context) => {
    const issue = (path: string, message: string) => context.addIssue({ code: 'custom', path: [path], message })
    const twice = (list: unknown[]) => new Set(list).size !== list.length
    if (twice(services.map(({ id }) => id))) issue('services', '같은 일이 두 번 들어 있어요.')
    if (twice(sides.map(({ mm }) => mm))) issue('sides', '같은 옆머리 길이가 두 번 들어 있어요.')
    if (twice(styles.map(({ id }) => id))) issue('styles', '주소가 같은 스타일이 있어요. 하나를 바꿔 주세요.')
    for (const { name, minutes } of services)
      if (minutes % booking.step) issue('services', `‘${name}’의 시간을 ${booking.step}분으로 나누어떨어지게 정해 주세요. 빗살 하나가 ${booking.step}분이에요.`)
    for (const { name, mm } of styles)
      if (!sides.some((side) => side.mm === mm)) issue('styles', `‘${name}’에 지운 옆머리 길이가 남아 있어요. 다시 골라 주세요.`)
  })

/** 바버 한 명. 일하는 시간은 표의 칸으로, 소개와 사진은 JSON 으로 저장한다. */
export const barberSchema = z.object({
  name: text(20, '이름'),
  role: text(20, '직함'),
  line: text(60, '한 줄 소개'),
  intro: text(300, '소개'),
  /** 세로 3:4 */
  photo: imageSchema.nullable(),
  serviceIds: z.array(itemId).min(1, '하는 일을 하나 넘게 골라 주세요.').max(40),
  /** 일요일부터 토요일까지 일하는 시간. 바버숍이 쉬는 날은 바버숍 정보에서 저절로 뺀다. */
  week: z
    .array(
      z
        .object({ open: z.boolean(), opensAt: minute, closesAt: minute })
        .refine((hour) => !hour.open || hour.opensAt < hour.closesAt, '끝나는 시각은 시작보다 뒤여야 해요.'),
    )
    .length(7),
  active: z.boolean(),
})

/**
 * 예약할 때 더 묻는 것. shave 면 면도를 고른 분에게만 묻는다.
 * 면도 전에 묻는 상처와 약은 건강 정보라서 꼭 답하게 할 수 없고, 답하면 따로 동의를 받는다.
 */
export const questionSchema = z
  .object({
    label: text(40, '질문'),
    kind: z.enum(['choice', 'text']),
    options: z.array(text(30, '고를 것')).max(10),
    required: z.boolean(),
    shave: z.boolean(),
  })
  .refine((value) => value.kind === 'text' || value.options.length > 1, { path: ['options'], error: '고를 것을 둘 넘게 적어 주세요.' })
  .refine((value) => !(value.shave && value.required), { path: ['required'], error: '면도 전에 묻는 것은 건너뛸 수 있어야 해요. ‘꼭 답하기’를 꺼 주세요.' })
export const questionsSchema = z.array(questionSchema.and(z.object({ id: z.string().max(60).nullable() }))).max(8)

export const BOOKING_STATUS = { requested: '신청', confirmed: '확정', cancelled: '취소', done: '다녀감' } as const
export const bookingStatus = z.enum(['requested', 'confirmed', 'cancelled', 'done'])

export const phoneSchema = z.string().transform(formatPhone).refine(isPhone, '전화번호를 확인해 주세요.')

export const bookingSchema = z.object({
  barberId: z.string().min(1).max(60),
  serviceId: itemId,
  /** 옆머리 길이. null 이면 가서 정한다. */
  mm: millimetre.nullable(),
  /** 사진으로 고른 머리 */
  styleId: itemId.nullable(),
  day: z.string().refine(isDay, '날짜를 골라 주세요.'),
  /** 시작하는 시각(0시부터 분) */
  start: minute,
  name: text(20, '이름'),
  phone: phoneSchema,
  memo: optional(300),
  answers: z.record(z.string().max(60), z.string().trim().max(200)),
  /** 손님이 본 시간과 값. 그 사이 바뀌었으면 받지 않고 다시 보여 준다. */
  minutes: z.number().int(),
  price: z.number().int(),
  agreed: z.literal(true, '개인정보 수집과 이용에 동의해 주세요.'),
  /** 면도 전에 묻는 것에 답했을 때만 필요하다. */
  agreedHealth: z.boolean(),
})
/** 관리자가 바꿀 수 있는 상태. 첫 번째가 다음에 할 일이다. */
export const STATUS_MOVES: Record<keyof typeof BOOKING_STATUS, (keyof typeof BOOKING_STATUS)[]> = {
  requested: ['confirmed', 'cancelled'],
  confirmed: ['done', 'cancelled'],
  done: ['confirmed'],
  cancelled: ['requested'],
}
