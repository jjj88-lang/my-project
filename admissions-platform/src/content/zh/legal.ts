import type { Dictionary } from "@/content/en";
import type { DeepPartial } from "@/i18n/dictionaries";

/**
 * Only the page chrome and each document's title and summary are translated.
 * `sections` is left out on purpose: the legal text stays in English (falling
 * back through the dictionary merge) until a lawyer has reviewed it.
 */
export const legal: DeepPartial<Dictionary["legal"]> = {
  page: {
    draftBanner: "草稿。本文件尚未经律师审阅，并非最终版本。",
    version: "版本 {v}",
    summary: "简要说明",
    other: "其他政策",
    englishOnly: "法律文件目前以英文提供。译文将在法律审阅之后提供；以英文文本为准。",
  },
  docs: {
    privacy: {
      title: "隐私政策",
      summary: "我们只收集辅导学生所需的信息，不使用广告追踪器，也绝不出售个人信息。18 岁以下学生的账号由家长管理。",
    },
    terms: {
      title: "服务条款",
      summary: "我们提供的是教育辅导。我们不替学生写他们自己应完成的内容，也无法保证任何结果；未满 18 岁者须由家长或监护人同意本条款。",
    },
    refunds: {
      title: "取消与退款政策",
      summary: "您可以随时停止。尚未使用的辅导可以退款，而且您在做决定之前就能看到退款的计算方式。",
    },
    disclaimer: {
      title: "教育服务免责声明",
      summary: "我们提供由在读大学生开展的教育辅导。我们独立于任何高校，也无法承诺结果。",
    },
    cookies: {
      title: "Cookie 政策",
      summary: "我们只使用两个严格必要的 Cookie，除此之外没有别的。没有广告、分析或社交媒体 Cookie。",
    },
    accessibility: {
      title: "无障碍声明",
      summary: "我们希望每个人都能顺利使用本网站。我们的目标是达到《Web 内容无障碍指南》（WCAG）2.2 的 AA 级。",
    },
  },
};
