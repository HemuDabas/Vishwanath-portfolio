'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  LayoutDashboard,
  Sparkles,
  Briefcase,
  GraduationCap,
  UserCheck,
  Settings,
  ExternalLink,
  LogOut,
  Plus,
  Trash2,
  Pencil,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Layers,
  KeyRound,
  Sun,
  Moon,
  Palette,
  X,
  ArrowRight,
  Check,
  FileText,
  Upload,
  Share2,
  Download,
  Navigation,
  ArrowUp,
  ArrowDown,
} from 'lucide-react'
import type {
  PortfolioData,
  SiteSettings,
  ExpertiseItem,
  ExpertiseIconKey,
  ExperienceItem,
  EducationItem,
  CompetencyItem,
  SocialLinkItem,
  SocialPlatformKey,
  NavLinkItem,
  ThemeMode,
} from '@/types/portfolio'
import TipTapEditor from './TipTapEditor'
import { EXPERTISE_ICON_OPTIONS } from './IconMap'
import { SOCIAL_PLATFORM_OPTIONS, SocialIcon, getPlatformLabel } from './SocialIcon'
import LogoUploader from './LogoUploader'
import { SKILL_ICON_OPTIONS, SkillIcon } from './SkillIcon'

type Tab =
  | 'overview'
  | 'hero'
  | 'expertise'
  | 'experience'
  | 'education'
  | 'about'
  | 'resume'
  | 'navigation'
  | 'settings'

interface Props {
  initialData: PortfolioData
  user: { name: string; email: string }
}

const COMP_CATEGORIES = [
  'Search & SEO',
  'AI & Modern Search',
  'Local & Growth',
  'Analytics',
  'Creative & Media',
]

function DeleteButton({
  itemKey,
  confirmKey,
  onRequest,
  onCancel,
  onConfirm,
  disabled,
}: {
  itemKey: string
  confirmKey: string | null
  onRequest: (key: string) => void
  onCancel: () => void
  onConfirm: () => void
  disabled?: boolean
}) {
  if (confirmKey === itemKey) {
    return (
      <div className="adm-confirm-group">
        <button
          type="button"
          className="adm-btn danger solid sm"
          onClick={onConfirm}
          disabled={disabled}
        >
          <Check size={13} /> Confirm
        </button>
        <button type="button" className="adm-btn sm" onClick={onCancel} disabled={disabled}>
          <X size={13} />
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      className="adm-btn danger sm"
      onClick={() => onRequest(itemKey)}
      disabled={disabled}
    >
      <Trash2 size={13} /> Delete
    </button>
  )
}

export default function AdminDashboardClient({ initialData, user }: Props) {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('overview')
  const [settings, setSettings] = useState<SiteSettings>({
    ...initialData.settings,
    defaultTheme: initialData.settings.defaultTheme === 'dark' ? 'dark' : 'light',
  })
  const [expertise, setExpertise] = useState<ExpertiseItem[]>(initialData.expertise)
  const [experiences, setExperiences] = useState<ExperienceItem[]>(initialData.experiences)
  const [education, setEducation] = useState<EducationItem[]>(initialData.education)
  const [competencies, setCompetencies] = useState<CompetencyItem[]>(initialData.competencies)
  const [dbMeta] = useState(initialData.meta)

  const [saving, setSaving] = useState(false)
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null)
  const [confirmReset, setConfirmReset] = useState(false)
  const [toast, setToast] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)

  // Refs for auto-scrolling directly to active editor card on Edit click
  const expertiseFormRef = useRef<HTMLDivElement>(null)
  const experienceFormRef = useRef<HTMLDivElement>(null)
  const educationFormRef = useRef<HTMLDivElement>(null)
  const expertiseTitleRef = useRef<HTMLInputElement>(null)
  const experienceCompanyRef = useRef<HTMLInputElement>(null)
  const educationDegreeRef = useRef<HTMLInputElement>(null)

  // Expertise editor state
  const [selExpId, setSelExpId] = useState<string>('new')
  const [expDraft, setExpDraft] = useState<ExpertiseItem>({
    title: '',
    descriptionHtml: '<p></p>',
    icon: 'technical',
    tags: [],
    order: initialData.expertise.length,
  })
  const [expTagsInput, setExpTagsInput] = useState('')

  // Experience editor state
  const [selJobId, setSelJobId] = useState<string>('new')
  const [jobDraft, setJobDraft] = useState<ExperienceItem>({
    period: '',
    company: '',
    role: '',
    logoUrl: '',
    location: 'New Delhi, India',
    summaryHtml: '<p></p>',
    highlightsHtml: '<ul><li></li></ul>',
    order: initialData.experiences.length,
  })

  // Education editor state
  const [selEduId, setSelEduId] = useState<string>('new')
  const [eduDraft, setEduDraft] = useState<EducationItem>({
    degree: '',
    institution: '',
    badge: 'Qualification',
    detailHtml: '<p></p>',
    order: initialData.education.length,
  })

  // Competency add state + inline row edit state
  const [newCompName, setNewCompName] = useState('')
  const [newCompCat, setNewCompCat] = useState('Search & SEO')
  const [newCompIcon, setNewCompIcon] = useState('auto')
  const [newCompLogo, setNewCompLogo] = useState('')
  const [inlineCompId, setInlineCompId] = useState<string | null>(null)
  const [inlineCompDraft, setInlineCompDraft] = useState<CompetencyItem>({
    name: '',
    category: 'Search & SEO',
    logoUrl: '',
    icon: 'auto',
    order: 0,
  })

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '' })

  // Resume upload & Social links state
  const [uploadingResume, setUploadingResume] = useState(false)
  const resumeInputRef = useRef<HTMLInputElement>(null)
  const [newSocial, setNewSocial] = useState<{
    platform: SocialPlatformKey
    label: string
    url: string
  }>({ platform: 'linkedin', label: '', url: '' })
  const [editingSocialId, setEditingSocialId] = useState<string | null>(null)
  const [socialDraft, setSocialDraft] = useState<SocialLinkItem>({
    id: '',
    platform: 'linkedin',
    label: '',
    url: '',
  })

  // Navbar & Footer links state
  const [newNavLink, setNewNavLink] = useState({ label: '', href: '', external: false })
  const [newFooterLink, setNewFooterLink] = useState({ label: '', href: '', external: false })
  const [editingLinkKey, setEditingLinkKey] = useState<string | null>(null)
  const [linkDraft, setLinkDraft] = useState<NavLinkItem>({
    id: '',
    label: '',
    href: '',
    external: false,
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.defaultTheme)
  }, [settings.defaultTheme])

  // Clear inline delete confirmation when changing tabs
  useEffect(() => {
    setConfirmDeleteKey(null)
    setConfirmReset(false)
  }, [tab])

  const notify = (kind: 'ok' | 'err', text: string) => {
    setToast({ kind, text })
    window.setTimeout(() => setToast(null), 3200)
  }

  const scrollToForm = (
    ref: React.RefObject<HTMLDivElement | null>,
    inputRef?: React.RefObject<HTMLInputElement | null>
  ) => {
    window.requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      if (inputRef?.current) {
        window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 260)
      }
    })
  }

  const refreshPortfolio = async () => {
    const res = await fetch('/api/portfolio', { cache: 'no-store' })
    if (res.ok) {
      const json = (await res.json()) as PortfolioData
      setSettings({
        ...json.settings,
        defaultTheme: json.settings.defaultTheme === 'dark' ? 'dark' : 'light',
      })
      setExpertise(json.expertise)
      setExperiences(json.experiences)
      setEducation(json.education)
      setCompetencies(json.competencies)
      router.refresh()
    }
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' })
    router.replace('/admin/login')
    router.refresh()
  }

  const saveSettings = async (override?: Partial<SiteSettings>) => {
    setSaving(true)
    const payload = override ? { ...settings, ...override } : settings
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Save failed')
      if (override) setSettings(payload)
      notify('ok', 'Changes saved successfully!')
      router.refresh()
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to save')
    } finally {
      setSaving(false)
    }
  }

  const chooseDefaultTheme = async (mode: ThemeMode) => {
    setSettings((prev) => ({ ...prev, defaultTheme: mode }))
    if (dbMeta.source === 'mongodb') {
      await saveSettings({ defaultTheme: mode })
    } else {
      notify('ok', `Previewing ${mode} theme. Connect database to save permanently.`)
    }
  }

  const handleSeedReset = async () => {
    setSaving(true)
    setConfirmReset(false)
    try {
      const res = await fetch('/api/seed?force=true', { method: 'POST' })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Reset failed')
      await refreshPortfolio()
      notify('ok', 'Portfolio reset to resume defaults!')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Reset failed')
    } finally {
      setSaving(false)
    }
  }

  // ---- Expertise CRUD ----
  const selectExpertise = (item: ExpertiseItem | null) => {
    setConfirmDeleteKey(null)
    if (!item) {
      setSelExpId('new')
      setExpDraft({
        title: '',
        descriptionHtml: '<p></p>',
        icon: 'technical',
        tags: [],
        order: expertise.length,
      })
      setExpTagsInput('')
      scrollToForm(expertiseFormRef, expertiseTitleRef)
      return
    }
    setSelExpId(item._id || 'new')
    setExpDraft({ ...item })
    setExpTagsInput((item.tags || []).join(', '))
    scrollToForm(expertiseFormRef, expertiseTitleRef)
  }

  const saveExpertise = async () => {
    if (!expDraft.title.trim()) {
      expertiseTitleRef.current?.focus()
      return notify('err', 'Title is required.')
    }
    setSaving(true)
    try {
      const payload = {
        ...expDraft,
        tags: expTagsInput
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      }
      const isNew = selExpId === 'new'
      const res = await fetch(isNew ? '/api/expertise' : `/api/expertise/${selExpId}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Save failed')
      await refreshPortfolio()
      setSelExpId('new')
      setExpDraft({
        title: '',
        descriptionHtml: '<p></p>',
        icon: 'technical',
        tags: [],
        order: expertise.length + (isNew ? 1 : 0),
      })
      setExpTagsInput('')
      notify('ok', isNew ? 'Expertise card added!' : 'Expertise card updated!')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const deleteExpertise = async (id: string) => {
    setSaving(true)
    setConfirmDeleteKey(null)
    try {
      const res = await fetch(`/api/expertise/${id}`, { method: 'DELETE' })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Unable to delete expertise.')
      await refreshPortfolio()
      if (selExpId === id) {
        setSelExpId('new')
        setExpDraft({ title: '', descriptionHtml: '<p></p>', icon: 'technical', tags: [], order: 0 })
        setExpTagsInput('')
      }
      notify('ok', 'Expertise card deleted.')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to delete expertise.')
    } finally {
      setSaving(false)
    }
  }

  // ---- Experience CRUD ----
  const selectJob = (item: ExperienceItem | null) => {
    setConfirmDeleteKey(null)
    if (!item) {
      setSelJobId('new')
      setJobDraft({
        period: '',
        company: '',
        role: '',
        location: 'New Delhi, India',
        summaryHtml: '<p></p>',
        highlightsHtml: '<ul><li></li></ul>',
        order: experiences.length,
      })
      scrollToForm(experienceFormRef, experienceCompanyRef)
      return
    }
    setSelJobId(item._id || 'new')
    setJobDraft({ ...item })
    scrollToForm(experienceFormRef, experienceCompanyRef)
  }

  const saveJob = async () => {
    if (!jobDraft.company.trim() || !jobDraft.period.trim()) {
      experienceCompanyRef.current?.focus()
      return notify('err', 'Company name and period are required.')
    }
    setSaving(true)
    try {
      const isNew = selJobId === 'new'
      const res = await fetch(isNew ? '/api/experiences' : `/api/experiences/${selJobId}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobDraft),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Save failed')
      await refreshPortfolio()
      setSelJobId('new')
      setJobDraft({
        period: '',
        company: '',
        role: '',
        logoUrl: '',
        location: 'New Delhi, India',
        summaryHtml: '<p></p>',
        highlightsHtml: '<ul><li></li></ul>',
        order: experiences.length + (isNew ? 1 : 0),
      })
      notify('ok', isNew ? 'Experience added!' : 'Experience updated!')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const deleteJob = async (id: string) => {
    setSaving(true)
    setConfirmDeleteKey(null)
    try {
      const res = await fetch(`/api/experiences/${id}`, { method: 'DELETE' })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Unable to delete experience.')
      await refreshPortfolio()
      if (selJobId === id) {
        setSelJobId('new')
        setJobDraft({
          period: '',
          company: '',
          role: '',
          location: 'New Delhi, India',
          summaryHtml: '<p></p>',
          highlightsHtml: '<ul><li></li></ul>',
          order: 0,
        })
      }
      notify('ok', 'Experience deleted.')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to delete experience.')
    } finally {
      setSaving(false)
    }
  }

  // ---- Education CRUD ----
  const selectEdu = (item: EducationItem | null) => {
    setConfirmDeleteKey(null)
    if (!item) {
      setSelEduId('new')
      setEduDraft({
        degree: '',
        institution: '',
        badge: 'Qualification',
        detailHtml: '<p></p>',
        order: education.length,
      })
      scrollToForm(educationFormRef, educationDegreeRef)
      return
    }
    setSelEduId(item._id || 'new')
    setEduDraft({ ...item })
    scrollToForm(educationFormRef, educationDegreeRef)
  }

  const saveEdu = async () => {
    if (!eduDraft.degree.trim() || !eduDraft.institution.trim()) {
      educationDegreeRef.current?.focus()
      return notify('err', 'Degree and institution are required.')
    }
    setSaving(true)
    try {
      const isNew = selEduId === 'new'
      const res = await fetch(isNew ? '/api/education' : `/api/education/${selEduId}`, {
        method: isNew ? 'POST' : 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eduDraft),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Save failed')
      await refreshPortfolio()
      setSelEduId('new')
      setEduDraft({
        degree: '',
        institution: '',
        badge: 'Qualification',
        detailHtml: '<p></p>',
        order: education.length + (isNew ? 1 : 0),
      })
      notify('ok', isNew ? 'Education added!' : 'Education updated!')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const deleteEdu = async (id: string) => {
    setSaving(true)
    setConfirmDeleteKey(null)
    try {
      const res = await fetch(`/api/education/${id}`, { method: 'DELETE' })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Unable to delete education.')
      await refreshPortfolio()
      if (selEduId === id) {
        setSelEduId('new')
        setEduDraft({ degree: '', institution: '', badge: 'Qualification', detailHtml: '<p></p>', order: 0 })
      }
      notify('ok', 'Education deleted.')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to delete education.')
    } finally {
      setSaving(false)
    }
  }

  // ---- Competencies CRUD (Add + Inline Row Edit + Delete) ----
  const addCompetency = async () => {
    if (!newCompName.trim()) return notify('err', 'Enter a competency name.')
    setSaving(true)
    try {
      const res = await fetch('/api/competencies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCompName.trim(),
          category: newCompCat,
          logoUrl: newCompLogo.trim(),
          icon: newCompIcon,
          order: competencies.length,
        }),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Unable to add competency.')
      setNewCompName('')
      setNewCompIcon('auto')
      setNewCompLogo('')
      await refreshPortfolio()
      notify('ok', 'Competency added!')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to add competency.')
    } finally {
      setSaving(false)
    }
  }

  const startInlineCompEdit = (item: CompetencyItem) => {
    setConfirmDeleteKey(null)
    setInlineCompId(item._id || null)
    setInlineCompDraft({ ...item })
  }

  const saveInlineCompEdit = async () => {
    if (!inlineCompId || !inlineCompDraft.name.trim()) {
      return notify('err', 'Competency name is required.')
    }
    setSaving(true)
    try {
      const res = await fetch(`/api/competencies/${inlineCompId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: inlineCompDraft.name.trim(),
          category: inlineCompDraft.category,
          logoUrl: (inlineCompDraft.logoUrl || '').trim(),
          icon: inlineCompDraft.icon || 'auto',
          order: Number.isFinite(Number(inlineCompDraft.order))
            ? Number(inlineCompDraft.order)
            : 0,
        }),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Unable to update competency.')
      setInlineCompId(null)
      await refreshPortfolio()
      notify('ok', 'Competency updated!')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to update competency.')
    } finally {
      setSaving(false)
    }
  }

  const deleteCompetency = async (id: string) => {
    setSaving(true)
    setConfirmDeleteKey(null)
    try {
      const res = await fetch(`/api/competencies/${id}`, { method: 'DELETE' })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Unable to delete competency.')
      if (inlineCompId === id) setInlineCompId(null)
      await refreshPortfolio()
      notify('ok', 'Competency deleted.')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to delete competency.')
    } finally {
      setSaving(false)
    }
  }

  const updatePassword = async () => {
    if (pwForm.newPassword.length < 8) {
      return notify('err', 'New password must be at least 8 characters.')
    }
    setSaving(true)
    try {
      const res = await fetch('/api/auth/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pwForm),
      })
      const json = (await res.json()) as { ok?: boolean; error?: string }
      if (!res.ok) throw new Error(json.error || 'Password update failed')
      setPwForm({ currentPassword: '', newPassword: '' })
      notify('ok', 'Password updated successfully!')
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Password update failed')
    } finally {
      setSaving(false)
    }
  }

  // ---- Resume Upload & Removal ----
  const handleResumeUpload = async (file: File | undefined) => {
    if (!file) return
    if (file.size > 8 * 1024 * 1024) {
      return notify('err', 'Resume file must be 8 MB or smaller.')
    }
    setUploadingResume(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/resume', { method: 'POST', body: fd })
      const json = (await res.json()) as {
        ok?: boolean
        resumeUrl?: string
        resumeFileName?: string
        error?: string
      }
      if (!res.ok) throw new Error(json.error || 'Upload failed')
      setSettings((prev) => ({
        ...prev,
        resumeUrl: json.resumeUrl || '/api/resume',
        resumeFileName: json.resumeFileName || file.name,
      }))
      notify('ok', 'Resume uploaded and published!')
      router.refresh()
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to upload resume.')
    } finally {
      setUploadingResume(false)
      if (resumeInputRef.current) resumeInputRef.current.value = ''
    }
  }

  const handleResumeRemove = async () => {
    setSaving(true)
    setConfirmDeleteKey(null)
    try {
      const isUploaded = (settings.resumeUrl || '').startsWith('/api/resume')
      if (isUploaded) {
        const res = await fetch('/api/resume', { method: 'DELETE' })
        const json = (await res.json()) as { ok?: boolean; error?: string }
        if (!res.ok) throw new Error(json.error || 'Unable to remove resume.')
        setSettings((prev) => ({ ...prev, resumeUrl: '', resumeFileName: '' }))
        notify('ok', 'Uploaded resume removed.')
        router.refresh()
      } else {
        await saveSettings({ resumeUrl: '', resumeFileName: '' })
      }
    } catch (err) {
      notify('err', err instanceof Error ? err.message : 'Unable to remove resume.')
    } finally {
      setSaving(false)
    }
  }

  // ---- Social Media Profiles CRUD ----
  const addSocialLink = async () => {
    const rawUrl = newSocial.url.trim()
    if (!rawUrl) return notify('err', 'Enter a profile URL first.')
    const normalized = /^(https?:\/\/|mailto:|tel:)/i.test(rawUrl)
      ? rawUrl
      : `https://${rawUrl}`
    const item: SocialLinkItem = {
      id: `social-${Date.now()}`,
      platform: newSocial.platform,
      label: newSocial.label.trim() || getPlatformLabel(newSocial.platform),
      url: normalized,
    }
    const nextLinks = [...(settings.socialLinks || []), item]
    setNewSocial({ platform: 'linkedin', label: '', url: '' })
    await saveSettings({ socialLinks: nextLinks })
  }

  const saveEditedSocial = async () => {
    const rawUrl = socialDraft.url.trim()
    if (!editingSocialId || !rawUrl) return notify('err', 'Profile URL is required.')
    const normalized = /^(https?:\/\/|mailto:|tel:)/i.test(rawUrl)
      ? rawUrl
      : `https://${rawUrl}`
    const nextLinks = (settings.socialLinks || []).map((l) =>
      l.id === editingSocialId
        ? {
            ...l,
            platform: socialDraft.platform,
            label: socialDraft.label.trim() || getPlatformLabel(socialDraft.platform),
            url: normalized,
          }
        : l
    )
    setEditingSocialId(null)
    await saveSettings({ socialLinks: nextLinks })
  }

  const deleteSocialLink = async (id: string) => {
    setConfirmDeleteKey(null)
    const nextLinks = (settings.socialLinks || []).filter((l) => l.id !== id)
    if (editingSocialId === id) setEditingSocialId(null)
    await saveSettings({ socialLinks: nextLinks })
  }

  // ---- Navbar & Footer Links CRUD + Reorder ----
  const addMenuLink = async (target: 'navLinks' | 'footerLinks') => {
    const src = target === 'navLinks' ? newNavLink : newFooterLink
    if (!src.label.trim() || !src.href.trim()) {
      return notify('err', 'Both label and URL / anchor are required.')
    }
    const rawHref = src.href.trim()
    const href =
      rawHref.startsWith('#') ||
      rawHref.startsWith('/') ||
      /^(https?:\/\/|mailto:|tel:)/i.test(rawHref)
        ? rawHref
        : `https://${rawHref}`
    const item: NavLinkItem = {
      id: `${target === 'navLinks' ? 'nav' : 'ft'}-${Date.now()}`,
      label: src.label.trim(),
      href,
      external: src.external || /^https?:\/\//i.test(href),
    }
    const nextList = [...(settings[target] || []), item]
    if (target === 'navLinks') setNewNavLink({ label: '', href: '', external: false })
    else setNewFooterLink({ label: '', href: '', external: false })
    await saveSettings({ [target]: nextList } as Partial<SiteSettings>)
  }

  const saveEditedMenuLink = async (target: 'navLinks' | 'footerLinks') => {
    if (!editingLinkKey || !linkDraft.label.trim() || !linkDraft.href.trim()) {
      return notify('err', 'Both label and URL / anchor are required.')
    }
    const rawHref = linkDraft.href.trim()
    const href =
      rawHref.startsWith('#') ||
      rawHref.startsWith('/') ||
      /^(https?:\/\/|mailto:|tel:)/i.test(rawHref)
        ? rawHref
        : `https://${rawHref}`
    const nextList = (settings[target] || []).map((item) =>
      item.id === editingLinkKey
        ? { ...item, label: linkDraft.label.trim(), href, external: linkDraft.external }
        : item
    )
    setEditingLinkKey(null)
    await saveSettings({ [target]: nextList } as Partial<SiteSettings>)
  }

  const moveMenuLink = async (
    target: 'navLinks' | 'footerLinks',
    idx: number,
    dir: -1 | 1
  ) => {
    const list = [...(settings[target] || [])]
    const swapIdx = idx + dir
    if (swapIdx < 0 || swapIdx >= list.length) return
    const temp = list[idx]
    list[idx] = list[swapIdx]
    list[swapIdx] = temp
    await saveSettings({ [target]: list } as Partial<SiteSettings>)
  }

  const deleteMenuLink = async (target: 'navLinks' | 'footerLinks', id: string) => {
    setConfirmDeleteKey(null)
    const nextList = (settings[target] || []).filter((item) => item.id !== id)
    if (editingLinkKey === id) setEditingLinkKey(null)
    await saveSettings({ [target]: nextList } as Partial<SiteSettings>)
  }

  const renderMenuManager = (
    target: 'navLinks' | 'footerLinks',
    title: string,
    description: string
  ) => {
    const list = settings[target] || []
    const src = target === 'navLinks' ? newNavLink : newFooterLink
    const setSrc = target === 'navLinks' ? setNewNavLink : setNewFooterLink

    return (
      <div className="adm-card">
        <div className="adm-card-head">
          <div>
            <h2>
              {title} ({list.length})
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: 13, marginTop: 2 }}>{description}</p>
          </div>
        </div>

        <div className="adm-add-social-bar">
          <div className="adm-field" style={{ marginBottom: 0 }}>
            <label className="adm-label">Link Label</label>
            <input
              className="adm-input"
              placeholder="e.g. Case Studies"
              value={src.label}
              onChange={(e) => setSrc({ ...src, label: e.target.value })}
            />
          </div>
          <div className="adm-field" style={{ marginBottom: 0 }}>
            <label className="adm-label">URL or Section (#id)</label>
            <input
              className="adm-input"
              placeholder="#expertise or https://..."
              value={src.href}
              onChange={(e) => setSrc({ ...src, href: e.target.value })}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addMenuLink(target)
                }
              }}
            />
          </div>
          <label className="adm-check" style={{ margin: '0 0 10px' }}>
            <input
              type="checkbox"
              checked={src.external}
              onChange={(e) => setSrc({ ...src, external: e.target.checked })}
            />
            New tab
          </label>
          <button
            type="button"
            className="adm-btn primary"
            onClick={() => addMenuLink(target)}
            disabled={saving}
          >
            <Plus size={15} /> Add Link
          </button>
        </div>

        <div className="adm-item-list">
          {list.map((link, idx) => {
            const isEditing = editingLinkKey === link.id
            return (
              <div
                key={link.id}
                className={`adm-item-row ${isEditing ? 'selected' : ''}`}
              >
                {isEditing ? (
                  <div className="adm-inline-social-row">
                    <input
                      className="adm-input"
                      autoFocus
                      value={linkDraft.label}
                      onChange={(e) => setLinkDraft({ ...linkDraft, label: e.target.value })}
                    />
                    <input
                      className="adm-input"
                      value={linkDraft.href}
                      onChange={(e) => setLinkDraft({ ...linkDraft, href: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEditedMenuLink(target)
                        if (e.key === 'Escape') setEditingLinkKey(null)
                      }}
                    />
                    <label className="adm-check" style={{ margin: 0 }}>
                      <input
                        type="checkbox"
                        checked={Boolean(linkDraft.external)}
                        onChange={(e) =>
                          setLinkDraft({ ...linkDraft, external: e.target.checked })
                        }
                      />
                      New tab
                    </label>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn primary sm"
                        onClick={() => saveEditedMenuLink(target)}
                        disabled={saving}
                      >
                        <Save size={13} /> Save
                      </button>
                      <button
                        type="button"
                        className="adm-btn sm"
                        onClick={() => setEditingLinkKey(null)}
                      >
                        <X size={13} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="adm-item-meta">
                      <h4>{link.label}</h4>
                      <p>
                        {link.href}
                        {link.external ? ' · opens in new tab' : ''}
                      </p>
                    </div>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn sm"
                        title="Move up"
                        disabled={idx === 0 || saving}
                        onClick={() => moveMenuLink(target, idx, -1)}
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="adm-btn sm"
                        title="Move down"
                        disabled={idx === list.length - 1 || saving}
                        onClick={() => moveMenuLink(target, idx, 1)}
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="adm-btn sm"
                        onClick={() => {
                          setConfirmDeleteKey(null)
                          setEditingLinkKey(link.id)
                          setLinkDraft({ ...link })
                        }}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      <DeleteButton
                        itemKey={`${target}-${link.id}`}
                        confirmKey={confirmDeleteKey}
                        onRequest={setConfirmDeleteKey}
                        onCancel={() => setConfirmDeleteKey(null)}
                        onConfirm={() => deleteMenuLink(target, link.id)}
                        disabled={saving}
                      />
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const renderThemePicker = () => (
    <div className="adm-card">
      <div className="adm-card-head">
        <h2 style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <Palette size={18} style={{ color: 'var(--sea)' }} /> Default Website Theme
        </h2>
        <button
          type="button"
          className="adm-btn primary sm"
          onClick={() => saveSettings()}
          disabled={saving}
        >
          <Save size={14} /> {saving ? 'Saving…' : 'Save Theme'}
        </button>
      </div>
      <div className="theme-picker-grid">
        <button
          type="button"
          className={`theme-choice ${settings.defaultTheme === 'light' ? 'active' : ''}`}
          onClick={() => chooseDefaultTheme('light')}
        >
          <div className="theme-swatch light">
            <span className="swatch-bar" />
            <span className="swatch-pill" />
          </div>
          <div className="theme-choice-head">
            <strong>
              <Sun size={16} /> Glacial Light
            </strong>
            {settings.defaultTheme === 'light' && (
              <span className="theme-choice-tag">Default</span>
            )}
          </div>
          <p>Mint-pearl canvas with deep emerald Three.js terrain and crisp dark ink.</p>
        </button>

        <button
          type="button"
          className={`theme-choice ${settings.defaultTheme === 'dark' ? 'active' : ''}`}
          onClick={() => chooseDefaultTheme('dark')}
        >
          <div className="theme-swatch dark">
            <span className="swatch-bar" />
            <span className="swatch-pill" />
          </div>
          <div className="theme-choice-head">
            <strong>
              <Moon size={16} /> Obsidian Dark
            </strong>
            {settings.defaultTheme === 'dark' && (
              <span className="theme-choice-tag">Default</span>
            )}
          </div>
          <p>Midnight navy cinema backdrop with electric mint particles &amp; starfield.</p>
        </button>
      </div>
    </div>
  )

  return (
    <div className="adm-shell">
      {/* Sidebar */}
      <aside className="adm-sidebar">
        <div className="adm-brand">
          <span className="logo-mark" style={{ width: 32, height: 30 }}>
            <img src="/v.svg" width="22" height="20" alt="" />
          </span>
          {settings.brandName}
          <span className="adm-brand-badge">CMS</span>
        </div>

        <nav className="adm-nav">
          <button
            type="button"
            className={tab === 'overview' ? 'active' : ''}
            onClick={() => setTab('overview')}
          >
            <LayoutDashboard size={17} /> Overview
          </button>
          <button
            type="button"
            className={tab === 'hero' ? 'active' : ''}
            onClick={() => setTab('hero')}
          >
            <Sparkles size={17} /> Hero &amp; Stats
          </button>
          <button
            type="button"
            className={tab === 'expertise' ? 'active' : ''}
            onClick={() => setTab('expertise')}
          >
            <Layers size={17} /> Expertise
          </button>
          <button
            type="button"
            className={tab === 'experience' ? 'active' : ''}
            onClick={() => setTab('experience')}
          >
            <Briefcase size={17} /> Experience
          </button>
          <button
            type="button"
            className={tab === 'education' ? 'active' : ''}
            onClick={() => setTab('education')}
          >
            <GraduationCap size={17} /> Education &amp; Skills
          </button>
          <button
            type="button"
            className={tab === 'about' ? 'active' : ''}
            onClick={() => setTab('about')}
          >
            <UserCheck size={17} /> About &amp; Contact
          </button>
          <button
            type="button"
            className={tab === 'resume' ? 'active' : ''}
            onClick={() => setTab('resume')}
          >
            <FileText size={17} /> Resume &amp; Socials
          </button>
          <button
            type="button"
            className={tab === 'navigation' ? 'active' : ''}
            onClick={() => setTab('navigation')}
          >
            <Navigation size={17} /> Navbar &amp; Footer
          </button>
          <button
            type="button"
            className={tab === 'settings' ? 'active' : ''}
            onClick={() => setTab('settings')}
          >
            <Settings size={17} /> Theme &amp; SEO
          </button>
        </nav>

        <div className={`adm-db-pill ${dbMeta.source === 'mongodb' ? 'ok' : 'warn'}`}>
          <i />
          <div style={{ color: 'var(--ink-strong)', fontWeight: 700, fontSize: 12 }}>
            {dbMeta.source === 'mongodb' ? 'Live Sync Connected' : 'Preview Mode'}
          </div>
        </div>

        <div className="adm-side-actions">
          <Link href="/" target="_blank">
            <ExternalLink size={14} /> View Site
          </Link>
          <button type="button" onClick={handleLogout} title="Sign out">
            <LogOut size={14} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="adm-main">
        {dbMeta.source !== 'mongodb' && (
          <div className="adm-banner warn">
            <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Live database is currently offline.</strong> Changes cannot be saved until the
              connection is restored.
            </div>
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <>
            <div className="adm-header">
              <div>
                <small>Dashboard</small>
                <h1>Welcome back, {user.name}</h1>
                <p>Manage every section of your portfolio cleanly from one place.</p>
              </div>
              {confirmReset ? (
                <div className="adm-confirm-group">
                  <button
                    type="button"
                    className="adm-btn danger solid"
                    onClick={handleSeedReset}
                    disabled={saving}
                  >
                    <Check size={14} /> Confirm Reset
                  </button>
                  <button
                    type="button"
                    className="adm-btn"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="adm-btn"
                  onClick={() => setConfirmReset(true)}
                  disabled={saving}
                >
                  <RotateCcw size={15} /> Reset to Resume Defaults
                </button>
              )}
            </div>

            {renderThemePicker()}

            <div className="adm-kpi-grid">
              <div className="adm-kpi">
                <strong>{expertise.length}</strong>
                <span>Expertise Cards</span>
              </div>
              <div className="adm-kpi">
                <strong>{experiences.length}</strong>
                <span>Work Experiences</span>
              </div>
              <div className="adm-kpi">
                <strong>{competencies.length}</strong>
                <span>Core Competencies</span>
              </div>
              <div className="adm-kpi">
                <strong>{education.length}</strong>
                <span>Education Records</span>
              </div>
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Quick Actions</h2>
              </div>
              <div className="adm-quick-grid">
                <button type="button" className="adm-quick-btn" onClick={() => setTab('hero')}>
                  <div>
                    <strong>Hero &amp; Stats</strong>
                    <span>Update headline, intro &amp; numbers</span>
                  </div>
                  <ArrowRight size={16} />
                </button>
                <button type="button" className="adm-quick-btn" onClick={() => setTab('expertise')}>
                  <div>
                    <strong>Expertise Cards</strong>
                    <span>Add, edit, or remove services</span>
                  </div>
                  <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="adm-quick-btn"
                  onClick={() => setTab('experience')}
                >
                  <div>
                    <strong>Work Experience</strong>
                    <span>Manage roles &amp; bullet highlights</span>
                  </div>
                  <ArrowRight size={16} />
                </button>
                <button type="button" className="adm-quick-btn" onClick={() => setTab('education')}>
                  <div>
                    <strong>Education &amp; Skills</strong>
                    <span>Inline edit skills &amp; qualifications</span>
                  </div>
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}

        {/* HERO & STATS */}
        {tab === 'hero' && (
          <>
            <div className="adm-header">
              <div>
                <small>Section 00 / Hero</small>
                <h1>Hero &amp; Stats</h1>
                <p>Edit the opening headline, summary, buttons, and KPI counters.</p>
              </div>
              <button
                type="button"
                className="adm-btn primary"
                onClick={() => saveSettings()}
                disabled={saving}
              >
                <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>

            <div className="adm-card">
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Brand Name</label>
                  <input
                    className="adm-input"
                    value={settings.brandName}
                    onChange={(e) => setSettings({ ...settings, brandName: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Hero Location / Eyebrow</label>
                  <input
                    className="adm-input"
                    value={settings.heroEyebrow}
                    onChange={(e) => setSettings({ ...settings, heroEyebrow: e.target.value })}
                  />
                </div>
              </div>

              <div className="adm-grid-3">
                <div className="adm-field">
                  <label className="adm-label">Display Name</label>
                  <input
                    className="adm-input"
                    value={settings.heroName}
                    onChange={(e) => setSettings({ ...settings, heroName: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Role Line 1</label>
                  <input
                    className="adm-input"
                    value={settings.heroRoleLine1}
                    onChange={(e) => setSettings({ ...settings, heroRoleLine1: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Role Line 2 (Accent)</label>
                  <input
                    className="adm-input"
                    value={settings.heroRoleLine2}
                    onChange={(e) => setSettings({ ...settings, heroRoleLine2: e.target.value })}
                  />
                </div>
              </div>

              <div className="adm-field">
                <label className="adm-label">Tagline</label>
                <input
                  className="adm-input"
                  value={settings.heroTagline}
                  onChange={(e) => setSettings({ ...settings, heroTagline: e.target.value })}
                />
              </div>

              <TipTapEditor
                label="Hero Summary"
                hint="Paste plain text to auto-highlight SEO metrics & keywords"
                value={settings.heroSummaryHtml}
                onChange={(html) => setSettings({ ...settings, heroSummaryHtml: html })}
                minHeight={110}
              />

              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Primary Button Label</label>
                  <input
                    className="adm-input"
                    value={settings.heroPrimaryCtaLabel}
                    onChange={(e) =>
                      setSettings({ ...settings, heroPrimaryCtaLabel: e.target.value })
                    }
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Secondary Button Label</label>
                  <input
                    className="adm-input"
                    value={settings.heroSecondaryCtaLabel}
                    onChange={(e) =>
                      setSettings({ ...settings, heroSecondaryCtaLabel: e.target.value })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Hero Stats Bar</h2>
                <button
                  type="button"
                  className="adm-btn sm"
                  onClick={() =>
                    setSettings({
                      ...settings,
                      stats: [...settings.stats, { value: '100%', label: 'New Metric' }],
                    })
                  }
                >
                  <Plus size={14} /> Add Stat
                </button>
              </div>
              {settings.stats.map((st, idx) => (
                <div key={idx} className="adm-stat-row">
                  <div className="adm-field" style={{ marginBottom: 0 }}>
                    <label className="adm-label">Value</label>
                    <input
                      className="adm-input"
                      value={st.value}
                      onChange={(e) => {
                        const next = [...settings.stats]
                        next[idx] = { ...next[idx], value: e.target.value }
                        setSettings({ ...settings, stats: next })
                      }}
                    />
                  </div>
                  <div className="adm-field" style={{ marginBottom: 0 }}>
                    <label className="adm-label">Label</label>
                    <input
                      className="adm-input"
                      value={st.label}
                      onChange={(e) => {
                        const next = [...settings.stats]
                        next[idx] = { ...next[idx], label: e.target.value }
                        setSettings({ ...settings, stats: next })
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="adm-btn danger sm"
                    onClick={() =>
                      setSettings({
                        ...settings,
                        stats: settings.stats.filter((_, i) => i !== idx),
                      })
                    }
                  >
                    <Trash2 size={13} /> Delete
                  </button>
                </div>
              ))}
              <div className="adm-save-bar">
                <span>Click Save Changes to apply Hero &amp; Stats updates live.</span>
                <button
                  type="button"
                  className="adm-btn primary sm"
                  onClick={() => saveSettings()}
                  disabled={saving}
                >
                  <Save size={14} /> {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* EXPERTISE */}
        {tab === 'expertise' && (
          <>
            <div className="adm-header">
              <div>
                <small>Section 01 / Expertise</small>
                <h1>Expertise Cards</h1>
                <p>Click Edit on any card below to load it into the editor and save changes.</p>
              </div>
              <button type="button" className="adm-btn primary" onClick={() => selectExpertise(null)}>
                <Plus size={15} /> Add New Card
              </button>
            </div>

            <div
              ref={expertiseFormRef}
              className={`adm-card adm-editor-card ${selExpId !== 'new' ? 'editing' : ''}`}
            >
              {selExpId !== 'new' && (
                <div className="adm-editing-banner">
                  <span>
                    <Pencil size={13} /> Editing: <strong>{expDraft.title || 'Expertise Card'}</strong>
                  </span>
                  <button type="button" className="adm-btn sm" onClick={() => selectExpertise(null)}>
                    <X size={13} /> Cancel Edit
                  </button>
                </div>
              )}
              <div className="adm-card-head">
                <h2>{selExpId === 'new' ? 'Add Expertise Card' : 'Update Expertise Card'}</h2>
                <button
                  type="button"
                  className="adm-btn primary"
                  onClick={saveExpertise}
                  disabled={saving}
                >
                  <Save size={15} />{' '}
                  {saving ? 'Saving…' : selExpId === 'new' ? 'Save New Card' : 'Save Changes'}
                </button>
              </div>
              <div className="adm-grid-3">
                <div className="adm-field">
                  <label className="adm-label">Title</label>
                  <input
                    ref={expertiseTitleRef}
                    className="adm-input"
                    placeholder="e.g. Technical SEO & Audits"
                    value={expDraft.title}
                    onChange={(e) => setExpDraft({ ...expDraft, title: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Icon</label>
                  <select
                    className="adm-select"
                    value={expDraft.icon}
                    onChange={(e) =>
                      setExpDraft({ ...expDraft, icon: e.target.value as ExpertiseIconKey })
                    }
                  >
                    {EXPERTISE_ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="adm-field">
                  <label className="adm-label">Order</label>
                  <input
                    className="adm-input"
                    type="number"
                    value={expDraft.order}
                    onChange={(e) => setExpDraft({ ...expDraft, order: Number(e.target.value) })}
                  />
                </div>
              </div>
              <div className="adm-field">
                <label className="adm-label">Tags (comma separated)</label>
                <input
                  className="adm-input"
                  placeholder="Technical SEO, Core Web Vitals, Site Audits"
                  value={expTagsInput}
                  onChange={(e) => setExpTagsInput(e.target.value)}
                />
              </div>
              <TipTapEditor
                label="Description"
                value={expDraft.descriptionHtml}
                onChange={(html) => setExpDraft({ ...expDraft, descriptionHtml: html })}
                minHeight={105}
              />
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>All Expertise Cards ({expertise.length})</h2>
              </div>
              <div className="adm-item-list">
                {expertise.map((item) => (
                  <div
                    key={item._id || item.title}
                    className={`adm-item-row ${selExpId === item._id ? 'selected' : ''}`}
                  >
                    <div className="adm-item-meta">
                      <h4>{item.title}</h4>
                      <p>
                        Order #{item.order} · {(item.tags || []).join(' · ')}
                      </p>
                    </div>
                    <div className="adm-row-actions">
                      <button
                        type="button"
                        className="adm-btn sm"
                        onClick={() => selectExpertise(item)}
                      >
                        <Pencil size={13} /> Edit
                      </button>
                      {item._id && (
                        <DeleteButton
                          itemKey={`exp-${item._id}`}
                          confirmKey={confirmDeleteKey}
                          onRequest={setConfirmDeleteKey}
                          onCancel={() => setConfirmDeleteKey(null)}
                          onConfirm={() => deleteExpertise(item._id!)}
                          disabled={saving}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* EXPERIENCE */}
        {tab === 'experience' && (
          <>
            <div className="adm-header">
              <div>
                <small>Section 02 / Career Timeline</small>
                <h1>Work Experience</h1>
                <p>Click Edit on any role to load it above, update bullets, and click Save Changes.</p>
              </div>
              <button type="button" className="adm-btn primary" onClick={() => selectJob(null)}>
                <Plus size={15} /> Add New Role
              </button>
            </div>

            <div
              ref={experienceFormRef}
              className={`adm-card adm-editor-card ${selJobId !== 'new' ? 'editing' : ''}`}
            >
              {selJobId !== 'new' && (
                <div className="adm-editing-banner">
                  <span>
                    <Pencil size={13} /> Editing: <strong>{jobDraft.company || 'Role'}</strong>
                  </span>
                  <button type="button" className="adm-btn sm" onClick={() => selectJob(null)}>
                    <X size={13} /> Cancel Edit
                  </button>
                </div>
              )}
              <div className="adm-card-head">
                <h2>{selJobId === 'new' ? 'Add Work Experience' : 'Update Work Experience'}</h2>
                <button type="button" className="adm-btn primary" onClick={saveJob} disabled={saving}>
                  <Save size={15} />{' '}
                  {saving ? 'Saving…' : selJobId === 'new' ? 'Save New Role' : 'Save Changes'}
                </button>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Company Name</label>
                  <input
                    ref={experienceCompanyRef}
                    className="adm-input"
                    placeholder="e.g. Kesya International Pvt. Ltd."
                    value={jobDraft.company}
                    onChange={(e) => setJobDraft({ ...jobDraft, company: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Role / Designation</label>
                  <input
                    className="adm-input"
                    placeholder="e.g. Digital Marketing Head & SEO Specialist"
                    value={jobDraft.role}
                    onChange={(e) => setJobDraft({ ...jobDraft, role: e.target.value })}
                  />
                </div>
              </div>
              <div className="adm-grid-3">
                <div className="adm-field">
                  <label className="adm-label">Period</label>
                  <input
                    className="adm-input"
                    placeholder="e.g. 2026 — Present"
                    value={jobDraft.period}
                    onChange={(e) => setJobDraft({ ...jobDraft, period: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Location</label>
                  <input
                    className="adm-input"
                    value={jobDraft.location || ''}
                    onChange={(e) => setJobDraft({ ...jobDraft, location: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Order (0 = top)</label>
                  <input
                    className="adm-input"
                    type="number"
                    value={jobDraft.order}
                    onChange={(e) => setJobDraft({ ...jobDraft, order: Number(e.target.value) })}
                  />
                </div>
              </div>

              <div className="adm-field">
                <LogoUploader
                  label="Company Logo (Upload — auto-resized — or Paste Image URL)"
                  value={jobDraft.logoUrl || ''}
                  onChange={(url) => setJobDraft({ ...jobDraft, logoUrl: url })}
                  onError={(msg) => notify('err', msg)}
                  fallbackText={jobDraft.company || 'C'}
                />
              </div>

              <TipTapEditor
                label="Role Summary"
                value={jobDraft.summaryHtml}
                onChange={(html) => setJobDraft({ ...jobDraft, summaryHtml: html })}
                minHeight={85}
              />

              <TipTapEditor
                label="Key Responsibilities & Achievements"
                hint="Paste plain bullet lines — auto-converted to themed lists"
                value={jobDraft.highlightsHtml}
                onChange={(html) => setJobDraft({ ...jobDraft, highlightsHtml: html })}
                minHeight={160}
              />
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>All Roles ({experiences.length})</h2>
              </div>
              <div className="adm-item-list">
                {experiences.map((job) => (
                  <div
                    key={job._id || job.company}
                    className={`adm-item-row ${selJobId === job._id ? 'selected' : ''}`}
                  >
                    <div className="adm-social-item">
                      <div className="logo-uploader-preview" style={{ width: 42, height: 42 }}>
                        {job.logoUrl ? (
                          <img src={job.logoUrl} alt="" />
                        ) : (
                          <span className="logo-uploader-fallback">
                            {(job.company || '?').slice(0, 1).toUpperCase()}
                          </span>
                        )}
                      </div>
                      <div className="adm-item-meta">
                        <h4>{job.company}</h4>
                        <p>
                          {job.period} · {job.role} · Order #{job.order}
                        </p>
                      </div>
                    </div>
                    <div className="adm-row-actions">
                      <button type="button" className="adm-btn sm" onClick={() => selectJob(job)}>
                        <Pencil size={13} /> Edit
                      </button>
                      {job._id && (
                        <DeleteButton
                          itemKey={`job-${job._id}`}
                          confirmKey={confirmDeleteKey}
                          onRequest={setConfirmDeleteKey}
                          onCancel={() => setConfirmDeleteKey(null)}
                          onConfirm={() => deleteJob(job._id!)}
                          disabled={saving}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* EDUCATION & SKILLS */}
        {tab === 'education' && (
          <>
            <div className="adm-header">
              <div>
                <small>Section 03 / Credentials &amp; Toolkit</small>
                <h1>Education &amp; Core Competencies</h1>
                <p>Edit skills directly inline — click Edit, adjust, and hit Save.</p>
              </div>
            </div>

            {/* Competencies with true inline row editing */}
            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Technical Core Competencies ({competencies.length})</h2>
              </div>
              <div className="adm-add-comp-bar">
                <div className="adm-field" style={{ marginBottom: 0 }}>
                  <label className="adm-label">Add New Competency</label>
                  <input
                    className="adm-input"
                    placeholder="e.g. Schema Markup & Structured Data"
                    value={newCompName}
                    onChange={(e) => setNewCompName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addCompetency()
                      }
                    }}
                  />
                </div>
                <div className="adm-field" style={{ marginBottom: 0 }}>
                  <label className="adm-label">Category</label>
                  <select
                    className="adm-select"
                    value={newCompCat}
                    onChange={(e) => setNewCompCat(e.target.value)}
                  >
                    {COMP_CATEGORIES.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  className="adm-btn primary"
                  onClick={addCompetency}
                  disabled={saving}
                >
                  <Plus size={15} /> Add Skill
                </button>
              </div>
              <div style={{ marginTop: -8, marginBottom: 18, display: 'grid', gap: 12 }}>
                <div className="adm-grid-2" style={{ alignItems: 'end' }}>
                  <div className="adm-field" style={{ marginBottom: 0 }}>
                    <label className="adm-label">Skill Icon (True-Color Preset)</label>
                    <div className="adm-social-select-wrap">
                      <span
                        className="logo-uploader-preview"
                        style={{ width: 40, height: 40 }}
                        title="Icon preview"
                      >
                        <SkillIcon iconKey={newCompIcon} name={newCompName} size={22} />
                      </span>
                      <select
                        className="adm-select"
                        value={newCompIcon}
                        onChange={(e) => setNewCompIcon(e.target.value)}
                      >
                        {SKILL_ICON_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <LogoUploader
                    label="Or Custom Logo (Upload / Image URL)"
                    value={newCompLogo}
                    onChange={setNewCompLogo}
                    onError={(msg) => notify('err', msg)}
                    fallbackText={newCompName || 'S'}
                  />
                </div>
              </div>

              <div className="adm-item-list">
                {competencies.map((comp) => {
                  const isEditing = inlineCompId === comp._id
                  return (
                    <div
                      key={comp._id || comp.name}
                      className={`adm-item-row ${isEditing ? 'selected' : ''}`}
                    >
                      {isEditing ? (
                        <div style={{ width: '100%', display: 'grid', gap: 10 }}>
                          <div className="adm-inline-edit-row">
                            <input
                              className="adm-input"
                              autoFocus
                              value={inlineCompDraft.name}
                              onChange={(e) =>
                                setInlineCompDraft({ ...inlineCompDraft, name: e.target.value })
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveInlineCompEdit()
                                if (e.key === 'Escape') setInlineCompId(null)
                              }}
                            />
                            <select
                              className="adm-select"
                              value={inlineCompDraft.category}
                              onChange={(e) =>
                                setInlineCompDraft({ ...inlineCompDraft, category: e.target.value })
                              }
                            >
                              {COMP_CATEGORIES.map((c) => (
                                <option key={c}>{c}</option>
                              ))}
                            </select>
                            <input
                              className="adm-input"
                              type="number"
                              title="Order"
                              style={{ maxWidth: 82 }}
                              value={inlineCompDraft.order}
                              onChange={(e) =>
                                setInlineCompDraft({
                                  ...inlineCompDraft,
                                  order: Number(e.target.value),
                                })
                              }
                            />
                            <div className="adm-row-actions">
                              <button
                                type="button"
                                className="adm-btn primary sm"
                                onClick={saveInlineCompEdit}
                                disabled={saving}
                              >
                                <Save size={13} /> Save
                              </button>
                              <button
                                type="button"
                                className="adm-btn sm"
                                onClick={() => setInlineCompId(null)}
                              >
                                <X size={13} />
                              </button>
                            </div>
                          </div>
                          <div className="adm-grid-2" style={{ alignItems: 'center' }}>
                            <div className="adm-social-select-wrap">
                              <span
                                className="logo-uploader-preview"
                                style={{ width: 36, height: 36 }}
                                title="True-color icon preview"
                              >
                                <SkillIcon
                                  iconKey={inlineCompDraft.icon}
                                  name={inlineCompDraft.name}
                                  size={20}
                                />
                              </span>
                              <select
                                className="adm-select"
                                value={inlineCompDraft.icon || 'auto'}
                                onChange={(e) =>
                                  setInlineCompDraft({ ...inlineCompDraft, icon: e.target.value })
                                }
                              >
                                {SKILL_ICON_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <LogoUploader
                              compact
                              value={inlineCompDraft.logoUrl || ''}
                              onChange={(url) =>
                                setInlineCompDraft({ ...inlineCompDraft, logoUrl: url })
                              }
                              onError={(msg) => notify('err', msg)}
                              fallbackText={inlineCompDraft.name || 'S'}
                            />
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="adm-social-item">
                            <div className="logo-uploader-preview" style={{ width: 36, height: 36 }}>
                              {comp.logoUrl ? (
                                <img src={comp.logoUrl} alt="" />
                              ) : (
                                <SkillIcon iconKey={comp.icon} name={comp.name} size={20} />
                              )}
                            </div>
                            <div className="adm-item-meta">
                              <h4>{comp.name}</h4>
                              <p>
                                {comp.category} · Order #{comp.order}
                              </p>
                            </div>
                          </div>
                          <div className="adm-row-actions">
                            <button
                              type="button"
                              className="adm-btn sm"
                              onClick={() => startInlineCompEdit(comp)}
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            {comp._id && (
                              <DeleteButton
                                itemKey={`comp-${comp._id}`}
                                confirmKey={confirmDeleteKey}
                                onRequest={setConfirmDeleteKey}
                                onCancel={() => setConfirmDeleteKey(null)}
                                onConfirm={() => deleteCompetency(comp._id!)}
                                disabled={saving}
                              />
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Education */}
            <div
              ref={educationFormRef}
              className={`adm-card adm-editor-card ${selEduId !== 'new' ? 'editing' : ''}`}
            >
              {selEduId !== 'new' && (
                <div className="adm-editing-banner">
                  <span>
                    <Pencil size={13} /> Editing: <strong>{eduDraft.degree || 'Education'}</strong>
                  </span>
                  <button type="button" className="adm-btn sm" onClick={() => selectEdu(null)}>
                    <X size={13} /> Cancel Edit
                  </button>
                </div>
              )}
              <div className="adm-card-head">
                <h2>{selEduId === 'new' ? 'Add Education' : 'Update Education'}</h2>
                <button type="button" className="adm-btn primary" onClick={saveEdu} disabled={saving}>
                  <Save size={15} />{' '}
                  {saving ? 'Saving…' : selEduId === 'new' ? 'Save Education' : 'Save Changes'}
                </button>
              </div>
              <div className="adm-grid-3">
                <div className="adm-field">
                  <label className="adm-label">Degree / Qualification</label>
                  <input
                    ref={educationDegreeRef}
                    className="adm-input"
                    value={eduDraft.degree}
                    onChange={(e) => setEduDraft({ ...eduDraft, degree: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Institution / Board</label>
                  <input
                    className="adm-input"
                    value={eduDraft.institution}
                    onChange={(e) => setEduDraft({ ...eduDraft, institution: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Badge Label</label>
                  <input
                    className="adm-input"
                    value={eduDraft.badge}
                    onChange={(e) => setEduDraft({ ...eduDraft, badge: e.target.value })}
                  />
                </div>
              </div>
              <TipTapEditor
                label="Details"
                value={eduDraft.detailHtml}
                onChange={(html) => setEduDraft({ ...eduDraft, detailHtml: html })}
                minHeight={85}
              />
              <div className="adm-item-list" style={{ marginTop: 18 }}>
                {education.map((edu) => (
                  <div
                    key={edu._id || edu.degree}
                    className={`adm-item-row ${selEduId === edu._id ? 'selected' : ''}`}
                  >
                    <div className="adm-item-meta">
                      <h4>{edu.degree}</h4>
                      <p>
                        {edu.institution} · {edu.badge}
                      </p>
                    </div>
                    <div className="adm-row-actions">
                      <button type="button" className="adm-btn sm" onClick={() => selectEdu(edu)}>
                        <Pencil size={13} /> Edit
                      </button>
                      {edu._id && (
                        <DeleteButton
                          itemKey={`edu-${edu._id}`}
                          confirmKey={confirmDeleteKey}
                          onRequest={setConfirmDeleteKey}
                          onCancel={() => setConfirmDeleteKey(null)}
                          onConfirm={() => deleteEdu(edu._id!)}
                          disabled={saving}
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ABOUT & CONTACT */}
        {tab === 'about' && (
          <>
            <div className="adm-header">
              <div>
                <small>Sections 04 &amp; 05</small>
                <h1>About, Personal Details &amp; Contact</h1>
                <p>Edit narrative bio, toggle personal details, and update contact links.</p>
              </div>
              <button
                type="button"
                className="adm-btn primary"
                onClick={() => saveSettings()}
                disabled={saving}
              >
                <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>

            <div className="adm-card">
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">About Eyebrow</label>
                  <input
                    className="adm-input"
                    value={settings.aboutEyebrow}
                    onChange={(e) => setSettings({ ...settings, aboutEyebrow: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">About Heading</label>
                  <input
                    className="adm-input"
                    value={settings.aboutHeading}
                    onChange={(e) => setSettings({ ...settings, aboutHeading: e.target.value })}
                  />
                </div>
              </div>
              <TipTapEditor
                label="About Narrative"
                value={settings.aboutHtml}
                onChange={(html) => setSettings({ ...settings, aboutHtml: html })}
                minHeight={145}
              />
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Personal Details</h2>
              </div>
              <label className="adm-check">
                <input
                  type="checkbox"
                  checked={settings.showPersonalDetails}
                  onChange={(e) =>
                    setSettings({ ...settings, showPersonalDetails: e.target.checked })
                  }
                />
                Show Personal Details card on the public portfolio website
              </label>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Full Name</label>
                  <input
                    className="adm-input"
                    value={settings.personalDetails.fullName}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        personalDetails: { ...settings.personalDetails, fullName: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Date of Birth</label>
                  <input
                    className="adm-input"
                    value={settings.personalDetails.dateOfBirth}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        personalDetails: {
                          ...settings.personalDetails,
                          dateOfBirth: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Father’s Name</label>
                  <input
                    className="adm-input"
                    value={settings.personalDetails.fatherName}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        personalDetails: {
                          ...settings.personalDetails,
                          fatherName: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Marital Status</label>
                  <input
                    className="adm-input"
                    value={settings.personalDetails.maritalStatus}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        personalDetails: {
                          ...settings.personalDetails,
                          maritalStatus: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Languages</label>
                  <input
                    className="adm-input"
                    value={settings.personalDetails.languages}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        personalDetails: { ...settings.personalDetails, languages: e.target.value },
                      })
                    }
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Permanent Address</label>
                  <input
                    className="adm-input"
                    value={settings.personalDetails.permanentAddress}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        personalDetails: {
                          ...settings.personalDetails,
                          permanentAddress: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Contact Details</h2>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Email</label>
                  <input
                    className="adm-input"
                    value={settings.email}
                    onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Website</label>
                  <input
                    className="adm-input"
                    value={settings.website}
                    onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Primary Phone</label>
                  <input
                    className="adm-input"
                    value={settings.phonePrimary}
                    onChange={(e) => setSettings({ ...settings, phonePrimary: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Secondary Phone</label>
                  <input
                    className="adm-input"
                    value={settings.phoneSecondary}
                    onChange={(e) => setSettings({ ...settings, phoneSecondary: e.target.value })}
                  />
                </div>
              </div>
              <TipTapEditor
                label="Contact Intro"
                value={settings.contactSubtextHtml}
                onChange={(html) => setSettings({ ...settings, contactSubtextHtml: html })}
                minHeight={95}
              />
              <div className="adm-field">
                <label className="adm-label">Footer Text</label>
                <input
                  className="adm-input"
                  value={settings.footerNote}
                  onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
                />
              </div>
              <div className="adm-save-bar">
                <span>Click Save Changes to update About &amp; Contact on the live site.</span>
                <button
                  type="button"
                  className="adm-btn primary sm"
                  onClick={() => saveSettings()}
                  disabled={saving}
                >
                  <Save size={14} /> {saving ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* RESUME & SOCIALS */}
        {tab === 'resume' && (
          <>
            <div className="adm-header">
              <div>
                <small>Resume &amp; Social Profiles</small>
                <h1>Resume Upload &amp; Social Links</h1>
                <p>Upload your PDF/DOC resume (or paste a link) and manage social media profile icons.</p>
              </div>
              <button
                type="button"
                className="adm-btn primary"
                onClick={() => saveSettings()}
                disabled={saving}
              >
                <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>

            {/* Resume Card */}
            <div className="adm-card">
              <div className="adm-card-head">
                <h2 style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <FileText size={18} style={{ color: 'var(--sea)' }} /> Resume / CV
                </h2>
              </div>

              <div className="adm-upload-box">
                <input
                  ref={resumeInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                  style={{ display: 'none' }}
                  onChange={(e) => handleResumeUpload(e.target.files?.[0])}
                />
                <div className="adm-upload-info">
                  <strong>
                    {settings.resumeFileName
                      ? `Uploaded: ${settings.resumeFileName}`
                      : settings.resumeUrl
                      ? 'External resume link active'
                      : 'Upload your resume file'}
                  </strong>
                  <span>PDF, DOC, or DOCX up to 8 MB. Saved directly in your database.</span>
                </div>
                <div className="adm-row-actions">
                  <button
                    type="button"
                    className="adm-btn primary sm"
                    onClick={() => resumeInputRef.current?.click()}
                    disabled={uploadingResume}
                  >
                    <Upload size={14} />{' '}
                    {uploadingResume
                      ? 'Uploading…'
                      : settings.resumeUrl
                      ? 'Replace File'
                      : 'Upload Resume'}
                  </button>
                  {settings.resumeUrl && (
                    <a
                      href={settings.resumeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="adm-btn sm"
                    >
                      <Download size={14} /> Preview
                    </a>
                  )}
                  {settings.resumeUrl && (
                    <DeleteButton
                      itemKey="resume-main"
                      confirmKey={confirmDeleteKey}
                      onRequest={setConfirmDeleteKey}
                      onCancel={() => setConfirmDeleteKey(null)}
                      onConfirm={handleResumeRemove}
                      disabled={saving}
                    />
                  )}
                </div>
              </div>

              <div className="adm-grid-2" style={{ marginTop: 18 }}>
                <div className="adm-field" style={{ marginBottom: 0 }}>
                  <label className="adm-label">Or Paste External Resume Link</label>
                  <input
                    className="adm-input"
                    placeholder="https://drive.google.com/file/d/..."
                    value={settings.resumeUrl}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        resumeUrl: e.target.value,
                        resumeFileName: e.target.value.startsWith('/api/resume')
                          ? settings.resumeFileName
                          : '',
                      })
                    }
                  />
                </div>
                <div className="adm-field" style={{ marginBottom: 0 }}>
                  <label className="adm-label">Button Label</label>
                  <input
                    className="adm-input"
                    placeholder="Download Resume"
                    value={settings.resumeLabel}
                    onChange={(e) => setSettings({ ...settings, resumeLabel: e.target.value })}
                  />
                </div>
              </div>
              <div className="adm-save-bar">
                <span>Leave link empty to hide the resume button on your portfolio.</span>
                <button
                  type="button"
                  className="adm-btn primary sm"
                  onClick={() => saveSettings()}
                  disabled={saving}
                >
                  <Save size={14} /> Save Resume Settings
                </button>
              </div>
            </div>

            {/* Social Media Profiles Card */}
            <div className="adm-card">
              <div className="adm-card-head">
                <h2 style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <Share2 size={18} style={{ color: 'var(--sea)' }} /> Social Media Profiles (
                  {(settings.socialLinks || []).length})
                </h2>
              </div>

              <div className="adm-add-social-bar">
                <div className="adm-field" style={{ marginBottom: 0 }}>
                  <label className="adm-label">Platform &amp; Icon</label>
                  <div className="adm-social-select-wrap">
                    <span className="adm-social-preview-icon">
                      <SocialIcon platform={newSocial.platform} size={17} />
                    </span>
                    <select
                      className="adm-select"
                      value={newSocial.platform}
                      onChange={(e) =>
                        setNewSocial({
                          ...newSocial,
                          platform: e.target.value as SocialPlatformKey,
                        })
                      }
                    >
                      {SOCIAL_PLATFORM_OPTIONS.map((p) => (
                        <option key={p.value} value={p.value}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="adm-field" style={{ marginBottom: 0 }}>
                  <label className="adm-label">Label (optional)</label>
                  <input
                    className="adm-input"
                    placeholder={getPlatformLabel(newSocial.platform)}
                    value={newSocial.label}
                    onChange={(e) => setNewSocial({ ...newSocial, label: e.target.value })}
                  />
                </div>
                <div className="adm-field" style={{ marginBottom: 0 }}>
                  <label className="adm-label">Profile URL</label>
                  <input
                    className="adm-input"
                    placeholder={
                      SOCIAL_PLATFORM_OPTIONS.find((p) => p.value === newSocial.platform)
                        ?.placeholder || 'https://...'
                    }
                    value={newSocial.url}
                    onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addSocialLink()
                      }
                    }}
                  />
                </div>
                <button
                  type="button"
                  className="adm-btn primary"
                  onClick={addSocialLink}
                  disabled={saving}
                >
                  <Plus size={15} /> Add Profile
                </button>
              </div>

              {(settings.socialLinks || []).length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: 13.5, marginTop: 8 }}>
                  No social profiles added yet. Choose a platform above and paste your profile link.
                </p>
              ) : (
                <div className="adm-item-list">
                  {(settings.socialLinks || []).map((link) => {
                    const isEditing = editingSocialId === link.id
                    return (
                      <div
                        key={link.id}
                        className={`adm-item-row ${isEditing ? 'selected' : ''}`}
                      >
                        {isEditing ? (
                          <div className="adm-inline-social-row">
                            <select
                              className="adm-select"
                              value={socialDraft.platform}
                              onChange={(e) =>
                                setSocialDraft({
                                  ...socialDraft,
                                  platform: e.target.value as SocialPlatformKey,
                                })
                              }
                            >
                              {SOCIAL_PLATFORM_OPTIONS.map((p) => (
                                <option key={p.value} value={p.value}>
                                  {p.label}
                                </option>
                              ))}
                            </select>
                            <input
                              className="adm-input"
                              placeholder="Label"
                              value={socialDraft.label}
                              onChange={(e) =>
                                setSocialDraft({ ...socialDraft, label: e.target.value })
                              }
                            />
                            <input
                              className="adm-input"
                              placeholder="https://..."
                              value={socialDraft.url}
                              onChange={(e) =>
                                setSocialDraft({ ...socialDraft, url: e.target.value })
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') saveEditedSocial()
                                if (e.key === 'Escape') setEditingSocialId(null)
                              }}
                            />
                            <div className="adm-row-actions">
                              <button
                                type="button"
                                className="adm-btn primary sm"
                                onClick={saveEditedSocial}
                                disabled={saving}
                              >
                                <Save size={13} /> Save
                              </button>
                              <button
                                type="button"
                                className="adm-btn sm"
                                onClick={() => setEditingSocialId(null)}
                              >
                                <X size={13} />
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <div className="adm-social-item">
                              <span className="adm-social-preview-icon">
                                <SocialIcon platform={link.platform} size={18} />
                              </span>
                              <div className="adm-item-meta">
                                <h4>{link.label || getPlatformLabel(link.platform)}</h4>
                                <p>{link.url}</p>
                              </div>
                            </div>
                            <div className="adm-row-actions">
                              <button
                                type="button"
                                className="adm-btn sm"
                                onClick={() => {
                                  setConfirmDeleteKey(null)
                                  setEditingSocialId(link.id)
                                  setSocialDraft({ ...link })
                                }}
                              >
                                <Pencil size={13} /> Edit
                              </button>
                              <DeleteButton
                                itemKey={`social-${link.id}`}
                                confirmKey={confirmDeleteKey}
                                onRequest={setConfirmDeleteKey}
                                onCancel={() => setConfirmDeleteKey(null)}
                                onConfirm={() => deleteSocialLink(link.id)}
                                disabled={saving}
                              />
                            </div>
                          </>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {/* NAVBAR & FOOTER */}
        {tab === 'navigation' && (
          <>
            <div className="adm-header">
              <div>
                <small>Menus &amp; Links</small>
                <h1>Navbar &amp; Footer Links</h1>
                <p>Add, edit, reorder, or remove links in both the top navbar and footer.</p>
              </div>
              <button
                type="button"
                className="adm-btn primary"
                onClick={() => saveSettings()}
                disabled={saving}
              >
                <Save size={15} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
            </div>

            {renderMenuManager(
              'navLinks',
              'Navbar Menu Links',
              'Displayed in the top navigation bar (hides on scroll down, shows on scroll up).'
            )}

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Navbar Action Button &amp; Footer Note</h2>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Button Label</label>
                  <input
                    className="adm-input"
                    value={settings.navCtaLabel}
                    onChange={(e) => setSettings({ ...settings, navCtaLabel: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">Button URL / Anchor</label>
                  <input
                    className="adm-input"
                    placeholder="#contact or https://..."
                    value={settings.navCtaHref}
                    onChange={(e) => setSettings({ ...settings, navCtaHref: e.target.value })}
                  />
                </div>
              </div>
              <div className="adm-field" style={{ marginBottom: 0 }}>
                <label className="adm-label">Footer Copyright / Note</label>
                <input
                  className="adm-input"
                  value={settings.footerNote}
                  onChange={(e) => setSettings({ ...settings, footerNote: e.target.value })}
                />
              </div>
              <div className="adm-save-bar">
                <span>Click Save Changes to update the button and footer text.</span>
                <button
                  type="button"
                  className="adm-btn primary sm"
                  onClick={() => saveSettings()}
                  disabled={saving}
                >
                  <Save size={14} /> Save Changes
                </button>
              </div>
            </div>

            {renderMenuManager(
              'footerLinks',
              'Footer Navigation Links',
              'Shown under the Navigation column in the enhanced footer.'
            )}
          </>
        )}

        {/* THEME & SEO */}
        {tab === 'settings' && (
          <>
            <div className="adm-header">
              <div>
                <small>Appearance, SEO &amp; Security</small>
                <h1>Theme, Metadata &amp; Password</h1>
                <p>Switch default site theme, update search metadata, or change your password.</p>
              </div>
              <button
                type="button"
                className="adm-btn primary"
                onClick={() => saveSettings()}
                disabled={saving}
              >
                <Save size={15} /> {saving ? 'Saving…' : 'Save All Settings'}
              </button>
            </div>

            {renderThemePicker()}

            <div className="adm-card">
              <div className="adm-card-head">
                <h2>Search Engine Optimization (SEO)</h2>
              </div>
              <div className="adm-field">
                <label className="adm-label">HTML Meta Title</label>
                <input
                  className="adm-input"
                  value={settings.siteTitle}
                  onChange={(e) => setSettings({ ...settings, siteTitle: e.target.value })}
                />
              </div>
              <div className="adm-field">
                <label className="adm-label">Meta Description</label>
                <textarea
                  className="adm-textarea"
                  rows={3}
                  value={settings.siteDescription}
                  onChange={(e) => setSettings({ ...settings, siteDescription: e.target.value })}
                />
              </div>
            </div>

            <div className="adm-card">
              <div className="adm-card-head">
                <h2 style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                  <KeyRound size={18} style={{ color: 'var(--sea)' }} /> Change Admin Password
                </h2>
              </div>
              <div className="adm-grid-2">
                <div className="adm-field">
                  <label className="adm-label">Current Password</label>
                  <input
                    className="adm-input"
                    type="password"
                    value={pwForm.currentPassword}
                    onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                  />
                </div>
                <div className="adm-field">
                  <label className="adm-label">New Password (min 8 chars)</label>
                  <input
                    className="adm-input"
                    type="password"
                    value={pwForm.newPassword}
                    onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                  />
                </div>
              </div>
              <button
                type="button"
                className="adm-btn primary"
                onClick={updatePassword}
                disabled={saving}
              >
                Update Password
              </button>
            </div>
          </>
        )}
      </main>

      {toast && (
        <div className={`adm-toast ${toast.kind}`}>
          {toast.kind === 'ok' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
          <span>{toast.text}</span>
        </div>
      )}
    </div>
  )
}
