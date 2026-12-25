/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "파인투스",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 바버숍 정보를 따른다. */
  wordmark: "FINE TOOTH",
  title: "파인투스 FINE TOOTH | 바버숍 예약",
  description: "빗살 하나가 30분이에요. 바버를 고르고 남아 있는 빗살을 누르면 컷과 면도 시간이 잡히고, 3주 뒤 같은 시각까지 이어서 예약할 수 있어요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
