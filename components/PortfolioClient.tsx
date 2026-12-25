'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowUpRight,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Mail,
  Phone,
  Globe,
  MapPin,
  Sparkles,
  User,
  Calendar,
  Languages,
  HeartHandshake,
  Home as HomeIcon,
  Sun,
  Moon,
} from 'lucide-react'
import type { PortfolioData, ThemeMode } from '@/types/portfolio'
import CinematicScene from './CinematicScene'
import { ExpertiseIcon } from './IconMap'

const CHAPTERS = [
  { id: 'home', code: '00', label: 'Summit' },
  { id: 'expertise', code: '01', label: 'Expertise' },
  { id: 'experience', code: '02', label: 'Experience' },
  { id: 'skills', code: '03', label: 'Skills' },
  { id: 'about', code: '04', label: 'About' },
  { id: 'contact', code: '05', label: 'Contact' },
]

function Logo({ brandName }: { brandName: string }) {
  return (
    <a className="logo" href="#home">
      <span className="logo-mark" aria-hidden="true">
        <img src="/v.svg" width="28" height="26" alt="" />
      </span>
      {brandName}
    </a>
  )
}

function TiltCard({
  children,
  className = '',
  delay = 0,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
}) {
  const cardRef = useRef<HTMLElement>(null)

  const handleMove = (e: React.MouseEvent<HTMLElement>) => {
    if (typeof window !== 'undefined' && window.innerWidth < 760) return
    const el = cardRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const rx = (y / rect.height - 0.5) * -6
    const ry = (x / rect.width - 0.5) * 6
    el.style.setProperty('--mx', `${x}px`)
    el.style.setProperty('--my', `${y}px`)
    el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`
  }

  const handleLeave = () => {
    const el = cardRef.current
    if (!el) return
    el.style.transform = ''
  }

  return (
    <article
      ref={cardRef}
      className={`tilt-card reveal ${className}`}
      style={{ '--reveal-delay': `${delay}ms` } as React.CSSProperties}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
    >
      <div className="tilt-glow" aria-hidden="true" />
      <div className="tilt-inner">{children}</div>
    </article>
  )
}

export default function PortfolioClient({ data }: { data: PortfolioData }) {
  const { settings, expertise, experiences, education, competencies } = data
  const initialTheme: ThemeMode = settings.defaultTheme === 'dark' ? 'dark' : 'light'

  const [theme, setTheme] = useState<ThemeMode>(initialTheme)
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeChapter, setActiveChapter] = useState('home')
  const [scrollPct, setScrollPct] = useState(0)
  const [introDone, setIntroDone] = useState(false)
  const [skillCategory, setSkillCategory] = useState('All')
  const [showAllSkills, setShowAllSkills] = useState(false)
  const [showAllEdu, setShowAllEdu] = useState(false)
  const [activeJobIdx, setActiveJobIdx] = useState<number>(0)
  const [expPage, setExpPage] = useState<number>(0)

  const EXP_PAGE_SIZE = 6
  const SKILL_PREVIEW_LIMIT = 16
  const EDU_PREVIEW_LIMIT = 4

  // Keep <html data-theme> synced with active theme (default always comes from Admin Dashboard)
  useEffect(() => {
    setTheme(initialTheme)
  }, [initialTheme])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  // Ensure activeJobIdx and expPage stay within bounds if data changes dynamically
  const safeJobIdx =
    experiences.length > 0 ? Math.min(activeJobIdx, experiences.length - 1) : 0
  const activeJob = experiences[safeJobIdx] || null
  const expPageCount = Math.max(1, Math.ceil(experiences.length / EXP_PAGE_SIZE))
  const safeExpPage = Math.min(expPage, expPageCount - 1)
  const pagedExperiences = useMemo(() => {
    const start = safeExpPage * EXP_PAGE_SIZE
    return experiences.slice(start, start + EXP_PAGE_SIZE).map((job, offset) => ({
      job,
      globalIdx: start + offset,
    }))
  }, [experiences, safeExpPage])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))
  }

  const categories = useMemo(() => {
    const set = new Set<string>()
    competencies.forEach((c) => {
      if (c.category) set.add(c.category)
    })
    return ['All', ...Array.from(set)]
  }, [competencies])

  const filteredCompetencies = useMemo(() => {
    if (skillCategory === 'All') return competencies
    return competencies.filter((c) => c.category === skillCategory)
  }, [competencies, skillCategory])

  const visibleCompetencies = useMemo(() => {
    if (showAllSkills || skillCategory !== 'All' || filteredCompetencies.length <= SKILL_PREVIEW_LIMIT) {
      return filteredCompetencies
    }
    return filteredCompetencies.slice(0, SKILL_PREVIEW_LIMIT)
  }, [filteredCompetencies, showAllSkills, skillCategory])

  const visibleEducation = useMemo(() => {
    if (showAllEdu || education.length <= EDU_PREVIEW_LIMIT) return education
    return education.slice(0, EDU_PREVIEW_LIMIT)
  }, [education, showAllEdu])

  // Select a role and keep the fixed 6-slot rail synced to its page
  const selectJob = useCallback((idx: number) => {
    setActiveJobIdx(idx)
    setExpPage(Math.floor(idx / EXP_PAGE_SIZE))
  }, [])

  const goExpPage = useCallback(
    (nextPage: number) => {
      const clamped = Math.max(0, Math.min(expPageCount - 1, nextPage))
      setExpPage(clamped)
      setActiveJobIdx(clamped * EXP_PAGE_SIZE)
    },
    [expPageCount]
  )

  const handleSceneProgress = useCallback((p: number) => {
    setScrollPct(Math.round(p * 100))
  }, [])

  // Helper to immediately reveal elements in or above viewport (prevents fade-away glitch on click/jump)
  const revealSection = useCallback((sectionId?: string) => {
    if (sectionId) {
      const target = document.getElementById(sectionId)
      if (target) {
        target.querySelectorAll('.reveal').forEach((el) => el.classList.add('seen'))
      }
    }
    const vh = window.innerHeight || 900
    document.querySelectorAll('.reveal:not(.seen)').forEach((el) => {
      const rect = el.getBoundingClientRect()
      if (rect.top < vh * 1.15) {
        el.classList.add('seen')
      }
    })
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(() => setIntroDone(true), 560)
    return () => window.clearTimeout(timer)
  }, [])

  // Scroll choreography, active chapter tracking, and bulletproof section reveal
  useEffect(() => {
    let raf = 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const updateParallaxAndVisibility = () => {
      const vh = window.innerHeight || 1
      const heroEl = document.querySelector<HTMLElement>('.intro')
      if (heroEl && !reduceMotion) {
        const y = Math.max(0, window.scrollY)
        if (y < vh * 0.95) {
          const ratio = Math.min(1, y / (vh * 0.95))
          heroEl.style.transform = `translate3d(0, ${y * 0.14}px, 0)`
          heroEl.style.opacity = `${Math.max(0.25, 1 - ratio * 0.75)}`
        } else {
          heroEl.style.transform = ''
          heroEl.style.opacity = ''
        }
      } else if (heroEl) {
        heroEl.style.transform = ''
        heroEl.style.opacity = '1'
      }

      // Check bottom of page too so Contact is always crisp & active
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40
      if (atBottom) {
        setActiveChapter('contact')
        revealSection('contact')
      } else {
        const current = [...CHAPTERS]
          .reverse()
          .find((c) => {
            const el = document.getElementById(c.id)
            return el ? el.getBoundingClientRect().top < vh * 0.45 : false
          })
        setActiveChapter(current ? current.id : 'home')
      }

      revealSection()
    }

    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(updateParallaxAndVisibility)
    }

    const onHashOrPop = () => {
      const id = window.location.hash.replace('#', '')
      if (id) {
        setActiveChapter(id)
        revealSection(id)
      }
      window.setTimeout(() => revealSection(id || undefined), 220)
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('seen')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.02, rootMargin: '120px 0px 120px 0px' }
    )

    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))

    // Initial check & hash jump support
    if (window.location.hash) {
      revealSection(window.location.hash.replace('#', ''))
    }
    updateParallaxAndVisibility()

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })
    window.addEventListener('hashchange', onHashOrPop)
    window.addEventListener('keydown', onKey)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      window.removeEventListener('hashchange', onHashOrPop)
      window.removeEventListener('keydown', onKey)
    }
  }, [revealSection])

  const handleAnchorClick = (e: React.MouseEvent<HTMLElement>, id?: string) => {
    setMenuOpen(false)
    if (id) {
      setActiveChapter(id)
      revealSection(id)
    } else {
      const anchor = (e.target as HTMLElement).closest('a')
      const href = anchor?.getAttribute('href')
      if (href && href.startsWith('#')) {
        const targetId = href.slice(1)
        setActiveChapter(targetId)
        revealSection(targetId)
      }
    }
  }

  const websiteHref = settings.website
    ? settings.website.startsWith('http')
      ? settings.website
      : `https://${settings.website}`
    : ''
  const websiteLabel = settings.website
    ? settings.website.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : ''

  const prevJob = () => {
    if (experiences.length === 0) return
    selectJob((safeJobIdx - 1 + experiences.length) % experiences.length)
  }

  const nextJob = () => {
    if (experiences.length === 0) return
    selectJob((safeJobIdx + 1) % experiences.length)
  }

  return (
    <>
      {/* Subtle cinematic curtain preloader */}
      <div className={`cinema-preloader ${introDone ? 'done' : ''}`} aria-hidden="true">
        <div className="preloader-inner">
          <span className="logo-mark preloader-mark">
            <img src="/v.svg" width="36" height="33" alt="" />
          </span>
          <div className="preloader-track">
            <div className="preloader-bar" />
          </div>
          <span className="preloader-label">{settings.brandName}</span>
        </div>
      </div>

      {/* Persistent full-viewport dual-theme Three.js scroll-movie canvas */}
      <CinematicScene
        theme={theme}
        onProgress={handleSceneProgress}
        milestoneCount={Math.max(4, experiences.length)}
      />

      {/* Fixed Header with Scroll Hairline + Theme Preview Toggle */}
      <header>
        <div className="wrap bar">
          <Logo brandName={settings.brandName} />
          <nav id="nav" className={menuOpen ? 'show' : ''}>
            {CHAPTERS.slice(0, 5).map((c) => (
              <a
                key={c.id}
                className={activeChapter === c.id ? 'active' : ''}
                href={`#${c.id}`}
                onClick={(e) => handleAnchorClick(e, c.id)}
              >
                {c.label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
            </button>
            <a
              href="#contact"
              className="talk"
              onClick={(e) => handleAnchorClick(e, 'contact')}
            >
              Let’s talk <ArrowUpRight size={16} />
            </a>
            <button
              type="button"
              className="burger"
              aria-controls="nav"
              aria-expanded={menuOpen}
              aria-label="Toggle navigation"
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? '×' : '☰'}
            </button>
          </div>
        </div>
        <div className="scroll-hairline" aria-hidden="true">
          <div className="scroll-hairline-fill" style={{ width: `${scrollPct}%` }} />
        </div>
      </header>

      {/* EverSwap-inspired Side Chapter Progress Rail */}
      <aside className="chapter-rail" aria-label="Scroll journey chapters">
        <div className="rail-pct">{String(scrollPct).padStart(2, '0')}%</div>
        <div className="rail-track">
          <div className="rail-fill" style={{ height: `${scrollPct}%` }} />
        </div>
        <div className="rail-dots">
          {CHAPTERS.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className={`rail-dot ${activeChapter === c.id ? 'active' : ''}`}
              aria-label={`Jump to ${c.label}`}
              title={`${c.code} · ${c.label}`}
              onClick={(e) => handleAnchorClick(e, c.id)}
            >
              <span className="rail-label">{c.label}</span>
              <i />
            </a>
          ))}
        </div>
      </aside>

      <main className="cinema-main">
        {/* 00 / HERO SUMMIT */}
        <section id="home" className="hero-section">
          <div className="wrap hero">
            <div className="intro">
              <div className="location">
                <i /> {settings.heroEyebrow || settings.location}
              </div>
              <h1 className="hero-title">
                {settings.heroName}
                <em>.</em>
              </h1>
              <h2 className="hero-role">
                {settings.heroRoleLine1}
                <br />
                <em>{settings.heroRoleLine2}</em>
              </h2>
              <div
                className="vn-prose hero-prose"
                dangerouslySetInnerHTML={{ __html: settings.heroSummaryHtml }}
              />
              <div className="actions">
                <a
                  className="primary"
                  href={settings.heroPrimaryCtaHref || '#contact'}
                  onClick={(e) => handleAnchorClick(e)}
                >
                  {settings.heroPrimaryCtaLabel || 'Get in touch'} <ArrowUpRight size={17} />
                </a>
                <a
                  className="secondary"
                  href={settings.heroSecondaryCtaHref || '#expertise'}
                  onClick={(e) => handleAnchorClick(e)}
                >
                  {settings.heroSecondaryCtaLabel || 'Explore journey'} <ArrowDown size={17} />
                </a>
              </div>
              <div className="scroll-cue">
                <span className="cue-line" /> Scroll to explore
              </div>
            </div>
          </div>

          {settings.stats && settings.stats.length > 0 && (
            <div className="wrap stats-shell">
              <div className="stats">
                <div className="stats-items">
                  {settings.stats.map((st, idx) => (
                    <div key={`${st.label}-${idx}`} className="stat-item">
                      <strong>{st.value}</strong>
                      <span>{st.label}</span>
                    </div>
                  ))}
                </div>
                <a
                  href="#expertise"
                  aria-label="Scroll to expertise"
                  className="stats-down"
                  onClick={(e) => handleAnchorClick(e, 'expertise')}
                >
                  <ArrowDown size={20} />
                </a>
              </div>
            </div>
          )}
        </section>

        {/* 01 / EXPERTISE */}
        <section className="wrap block chapter-block" id="expertise">
          <div className="section-head reveal">
            <div className="scene-eyebrow">
              <small>01 / Expertise</small>
              <span className="eyebrow-line" />
            </div>
            <h2>
              How I grow visibility<em>.</em>
            </h2>
            <p className="section-lead">{settings.heroTagline}</p>
          </div>
          <div className="grid">
            {expertise.map((area, idx) => (
              <TiltCard key={area._id || `${area.title}-${idx}`} delay={idx * 50}>
                <div className="card-top">
                  <div className="card-icon">
                    <ExpertiseIcon icon={area.icon} />
                  </div>
                  <span className="card-idx">{String(idx + 1).padStart(2, '0')}</span>
                </div>
                <h3>{area.title}</h3>
                <div
                  className="vn-prose card-prose"
                  dangerouslySetInnerHTML={{ __html: area.descriptionHtml }}
                />
                {area.tags && area.tags.length > 0 && (
                  <div className="chip-row">
                    {area.tags.map((tag) => (
                      <span key={tag} className="mini-chip">
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </TiltCard>
            ))}
          </div>
        </section>

        {/* 02 / WORK EXPERIENCE — Compact Split-Stage Interactive Showcase */}
        <section className="wrap block chapter-block" id="experience">
          <div className="exp-header reveal">
            <div className="section-head" style={{ marginBottom: 0 }}>
              <div className="scene-eyebrow">
                <small>02 / Work Experience</small>
                <span className="eyebrow-line" />
              </div>
              <h2>
                My career in search<em>.</em>
              </h2>
            </div>

            {experiences.length > 1 && (
              <div className="exp-controls">
                <span className="exp-counter">
                  {String(safeJobIdx + 1).padStart(2, '0')} /{' '}
                  {String(experiences.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={prevJob}
                  aria-label="Previous role"
                  className="exp-arrow"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={nextJob}
                  aria-label="Next role"
                  className="exp-arrow"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </div>

          {activeJob && (
            <div className="exp-showcase reveal">
              {/* Left Selector Rail: fixed 6-slot window that swaps cleanly via Prev/Next */}
              <div className="exp-rail-wrap">
                <div
                  key={`exp-page-${safeExpPage}`}
                  className="exp-rail"
                  role="tablist"
                  aria-label="Career timeline"
                >
                  {pagedExperiences.map(({ job, globalIdx }) => {
                    const isActive = globalIdx === safeJobIdx
                    return (
                      <button
                        key={job._id || `${job.company}-${globalIdx}`}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`exp-tab ${isActive ? 'active' : ''}`}
                        onClick={() => selectJob(globalIdx)}
                      >
                        <span className="exp-tab-bar" aria-hidden="true" />
                        <div className="exp-tab-top">
                          <time>{job.period}</time>
                          <span className="exp-tab-idx">
                            {String(globalIdx + 1).padStart(2, '0')}
                          </span>
                        </div>
                        <strong className="exp-tab-company">{job.company}</strong>
                        <span className="exp-tab-role">{job.role}</span>
                      </button>
                    )
                  })}
                </div>

                {expPageCount > 1 && (
                  <div className="exp-rail-pager" aria-label="Experience pages">
                    <button
                      type="button"
                      className="pager-btn"
                      onClick={() => goExpPage(safeExpPage - 1)}
                      disabled={safeExpPage === 0}
                    >
                      <ChevronLeft size={15} /> Prev
                    </button>
                    <span className="pager-info">
                      {safeExpPage + 1} / {expPageCount}
                    </span>
                    <button
                      type="button"
                      className="pager-btn"
                      onClick={() => goExpPage(safeExpPage + 1)}
                      disabled={safeExpPage >= expPageCount - 1}
                    >
                      Next <ChevronRight size={15} />
                    </button>
                  </div>
                )}
              </div>

              {/* Right Active Role Stage Card */}
              <div
                key={activeJob._id || `${activeJob.company}-${safeJobIdx}`}
                className="exp-stage glass-panel"
                role="tabpanel"
              >
                <div className="exp-stage-top">
                  <div className="exp-badges">
                    <span className="exp-period-pill">{activeJob.period}</span>
                    {activeJob.location && (
                      <span className="exp-loc-pill">
                        <MapPin size={12} /> {activeJob.location}
                      </span>
                    )}
                  </div>
                  <span className="exp-stage-num">
                    {String(safeJobIdx + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="exp-stage-company">{activeJob.company}</h3>
                <div className="exp-stage-role">{activeJob.role}</div>

                {activeJob.summaryHtml && (
                  <div
                    className="vn-prose exp-stage-summary"
                    dangerouslySetInnerHTML={{ __html: activeJob.summaryHtml }}
                  />
                )}

                {activeJob.highlightsHtml && (
                  <div className="exp-stage-divider" />
                )}

                {activeJob.highlightsHtml && (
                  <div
                    className="vn-prose exp-stage-highlights"
                    dangerouslySetInnerHTML={{ __html: activeJob.highlightsHtml }}
                  />
                )}
              </div>
            </div>
          )}
        </section>

        {/* 03 / EDUCATION & TECHNICAL CORE COMPETENCIES */}
        <section className="wrap block chapter-block" id="skills">
          <div className="section-head reveal">
            <div className="scene-eyebrow">
              <small>03 / Education &amp; Core Competencies</small>
              <span className="eyebrow-line" />
            </div>
            <h2>
              Foundations &amp; toolkit<em>.</em>
            </h2>
          </div>

          <div className="skills-layout">
            <div className="skills-panel glass-panel reveal">
              <div className="panel-head">
                <Sparkles size={18} className="mint-icon" />
                <h3>Technical Core Competencies</h3>
              </div>
              <div className="filter-pills" role="tablist" aria-label="Filter skills by category">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={skillCategory === cat}
                    className={skillCategory === cat ? 'active' : ''}
                    onClick={() => setSkillCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="competency-grid">
                {visibleCompetencies.map((comp, idx) => (
                  <div key={comp._id || `${comp.name}-${idx}`} className="comp-chip">
                    <span className="comp-dot" aria-hidden="true" />
                    <span>{comp.name}</span>
                  </div>
                ))}
              </div>
              {skillCategory === 'All' && filteredCompetencies.length > SKILL_PREVIEW_LIMIT && (
                <button
                  type="button"
                  className="show-more-btn"
                  onClick={() => setShowAllSkills((prev) => !prev)}
                >
                  {showAllSkills
                    ? 'Show fewer skills ↑'
                    : `Show all ${filteredCompetencies.length} competencies (+${
                        filteredCompetencies.length - SKILL_PREVIEW_LIMIT
                      }) ↓`}
                </button>
              )}
            </div>

            <div className="education-panel glass-panel reveal">
              <div className="panel-head">
                <GraduationCap size={19} className="mint-icon" />
                <h3>Education</h3>
              </div>
              <div className="edu-list">
                {visibleEducation.map((edu, idx) => (
                  <div key={edu._id || `${edu.degree}-${idx}`} className="edu-item">
                    <div className="edu-badge">{edu.badge}</div>
                    <h4>{edu.degree}</h4>
                    <div className="edu-inst">{edu.institution}</div>
                    {edu.detailHtml && (
                      <div
                        className="vn-prose edu-prose"
                        dangerouslySetInnerHTML={{ __html: edu.detailHtml }}
                      />
                    )}
                  </div>
                ))}
              </div>
              {education.length > EDU_PREVIEW_LIMIT && (
                <button
                  type="button"
                  className="show-more-btn"
                  onClick={() => setShowAllEdu((prev) => !prev)}
                >
                  {showAllEdu
                    ? 'Show fewer qualifications ↑'
                    : `Show all ${education.length} qualifications (+${
                        education.length - EDU_PREVIEW_LIMIT
                      }) ↓`}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* 04 / ABOUT ME & PERSONAL DETAILS */}
        <section className="wrap block chapter-block" id="about">
          <div className="section-head reveal">
            <div className="scene-eyebrow">
              <small>{settings.aboutEyebrow}</small>
              <span className="eyebrow-line" />
            </div>
            <h2>
              {settings.aboutHeading}
              <em>.</em>
            </h2>
          </div>

          <div className="about-grid">
            <div className="about-story glass-panel reveal">
              <div
                className="vn-prose about-prose"
                dangerouslySetInnerHTML={{ __html: settings.aboutHtml }}
              />
            </div>

            {settings.showPersonalDetails && (
              <div className="personal-panel glass-panel reveal">
                <div className="panel-head">
                  <User size={18} className="mint-icon" />
                  <h3>Personal Details</h3>
                </div>
                <dl className="personal-list">
                  <div>
                    <dt>
                      <User size={14} /> Name
                    </dt>
                    <dd>{settings.personalDetails.fullName}</dd>
                  </div>
                  <div>
                    <dt>
                      <Calendar size={14} /> Date of Birth
                    </dt>
                    <dd>{settings.personalDetails.dateOfBirth}</dd>
                  </div>
                  <div>
                    <dt>
                      <User size={14} /> Father’s Name
                    </dt>
                    <dd>{settings.personalDetails.fatherName}</dd>
                  </div>
                  <div>
                    <dt>
                      <HeartHandshake size={14} /> Marital Status
                    </dt>
                    <dd>{settings.personalDetails.maritalStatus}</dd>
                  </div>
                  <div>
                    <dt>
                      <Languages size={14} /> Languages
                    </dt>
                    <dd>{settings.personalDetails.languages}</dd>
                  </div>
                  <div className="full-row">
                    <dt>
                      <HomeIcon size={14} /> Permanent Address
                    </dt>
                    <dd>{settings.personalDetails.permanentAddress}</dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </section>

        {/* 05 / CONTACT — Clean Editorial Finale (No Contact Form) */}
        <section id="contact" className="contact-section chapter-block">
          <div className="wrap block">
            <div className="contact-card glass-panel reveal">
              <div className="contact-card-main">
                <div className="scene-eyebrow">
                  <small>{settings.contactEyebrow}</small>
                  <span className="eyebrow-line" />
                </div>
                <h2>
                  {settings.contactHeading}
                  <em>.</em>
                </h2>
                <div
                  className="vn-prose contact-prose"
                  dangerouslySetInnerHTML={{ __html: settings.contactSubtextHtml }}
                />
                {settings.email && (
                  <a className="mail" href={`mailto:${settings.email}`}>
                    {settings.email} <ArrowUpRight size={28} />
                  </a>
                )}
              </div>

              <div className="contact-channels">
                {settings.email && (
                  <a className="channel-tile" href={`mailto:${settings.email}`}>
                    <span className="channel-icon">
                      <Mail size={18} />
                    </span>
                    <div>
                      <small>Email</small>
                      <strong>{settings.email}</strong>
                    </div>
                    <ArrowUpRight size={16} className="channel-arrow" />
                  </a>
                )}

                {settings.phonePrimary && (
                  <a
                    className="channel-tile"
                    href={`tel:${settings.phonePrimary.replace(/\s+/g, '')}`}
                  >
                    <span className="channel-icon">
                      <Phone size={18} />
                    </span>
                    <div>
                      <small>Phone (Primary)</small>
                      <strong>{settings.phonePrimary}</strong>
                    </div>
                    <ArrowUpRight size={16} className="channel-arrow" />
                  </a>
                )}

                {settings.phoneSecondary && (
                  <a
                    className="channel-tile"
                    href={`tel:${settings.phoneSecondary.replace(/\s+/g, '')}`}
                  >
                    <span className="channel-icon">
                      <Phone size={18} />
                    </span>
                    <div>
                      <small>Phone (Alternate)</small>
                      <strong>{settings.phoneSecondary}</strong>
                    </div>
                    <ArrowUpRight size={16} className="channel-arrow" />
                  </a>
                )}

                {websiteHref && (
                  <a
                    className="channel-tile"
                    href={websiteHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span className="channel-icon">
                      <Globe size={18} />
                    </span>
                    <div>
                      <small>Website</small>
                      <strong>{websiteLabel}</strong>
                    </div>
                    <ArrowUpRight size={16} className="channel-arrow" />
                  </a>
                )}

                {settings.location && (
                  <div className="channel-tile static">
                    <span className="channel-icon">
                      <MapPin size={18} />
                    </span>
                    <div>
                      <small>Based in</small>
                      <strong>{settings.location}</strong>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="wrap bar footer-bar" onClick={(e) => handleAnchorClick(e)}>
        <div className="footer-left">
          <Logo brandName={settings.brandName} />
          <span className="footer-note">{settings.footerNote}</span>
        </div>
        <div className="footer-right">
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </>
  )
}
