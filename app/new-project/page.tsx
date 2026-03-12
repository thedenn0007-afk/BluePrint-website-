'use client'
import { useState, useCallback, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { v4 as uuid } from 'uuid'
import type { ProjectFormData, InspirationImage, ImageTag, ColorMode, CustomerLocation } from '@/lib/types'
import {
  FLASHCARDS, COLOR_PRESETS, STYLE_COLOR_MAP, IMAGE_TAGS,
  EXTRA_DETAIL_QUESTIONS, PLATFORM_RECOMMENDATIONS,
} from '@/lib/flashcards'
import { generateMasterPrompt } from '@/prompts/masterPrompt'

// ─── Wizard Phases ────────────────────────────────────────────
// 0..N-1 = flashcards (FLASHCARDS array)
// 'color' = color palette card
// 'location' = customer location card
// 'images' = inspiration images
// 'extras' = extra detail questions (one at a time)
// 'brand_assets' = brand assets yes/no
// 'done' = generating prompt

type Phase = number | 'color' | 'location' | 'images' | 'extras' | 'brand_assets' | 'done'

const FLASHCARD_ORDER: Phase[] = [
  0, // business_type
  1, // website_goal
  2, // pages
  3, // features
  4, // design_styles  → followed by 'color'
  'color',
  5, // target_customers
  6, // services_offered  → followed by 'location'
  'location',
  7, // platform_preference
  'images',
  'brand_assets',
  'extras',
]

const EMPTY_FORM: ProjectFormData = {
  business_name: '', business_type: '', business_description: '', location: '',
  website_goal: '', pages: [], features: [],
  design_styles: [],
  color_mode: 'style-based', color_preset: '', color_primary: '', color_secondary: '', color_tertiary: '',
  services_offered: [], customer_location: '', customer_city: '', target_customers: [],
  platform_preference: 'Next.js',
  brand_assets_available: null,
  brand_personality: '', tone_of_voice: '', unique_selling_points: '',
  business_goals: '', seo_location: '', competitors: '',
  inspiration_images: [],
}

export default function NewProjectPage() {
  const router = useRouter()
  const [phaseIndex, setPhaseIndex] = useState(0)
  const [form, setForm] = useState<ProjectFormData>(EMPTY_FORM)
  const [customInput, setCustomInput] = useState('')
  const [extraIndex, setExtraIndex] = useState(0)
  const [generating, setGenerating] = useState(false)

  const phase = FLASHCARD_ORDER[phaseIndex]
  const progress = Math.round(((phaseIndex + 1) / FLASHCARD_ORDER.length) * 100)

  // ── Form helpers ────────────────────────────────────────────
  const set = (key: keyof ProjectFormData, val: unknown) =>
    setForm(prev => ({ ...prev, [key]: val }))

  const toggle = (key: keyof ProjectFormData, val: string, multi: boolean) => {
    if (multi) {
      const arr = (form[key] as string[]) || []
      set(key, arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val])
    } else {
      set(key, val)
    }
  }

  const addCustom = (key: keyof ProjectFormData, multi: boolean) => {
    if (!customInput.trim()) return
    if (multi) {
      const arr = (form[key] as string[]) || []
      if (!arr.includes(customInput.trim())) set(key, [...arr, customInput.trim()])
    } else {
      set(key, customInput.trim())
    }
    setCustomInput('')
  }

  // ── Navigation ──────────────────────────────────────────────
  const next = () => {
    if (phaseIndex < FLASHCARD_ORDER.length - 1) {
      setPhaseIndex(i => i + 1)
      setCustomInput('')
    } else {
      finish()
    }
  }

  const prev = () => {
    if (phase === 'extras' && extraIndex > 0) {
      setExtraIndex(i => i - 1)
    } else {
      setPhaseIndex(i => Math.max(0, i - 1))
    }
    setCustomInput('')
  }

  const finish = () => {
    setGenerating(true)
    setTimeout(() => {
      const prompt = generateMasterPrompt(form)
      const project = {
        ...form,
        id: uuid(),
        generated_prompt: prompt,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }
      const saved = JSON.parse(localStorage.getItem('blueprint_projects') || '[]')
      localStorage.setItem('blueprint_projects', JSON.stringify([project, ...saved]))
      router.push(`/dashboard/${project.id}`)
    }, 800)
  }

  if (generating) return <GeneratingScreen />

  // ── Extras phase (one question at a time) ───────────────────
  if (phase === 'extras') {
    const q = EXTRA_DETAIL_QUESTIONS[extraIndex]
    const isLast = extraIndex === EXTRA_DETAIL_QUESTIONS.length - 1
    return (
      <BuilderShell progress={progress} phaseIndex={phaseIndex} total={FLASHCARD_ORDER.length} onBack={prev}>
        <CardShell
          badge="ALMOST DONE"
          title={q.label}
          tip={q.tip}
        >
          {q.type === 'textarea' ? (
            <textarea
              className="field-input"
              rows={4}
              placeholder={q.placeholder}
              value={(form[q.id as keyof ProjectFormData] as string) || ''}
              onChange={e => set(q.id as keyof ProjectFormData, e.target.value)}
              style={{ resize: 'vertical' }}
            />
          ) : (
            <input
              type="text"
              className="field-input"
              placeholder={q.placeholder}
              value={(form[q.id as keyof ProjectFormData] as string) || ''}
              onChange={e => set(q.id as keyof ProjectFormData, e.target.value)}
            />
          )}
        </CardShell>
        <NavButtons
          onBack={prev}
          onNext={isLast ? finish : () => setExtraIndex(i => i + 1)}
          nextLabel={isLast ? '✦ Generate Master Prompt' : 'Next →'}
          nextGold={isLast}
        />
      </BuilderShell>
    )
  }

  // ── Brand assets phase ──────────────────────────────────────
  if (phase === 'brand_assets') return (
    <BuilderShell progress={progress} phaseIndex={phaseIndex} total={FLASHCARD_ORDER.length} onBack={prev}>
      <CardShell title="Do you have brand assets available?" description="Logo, brand colors, photos, fonts — tell us what's ready.">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {['Yes', 'No'].map(opt => (
            <button key={opt} className={`opt-btn${form.brand_assets_available === (opt === 'Yes') ? ' selected' : ''}`}
              onClick={() => set('brand_assets_available', opt === 'Yes')}>
              {opt === 'Yes' ? '✓ Yes — I have brand assets' : '✗ No — needs to be created'}
            </button>
          ))}
        </div>
      </CardShell>
      <NavButtons onBack={prev} onNext={next} nextLabel="Next →" />
    </BuilderShell>
  )

  // ── Inspiration images phase ────────────────────────────────
  if (phase === 'images') return (
    <BuilderShell progress={progress} phaseIndex={phaseIndex} total={FLASHCARD_ORDER.length} onBack={prev}>
      <InspirationImagesCard
        images={form.inspiration_images}
        onChange={imgs => set('inspiration_images', imgs)}
      />
      <NavButtons onBack={prev} onNext={next} nextLabel="Next →" />
    </BuilderShell>
  )

  // ── Color palette phase ─────────────────────────────────────
  if (phase === 'color') return (
    <BuilderShell progress={progress} phaseIndex={phaseIndex} total={FLASHCARD_ORDER.length} onBack={prev}>
      <ColorCard
        form={form}
        onChange={(key, val) => set(key as keyof ProjectFormData, val)}
      />
      <NavButtons onBack={prev} onNext={next} nextLabel="Next →" />
    </BuilderShell>
  )

  // ── Customer location phase ─────────────────────────────────
  if (phase === 'location') return (
    <BuilderShell progress={progress} phaseIndex={phaseIndex} total={FLASHCARD_ORDER.length} onBack={prev}>
      <LocationCard
        value={form.customer_location}
        city={form.customer_city}
        onChange={(loc, city) => { set('customer_location', loc); set('customer_city', city || '') }}
      />
      <NavButtons onBack={prev} onNext={next} nextLabel="Next →" />
    </BuilderShell>
  )

  // ── Regular flashcard ────────────────────────────────────────
  if (typeof phase === 'number') {
    const card = FLASHCARDS[phase]
    const val = form[card.id as keyof ProjectFormData]
    const isMulti = card.multi
    const selected = isMulti ? (val as string[]) || [] : val as string

    // Auto-recommend platform based on business_type
    const handleOption = (opt: string) => {
      toggle(card.id as keyof ProjectFormData, opt, isMulti)
      if (card.id === 'business_type') {
        const rec = PLATFORM_RECOMMENDATIONS[opt]
        if (rec) set('platform_preference', rec)
      }
    }

    return (
      <BuilderShell progress={progress} phaseIndex={phaseIndex} total={FLASHCARD_ORDER.length} onBack={prev}>
        <CardShell
          badge={card.recommended}
          title={card.title}
          description={card.description}
          tip={card.tip}
          multi={isMulti}
        >
          {/* Selected tags for multi */}
          {isMulti && selected.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {(selected as string[]).map(s => (
                <span key={s} className="tag-chip">
                  {s}
                  <button onClick={() => toggle(card.id as keyof ProjectFormData, s, true)}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#c9a84c', padding: 0, lineHeight: 1, fontSize: 12 }}>✕</button>
                </span>
              ))}
            </div>
          )}

          {/* Platform recommendation badge */}
          {card.id === 'platform_preference' && form.platform_preference && (
            <div style={{ marginBottom: 12, padding: '8px 14px', background: 'rgba(201,168,76,0.08)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 8, fontSize: 13, color: '#c9a84c' }}>
              ⚡ Recommended for your business: <strong>{form.platform_preference}</strong>
            </div>
          )}

          {/* Options grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(155px,1fr))', gap: 8, marginBottom: 14 }}>
            {card.options.map(opt => {
              const isSel = isMulti ? (selected as string[]).includes(opt) : selected === opt
              return (
                <button key={opt} className={`opt-btn${isSel ? ' selected' : ''}`} onClick={() => handleOption(opt)}>
                  {isSel && <span style={{ color: '#c9a84c', marginRight: 6 }}>✓</span>}{opt}
                </button>
              )
            })}
          </div>

          {/* Custom input */}
          {card.allow_custom && (
            <div style={{ display: 'flex', gap: 8 }}>
              <input className="field-input" placeholder={`Other — type custom ${isMulti ? 'option' : 'answer'}…`}
                value={customInput} onChange={e => setCustomInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addCustom(card.id as keyof ProjectFormData, isMulti)}
                style={{ flex: 1 }} />
              <button onClick={() => addCustom(card.id as keyof ProjectFormData, isMulti)}
                style={{ background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)', color: '#c9a84c', borderRadius: 8, padding: '0 16px', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit', whiteSpace: 'nowrap' }}>
                {isMulti ? '+ Add' : 'Set'}
              </button>
            </div>
          )}
        </CardShell>

        <NavButtons
          onBack={phaseIndex > 0 ? prev : undefined}
          onNext={next}
          nextLabel={phaseIndex === FLASHCARD_ORDER.length - 1 ? '✦ Generate Prompt' : 'Next →'}
          nextGold={phaseIndex === FLASHCARD_ORDER.length - 1}
        />
      </BuilderShell>
    )
  }

  return null
}

// ══════════════════════════════════════════════════════════════
// Sub-components
// ══════════════════════════════════════════════════════════════

function BuilderShell({ children, progress, phaseIndex, total, onBack }: {
  children: React.ReactNode; progress: number; phaseIndex: number; total: number; onBack: () => void
}) {
  return (
    <main style={{ background: '#0a0a0f', minHeight: '100vh', color: '#f0ede6', fontFamily: "'DM Sans', sans-serif", display: 'flex', flexDirection: 'column' }}>
      {/* Nav */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 32px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <a href="/" className="font-serif" style={{ fontSize: 20, fontWeight: 700, color: '#c9a84c', textDecoration: 'none' }}>Blueprint.</a>
        <a href="/dashboard" style={{ background: 'rgba(255,255,255,0.06)', border: 'none', color: 'rgba(240,237,230,0.7)', borderRadius: 8, padding: '8px 16px', textDecoration: 'none', fontSize: 13 }}>Dashboard</a>
      </nav>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
        <div style={{ width: '100%', maxWidth: 700 }}>
          {/* Progress */}
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
              <span style={{ fontSize: 12, color: 'rgba(240,237,230,0.35)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Step {phaseIndex + 1} of {total}</span>
              <span style={{ fontSize: 12, color: '#c9a84c', fontWeight: 600 }}>{progress}%</span>
            </div>
            <div className="progress-track"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
            <div style={{ display: 'flex', gap: 5, marginTop: 12, justifyContent: 'center' }}>
              {Array.from({ length: total }).map((_, i) => (
                <div key={i} style={{
                  width: i === phaseIndex ? 22 : 7, height: 7, borderRadius: 100, transition: 'all 0.3s',
                  background: i < phaseIndex ? '#c9a84c' : i === phaseIndex ? 'linear-gradient(90deg,#c9a84c,#e8c96d)' : 'rgba(255,255,255,0.1)',
                  backgroundImage: i === phaseIndex ? 'linear-gradient(90deg,#c9a84c,#e8c96d)' : undefined,
                }} />
              ))}
            </div>
          </div>
          {children}
        </div>
      </div>
    </main>
  )
}

function CardShell({ children, badge, title, description, tip, multi }: {
  children: React.ReactNode; badge?: string; title: string; description?: string; tip?: string; multi?: boolean
}) {
  return (
    <div className="glass-card animate-slide-up" style={{ padding: '36px 36px 30px', marginBottom: 20 }}>
      {badge && <p style={{ fontSize: 11, color: '#c9a84c', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>{badge}</p>}
      <h2 className="font-serif" style={{ fontSize: 26, lineHeight: 1.3, marginBottom: 10 }}>{title}</h2>
      {description && <p style={{ color: 'rgba(240,237,230,0.5)', fontSize: 14, lineHeight: 1.6, marginBottom: 8 }}>{description}</p>}
      {multi && <span style={{ display: 'inline-block', background: 'rgba(255,255,255,0.06)', borderRadius: 100, padding: '2px 10px', fontSize: 11, color: 'rgba(240,237,230,0.4)', marginBottom: 16 }}>Multi-select</span>}
      {tip && <div style={{ background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.15)', borderRadius: 8, padding: '8px 14px', fontSize: 13, color: '#c9a84c', marginBottom: 18 }}>💡 {tip}</div>}
      {children}
    </div>
  )
}

function NavButtons({ onBack, onNext, nextLabel, nextGold }: {
  onBack?: () => void; onNext: () => void; nextLabel: string; nextGold?: boolean
}) {
  return (
    <div style={{ display: 'flex', gap: 12 }}>
      {onBack && (
        <button onClick={onBack} style={{
          background: 'rgba(255,255,255,0.07)', border: 'none', color: '#f0ede6',
          borderRadius: 8, padding: '12px 22px', cursor: 'pointer', fontSize: 14, fontFamily: 'inherit',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>← Back</button>
      )}
      <button onClick={onNext} style={{
        background: nextGold ? 'linear-gradient(135deg,#c9a84c,#e8c96d)' : 'linear-gradient(135deg,#c9a84c,#e8c96d)',
        border: 'none', color: '#0a0a0f', borderRadius: 8, padding: '12px 24px',
        cursor: 'pointer', fontSize: 15, fontWeight: 700, fontFamily: 'inherit', flex: 1,
        boxShadow: nextGold ? '0 4px 24px rgba(201,168,76,0.3)' : 'none',
      }}>{nextLabel}</button>
    </div>
  )
}

// ── Color Card ───────────────────────────────────────────────
function ColorCard({ form, onChange }: {
  form: ProjectFormData
  onChange: (key: string, val: string) => void
}) {
  const mode = form.color_mode as ColorMode

  // Auto-generate palette from styles
  const styleColors = form.design_styles.length > 0 ? STYLE_COLOR_MAP[form.design_styles[0]] : null

  return (
    <div className="glass-card animate-slide-up" style={{ padding: '36px 36px 30px', marginBottom: 20 }}>
      <p style={{ fontSize: 11, color: '#c9a84c', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>COLOR PALETTE</p>
      <h2 className="font-serif" style={{ fontSize: 26, lineHeight: 1.3, marginBottom: 20 }}>How would you like to choose your colors?</h2>

      {/* Mode toggle */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {([
          { value: 'style-based', label: 'Auto from Style' },
          { value: 'preset', label: 'Preset Palettes' },
          { value: 'custom', label: 'Custom Picker' },
        ] as { value: ColorMode; label: string }[]).map(m => (
          <button key={m.value} onClick={() => onChange('color_mode', m.value)} style={{
            flex: 1, background: mode === m.value ? 'rgba(201,168,76,0.15)' : 'rgba(255,255,255,0.04)',
            border: `1.5px solid ${mode === m.value ? '#c9a84c' : 'rgba(255,255,255,0.1)'}`,
            color: mode === m.value ? '#f0ede6' : 'rgba(240,237,230,0.6)',
            borderRadius: 8, padding: '9px 12px', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
          }}>{m.label}</button>
        ))}
      </div>

      {/* Style-based */}
      {mode === 'style-based' && (
        <div>
          {styleColors ? (
            <div>
              <p style={{ color: 'rgba(240,237,230,0.5)', fontSize: 13, marginBottom: 16 }}>
                Auto-generated palette for <strong style={{ color: '#c9a84c' }}>{form.design_styles[0]}</strong> style:
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                {[styleColors.primary, styleColors.secondary, styleColors.tertiary].map((c, i) => (
                  <div key={i} style={{ flex: 1 }}>
                    <div style={{ height: 56, borderRadius: 8, background: c, border: '1px solid rgba(255,255,255,0.1)', marginBottom: 6 }} />
                    <p style={{ fontSize: 11, color: 'rgba(240,237,230,0.5)', textAlign: 'center', fontFamily: 'monospace' }}>{c}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p style={{ color: 'rgba(240,237,230,0.4)', fontSize: 14 }}>Go back and select a design style first to see your auto-generated palette.</p>
          )}
        </div>
      )}

      {/* Preset */}
      {mode === 'preset' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: 10 }}>
          {COLOR_PRESETS.map(preset => (
            <button key={preset.name} onClick={() => onChange('color_preset', preset.name)} style={{
              background: form.color_preset === preset.name ? 'rgba(201,168,76,0.12)' : 'rgba(255,255,255,0.03)',
              border: `1.5px solid ${form.color_preset === preset.name ? '#c9a84c' : 'rgba(255,255,255,0.1)'}`,
              borderRadius: 10, padding: '12px', cursor: 'pointer', textAlign: 'left',
            }}>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                {preset.colors.map(c => (
                  <div key={c} style={{ width: 24, height: 24, borderRadius: 6, background: c, border: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }} />
                ))}
              </div>
              <p style={{ fontSize: 12, color: form.color_preset === preset.name ? '#c9a84c' : 'rgba(240,237,230,0.6)', fontFamily: 'inherit' }}>{preset.name}</p>
            </button>
          ))}
        </div>
      )}

      {/* Custom */}
      {mode === 'custom' && (
        <div style={{ display: 'grid', gap: 16 }}>
          {[
            { key: 'color_primary', label: 'Primary Color' },
            { key: 'color_secondary', label: 'Secondary Color' },
            { key: 'color_tertiary', label: 'Tertiary Color' },
          ].map(c => (
            <div key={c.key}>
              <label style={{ display: 'block', fontSize: 13, color: 'rgba(240,237,230,0.5)', marginBottom: 8 }}>{c.label}</label>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <input type="color"
                  value={(form[c.key as keyof ProjectFormData] as string) || '#c9a84c'}
                  onChange={e => onChange(c.key, e.target.value)}
                  style={{ width: 56, height: 44, borderRadius: 8, border: '1px solid rgba(255,255,255,0.1)', background: 'none', cursor: 'pointer', padding: 4 }} />
                <input type="text" className="field-input"
                  placeholder="#000000"
                  value={(form[c.key as keyof ProjectFormData] as string) || ''}
                  onChange={e => onChange(c.key, e.target.value)}
                  style={{ flex: 1, fontFamily: 'monospace' }} />
                {form[c.key as keyof ProjectFormData] && (
                  <div style={{ width: 44, height: 44, borderRadius: 8, background: form[c.key as keyof ProjectFormData] as string, border: '1px solid rgba(255,255,255,0.1)', flexShrink: 0 }} />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Location Card ─────────────────────────────────────────────
function LocationCard({ value, city, onChange }: {
  value: string; city: string; onChange: (loc: string, city?: string) => void
}) {
  const opts: CustomerLocation[] = ['Local area', 'City', 'State', 'Country', 'Global']
  return (
    <div className="glass-card animate-slide-up" style={{ padding: '36px 36px 30px', marginBottom: 20 }}>
      <p style={{ fontSize: 11, color: '#c9a84c', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>CUSTOMER LOCATION</p>
      <h2 className="font-serif" style={{ fontSize: 26, marginBottom: 10 }}>Where are your customers located?</h2>
      <p style={{ color: 'rgba(240,237,230,0.5)', fontSize: 14, marginBottom: 20 }}>This helps generate the right local vs. global SEO strategy.</p>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))', gap: 8, marginBottom: 16 }}>
        {opts.map(opt => (
          <button key={opt} className={`opt-btn${value === opt ? ' selected' : ''}`} onClick={() => onChange(opt, city)}>
            {value === opt && <span style={{ color: '#c9a84c', marginRight: 6 }}>✓</span>}{opt}
          </button>
        ))}
      </div>

      {value === 'City' && (
        <div style={{ marginTop: 12 }}>
          <label style={{ display: 'block', fontSize: 13, color: 'rgba(240,237,230,0.5)', marginBottom: 8 }}>Which city?</label>
          <input type="text" className="field-input" placeholder="e.g. Bangalore, Mumbai, Delhi…"
            value={city} onChange={e => onChange(value, e.target.value)} />
        </div>
      )}
    </div>
  )
}

// ── Inspiration Images Card ───────────────────────────────────
function InspirationImagesCard({ images, onChange }: {
  images: InspirationImage[]; onChange: (imgs: InspirationImage[]) => void
}) {
  const fileRef = useRef<HTMLInputElement>(null)

  const handleFiles = (files: FileList | null) => {
    if (!files) return
    const newImgs: InspirationImage[] = Array.from(files).map(file => ({
      id: uuid(),
      url: URL.createObjectURL(file),
      tag: 'Inspiration' as ImageTag,
      rank: images.length + 1,
      file,
      preview: URL.createObjectURL(file),
    }))
    onChange([...images, ...newImgs])
  }

  const updateTag = (id: string, tag: ImageTag) =>
    onChange(images.map(img => img.id === id ? { ...img, tag } : img))

  const removeImage = (id: string) => {
    onChange(images.filter(img => img.id !== id))
  }

  const moveUp = (index: number) => {
    if (index === 0) return
    const newImgs = [...images]
    ;[newImgs[index - 1], newImgs[index]] = [newImgs[index], newImgs[index - 1]]
    onChange(newImgs.map((img, i) => ({ ...img, rank: i + 1 })))
  }

  const moveDown = (index: number) => {
    if (index === images.length - 1) return
    const newImgs = [...images]
    ;[newImgs[index], newImgs[index + 1]] = [newImgs[index + 1], newImgs[index]]
    onChange(newImgs.map((img, i) => ({ ...img, rank: i + 1 })))
  }

  return (
    <div className="glass-card animate-slide-up" style={{ padding: '36px 36px 30px', marginBottom: 20 }}>
      <p style={{ fontSize: 11, color: '#c9a84c', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 8 }}>INSPIRATION IMAGES</p>
      <h2 className="font-serif" style={{ fontSize: 26, marginBottom: 10 }}>Upload inspiration images</h2>
      <p style={{ color: 'rgba(240,237,230,0.5)', fontSize: 14, marginBottom: 20 }}>Optional — upload website screenshots, design references, or mood board images.</p>

      {/* Drop zone */}
      <div
        onClick={() => fileRef.current?.click()}
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
        style={{
          border: '2px dashed rgba(201,168,76,0.25)', borderRadius: 12, padding: '32px 24px',
          textAlign: 'center', cursor: 'pointer', marginBottom: 20, transition: 'border-color 0.2s',
        }}
      >
        <p style={{ color: 'rgba(240,237,230,0.4)', fontSize: 14 }}>📁 Click or drag & drop images here</p>
        <p style={{ color: 'rgba(240,237,230,0.25)', fontSize: 12, marginTop: 6 }}>JPG, PNG, WebP supported</p>
      </div>
      <input ref={fileRef} type="file" multiple accept="image/*" style={{ display: 'none' }}
        onChange={e => handleFiles(e.target.files)} />

      {/* Image grid */}
      {images.length > 0 && (
        <div style={{ display: 'grid', gap: 14 }}>
          {images.map((img, index) => (
            <div key={img.id} style={{
              display: 'flex', gap: 14, alignItems: 'flex-start',
              background: 'rgba(255,255,255,0.03)', borderRadius: 10, padding: 12, border: '1px solid rgba(255,255,255,0.07)',
            }}>
              {/* Rank badge */}
              <div style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c', borderRadius: 6, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                {index + 1}
              </div>
              {/* Preview */}
              <img src={img.preview || img.url} alt="inspiration" style={{ width: 72, height: 56, objectFit: 'cover', borderRadius: 8, flexShrink: 0 }} />
              {/* Tag select */}
              <div style={{ flex: 1 }}>
                <label style={{ display: 'block', fontSize: 12, color: 'rgba(240,237,230,0.4)', marginBottom: 6 }}>Tag</label>
                <select value={img.tag} onChange={e => updateTag(img.id, e.target.value as ImageTag)}
                  style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.12)', color: '#f0ede6', borderRadius: 6, padding: '6px 10px', fontSize: 13, fontFamily: 'inherit', width: '100%' }}>
                  {IMAGE_TAGS.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              {/* Controls */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <button onClick={() => moveUp(index)} disabled={index === 0}
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', color: 'rgba(240,237,230,0.5)', borderRadius: 6, width: 28, height: 28, cursor: 'pointer', fontSize: 13 }}>↑</button>
                <button onClick={() => moveDown(index)} disabled={index === images.length - 1}
                  style={{ background: 'rgba(255,255,255,0.06)', border: 'none', color: 'rgba(240,237,230,0.5)', borderRadius: 6, width: 28, height: 28, cursor: 'pointer', fontSize: 13 }}>↓</button>
                <button onClick={() => removeImage(img.id)}
                  style={{ background: 'rgba(239,68,68,0.1)', border: 'none', color: '#f87171', borderRadius: 6, width: 28, height: 28, cursor: 'pointer', fontSize: 13 }}>✕</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ── Generating screen ─────────────────────────────────────────
function GeneratingScreen() {
  return (
    <div style={{ background: '#0a0a0f', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f0ede6', fontFamily: "'DM Sans', sans-serif" }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 24, animation: 'spin 1.5s linear infinite' }}>✦</div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
        <h2 className="font-serif" style={{ fontSize: 28, marginBottom: 10 }}>Generating Your Blueprint…</h2>
        <p style={{ color: 'rgba(240,237,230,0.4)', fontSize: 15 }}>Assembling your master prompt</p>
      </div>
    </div>
  )
}
