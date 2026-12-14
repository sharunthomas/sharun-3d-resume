import { motion } from 'framer-motion'
import { CONTACT_ICONS, type ContactId } from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'

const BASE = import.meta.env.BASE_URL

interface ContactLink {
  id: ContactId
  label: string
  href: string
}

const CONTACTS: ContactLink[] = [
  { id: 'mail', label: 'sharunthomas94@gmail.com', href: 'mailto:sharunthomas94@gmail.com' },
  { id: 'phone', label: '+91 86062 75934', href: 'tel:+918606275934' },
  { id: 'linkedin', label: 'linkedin.com/in/sharuntho', href: 'https://www.linkedin.com/in/sharuntho' },
  { id: 'github', label: 'github.com/sharunthomas', href: 'https://github.com/sharunthomas' },
]

// 履历数据（英文；zh 键复用同一份，保持模板的 lang 结构可用）
interface ResumeEntry {
  period: string
  place: string
  role?: string
  points?: string[]
  tech?: string
}

const ENTRIES: ResumeEntry[] = [
  {
    period: 'Jul 2025 – Now',
    place: 'MSC Cruises · Booking & Configuration',
    role: 'IBS Software Services · Lead Solution Engineer · Trivandrum',
    points: [
      'Lead solution engineer across several MSC booking, inventory and configuration applications — Spring Boot microservices alongside legacy Spring MVC systems.',
      'Core member of the production problem-solving team; run root-cause analysis on cross-service data inconsistencies and pre-production defects.',
      'Build configuration tooling integrated with legacy 4GL systems, and support the PostgreSQL analysis behind each fix.',
    ],
    tech: 'Java 7/8 · Spring Boot · Spring MVC · PostgreSQL · 4GL',
  },
  {
    period: 'Jul 2024 – Apr 2025',
    place: 'Expedia UMP · Unified Messaging Platform',
    role: 'IBS Software Services · Expedia Group account · Trivandrum',
    points: [
      'Led assessment and remediation of security vulnerabilities across the legacy services powering outbound email, SMS and push.',
      'Upgraded and hardened applications to improve stability and performance, and worked with Expedia teams to clear technical debt.',
      'Drove deprecation of multiple legacy services and their AWS resources, with a clean handover for dependent internal teams.',
    ],
    tech: 'Java · Spring Boot · Node.js · AWS',
  },
  {
    period: 'May 2020 – Jun 2024',
    place: 'Virtual Medical Practice',
    role: 'NeedStreet Web Technologies · Trivandrum',
    points: [
      'Backend for a virtual-care platform that lets providers run secure online consultations, remote patient monitoring and practice management.',
      'Built and maintained Java / Spring Boot services with Hibernate and JOOQ over MySQL, including the data model behind patient engagement.',
    ],
    tech: 'Java · Spring Boot · Hibernate · JOOQ · MySQL · AWS',
  },
  {
    period: 'Oct 2017 – May 2020',
    place: 'Travancore Analytics',
    role: 'Software Engineer · Trivandrum',
    points: [
      'Built clinical and enterprise tooling: a data validation tool for pharmaco/CRO submissions, a trial-registry scraper, a drug comparison analyser and a recruitment management system.',
      'Shipped a logistics platform (freight booking, quotes, rate cards, claims) as both Angular front-end and backend developer.',
    ],
    tech: 'Java · Spring Boot · Angular · MySQL · Gradle / Maven',
  },
  {
    period: 'Aug 2013 – Jun 2017',
    place: 'TKM College of Engineering, Kollam',
    role: 'B.Tech, Electronics & Communication Engineering · CGPA 8.1',
  },
]

const TOOLKIT: { heading: string; tone: string; items: string[] }[] = [
  {
    heading: 'Languages & frameworks',
    tone: 'amber',
    items: ['Java', 'Spring Boot', 'Spring MVC', 'Hibernate', 'JOOQ', 'TypeScript', 'JavaScript', 'Angular', 'Node.js'],
  },
  {
    heading: 'Architecture',
    tone: 'cyan',
    items: ['Microservices', 'REST APIs', 'OAuth 2.0 / JWT', 'WebSockets', 'RabbitMQ', 'Distributed tracing'],
  },
  {
    heading: 'Data',
    tone: 'mint',
    items: ['MySQL', 'PostgreSQL', 'Elasticsearch', 'Schema design', 'SQL tuning'],
  },
  {
    heading: 'Platform & ops',
    tone: 'rose',
    items: ['AWS', 'Jenkins', 'Git', 'SVN', 'Jira', 'Linux / Ubuntu', 'Agile delivery'],
  },
]

const FACTS: { heading: string; tone: string; items: string[] }[] = [
  { heading: 'Languages', tone: 'violet', items: ['English', 'Malayalam', 'Hindi', 'Tamil'] },
  { heading: 'Off the clock', tone: 'amber', items: ['Basketball', 'Gym', 'Films & series'] },
]

// 履历条目依次对应 glb 里的聚焦锚点（相机停靠点），顺序须与 entries 一致。
// 名单是唯一真源，见 data/focusPoints.ts（Scene.tsx 也从那里取）。
const POINT_ORDER = FOCUS_POINTS

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={POINT_ORDER[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      {/* tl-body 包住文字内容（点保持在外做时间轴标记）：移动端可给它加卡片衬底，
          且它紧贴内容高度，不含 tl-entry 用于排布的大 padding。 */}
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.tech && (
          <motion.div className="tl-tech" variants={itemV}>
            {entry.tech}
          </motion.div>
        )}
      </div>
    </motion.div>
  )
}

function Profile() {
  return (
    <motion.div
      className="profile"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.8, ease: EASE }}
    >
      <div className="profile-grid">
        {TOOLKIT.map((g) => (
          <div className={`profile-block tone-${g.tone}`} key={g.heading}>
            <h4 className="profile-heading">{g.heading}</h4>
            <ul className="tag-list">
              {g.items.map((it) => (
                <li className="tag" key={it}>
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
        {FACTS.map((g) => (
          <div className={`profile-block tone-${g.tone}`} key={g.heading}>
            <h4 className="profile-heading">{g.heading}</h4>
            <ul className="tag-list">
              {g.items.map((it) => (
                <li className="tag" key={it}>
                  {it}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="profile-cta">
        <a className="resume-download" href={`${BASE}resume/Sharun_Thomas_Resume.pdf`} download>
          Download résumé <span aria-hidden="true">↓</span>
        </a>
        <ul className="contact-links">
          {CONTACTS.map((c) => {
            const Icon = CONTACT_ICONS[c.id]
            return (
              <li key={c.id}>
                <a
                  className="contact-link"
                  href={c.href}
                  target={c.href.startsWith('http') ? '_blank' : undefined}
                  rel={c.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                >
                  <Icon aria-hidden="true" />
                  <span>{c.label}</span>
                </a>
              </li>
            )
          })}
        </ul>
      </div>

      <p className="profile-note">
        Based in Trivandrum, Kerala, India · Open to lead / senior backend roles
        <span className="profile-credit">
          3D avatar generated with{' '}
          <a href="https://avaturn.me" target="_blank" rel="noopener noreferrer">
            Avaturn
          </a>
        </span>
      </p>
    </motion.div>
  )
}

export default function Resume({ lang }: { lang: 'en' | 'zh' }) {
  return (
    <section className="resume" lang={lang}>
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        Résumé
      </motion.h2>
      <div className="timeline">
        {ENTRIES.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
      <Profile />
    </section>
  )
}
