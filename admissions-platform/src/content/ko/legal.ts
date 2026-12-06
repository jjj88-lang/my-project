import type { Dictionary } from "@/content/en";
import type { DeepPartial } from "@/i18n/dictionaries";

/**
 * Only the page chrome and each document's title and summary are translated.
 * `sections` is intentionally omitted so the legal text falls back to English
 * until a lawyer has reviewed it.
 */
export const legal: DeepPartial<Dictionary["legal"]> = {
  page: {
    draftBanner: "초안입니다. 이 문서는 아직 변호사의 검토를 거치지 않았으며 최종본이 아닙니다.",
    version: "버전 {v}",
    summary: "요약",
    other: "다른 정책",
    englishOnly: "법률 문서는 현재 영어로 제공됩니다. 번역본은 법률 검토 후 제공될 예정이며, 영어 원문이 우선합니다.",
  },
  docs: {
    privacy: {
      title: "개인정보 처리방침",
      summary: "저희는 학생 멘토링에 필요한 정보만 수집하고, 광고 추적 도구를 사용하지 않으며, 개인정보를 절대 판매하지 않습니다. 만 18세 미만 학생의 계정은 부모가 관리합니다.",
    },
    terms: {
      title: "이용약관",
      summary: "저희는 교육 멘토링을 제공합니다. 학생의 작업물을 대신 작성하지 않으며, 어떤 결과도 보장할 수 없습니다. 만 18세 미만인 경우 부모 또는 보호자가 이 약관에 동의해야 합니다.",
    },
    refunds: {
      title: "취소 및 환불 정책",
      summary: "언제든지 중단하실 수 있습니다. 사용하지 않은 세션은 환불되며, 결정하기 전에 환불 금액의 계산 내용을 확인하실 수 있습니다.",
    },
    disclaimer: {
      title: "교육 서비스 고지사항",
      summary: "저희는 현재 대학에 재학 중인 학생들이 진행하는 교육 멘토링을 제공합니다. 저희는 모든 대학으로부터 독립되어 있으며, 결과를 약속할 수 없습니다.",
    },
    cookies: {
      title: "쿠키 정책",
      summary: "꼭 필요한 쿠키 두 가지만 사용하며, 그 외에는 사용하지 않습니다. 광고, 분석, 소셜 미디어 쿠키는 없습니다.",
    },
    accessibility: {
      title: "접근성 안내",
      summary: "저희는 이 사이트를 누구나 이용할 수 있기를 바랍니다. 저희가 목표로 하는 기준은 웹 콘텐츠 접근성 지침(WCAG) 2.2의 AA 등급입니다.",
    },
  },
};
