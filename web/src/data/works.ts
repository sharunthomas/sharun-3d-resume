// 作品集数据（英文；zh 键复用同一份数据，保持模板的 lang 结构可用）。
// 纯数据驱动：增删板块 / 作品只改本文件，Works.tsx 仅负责渲染。
//
// 板块字段：
//   id        唯一标识（用于 framer layoutId 共享元素动画）
//   no        编号 '01'…'04'
//   title     板块标题
//   tagline   索引行右侧一句话
//   items[]   扁平作品列表：{ name, meta?, tags?, link? }
//             点击 item 弹出全屏详情，可补充可选媒体/文案字段：
//             { image?, video?, year?, desc? }（缺省时媒体用占位、简介回退 meta/标签）
//   groups[]  分组作品（与 items 二选一）：{ heading, items: string[] }
//   awards[]  奖项 chip（可选）
//   footer    底部技术/备注一行（可选）

export interface WorkListItem {
  name: string
  meta?: string
  tags?: string[]
  link?: string
  slug?: string
}

export interface WorkGroup {
  heading: string
  items: string[]
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items?: WorkListItem[]
  groups?: WorkGroup[]
  awards?: string[]
  footer?: string
}

export interface WorksLang {
  title: string
  closeLabel: string
  openLabel: string
  hint: string
  awardsLabel: string
  visitLabel: string
  detailPlaceholder: string
  phImageLabel: string
  phButtonLabel: string
  countLabel: (n: number) => string
  sections: WorkSection[]
}

const WORKS_EN: WorksLang = {
  title: 'Selected work',
  closeLabel: 'Back',
  openLabel: 'Open',
  hint: 'Keep scrolling',
  awardsLabel: 'Stack',
  visitLabel: 'Visit',
  detailPlaceholder:
    'A longer write-up of this project is on the way — the problem, the architecture, and what I would do differently. Ask me about it in the meantime.',
  phImageLabel: 'Screenshots coming soon',
  phButtonLabel: 'Link',
  countLabel: (n) => `${n} projects`,
  sections: [
    {
      id: 'platform',
      no: '01',
      title: 'Booking & Configuration',
      tagline: 'MSC Cruises · 2025 – Now',
      items: [
        {
          name: 'Booking platform',
          meta: 'Spring Boot microservices',
          tags: ['Java', 'PostgreSQL'],
        },
        {
          name: 'Inventory management',
          meta: 'Cross-service consistency',
          tags: ['Root-cause analysis'],
        },
        {
          name: 'Configuration tooling',
          meta: 'Legacy 4GL integration',
          tags: ['Spring MVC', 'PostgreSQL'],
        },
        {
          name: 'Production problem solving',
          meta: 'Core team member',
          tags: ['Defect triage'],
        },
      ],
      footer: 'Enterprise applications supporting the core booking, inventory and configuration platforms.',
    },
    {
      id: 'messaging',
      no: '02',
      title: 'Messaging & Security',
      tagline: 'Expedia UMP · 2024 – 2025',
      items: [
        {
          name: 'Unified Messaging Platform',
          meta: 'Email · SMS · push',
          tags: ['Java', 'Spring Boot'],
        },
        {
          name: 'Security remediation programme',
          meta: 'Vulnerability assessment and fixes across legacy services',
          tags: ['Hardening'],
        },
        {
          name: 'Legacy decommissioning',
          meta: 'Service and AWS resource retirement',
          tags: ['AWS', 'Migration'],
        },
      ],
      footer: 'Centralised outbound-communications platform shared across Expedia teams.',
    },
    {
      id: 'care',
      no: '03',
      title: 'Care & Clinical Data',
      tagline: 'NeedStreet · Travancore Analytics',
      items: [
        {
          name: 'Virtual Medical Practice',
          meta: 'Online consultations and remote patient monitoring',
          tags: ['Spring Boot', 'MySQL', 'JOOQ'],
        },
        {
          name: 'Clinical data validating tool',
          meta: 'Validation for NDA / PMDA submissions',
          tags: ['Java', 'Angular'],
        },
        {
          name: 'Clinical data scraper',
          meta: 'Trial-registry aggregation to Excel / CSV',
          tags: ['Hibernate', 'Gradle'],
        },
        {
          name: 'Clinical data analyser',
          meta: 'Drug comparison and analysis',
          tags: ['REST APIs'],
        },
      ],
      footer: 'Healthcare and life-sciences tooling, from patient-facing care to regulatory data.',
    },
    {
      id: 'enterprise',
      no: '04',
      title: 'Enterprise Systems',
      tagline: 'Travancore Analytics · 2017 – 2020',
      items: [
        {
          name: 'Recruitment management system',
          meta: 'Assessment, interview and hiring workflow',
          tags: ['Angular', 'Spring Boot'],
        },
        {
          name: 'Logistics platform',
          meta: 'Freight booking, quotes, rate cards, claims',
          tags: ['Angular 8', 'ASP.NET'],
        },
        {
          name: 'Consignment tracking',
          meta: 'Replaced enterprise scanning hardware',
          tags: ['Android', 'Java'],
        },
        {
          name: 'Central authentication service',
          meta: 'Shared OAuth / JWT auth for Java applications',
          tags: ['OAuth 2.0'],
        },
        {
          name: 'WebSocket chat',
          meta: 'Real-time messaging for in-house apps',
          tags: ['WebSockets'],
        },
        {
          name: 'White-label eCommerce',
          meta: 'Multi-tenant storefront platform',
          tags: ['Java', 'Spring'],
        },
      ],
      footer: 'Internal platforms and shared infrastructure built as part of a product engineering team.',
    },
  ],
}

export const WORKS: Record<'zh' | 'en', WorksLang> = {
  en: WORKS_EN,
  zh: WORKS_EN,
}

// 板块配图（横向画廊每张卡片左侧的整高封面）。放到 public/works/covers/ 下。
// 缺图时左栏用大编号渐变占位，放入图片后自动点亮。
// 目前没有可用截图，全部留空 → 显示编号占位。
export const SECTION_COVERS: Record<string, string> = {}

// 统计一个板块的作品数（items 或 groups 求和），用于索引行 hover 显示
export function sectionCount(section: WorkSection): number {
  if (section.items) return section.items.length
  if (section.groups) return section.groups.reduce((n, g) => n + g.items.length, 0)
  return 0
}
