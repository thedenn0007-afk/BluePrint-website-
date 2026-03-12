'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import type { SavedProject } from '@/lib/types'
import { copyToClipboard, downloadText, formatDate } from '@/lib/utils'

export default function ProjectDetailPage() {
  const { id } = useParams()
  const [project, setProject] = useState<SavedProject | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('blueprint_projects')
    if (saved) {
      const all: SavedProject[] = JSON.parse(saved)
      setProject(all.find(p => p.id === id) || null)
    }
  }, [id])

  const handleCopy = async () => {
    if (!project) return
    await copyToClipboard(project.generated_prompt)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  if (!project) return (
    <div style={{ background: '#0a0a0f', minHeight: '100vh', color: '#f0ede6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ textAlign: 'center' }}>
        <p style={{ color: 'rgba(240,237,230,0.4)', marginBottom: 20 }}>Project not found.</p>
        <Link href="/dashboard" style={{ color: '#c9a84c' }}>← Back to Dashboard</Link>
      </div>
    </div>
  )

  return (
    <main style={{ background: '#0a0a0f', minHeight: '100vh', color: '#f0ede6', fontFamily: "'DM Sans', sans-serif" }}>

      {/* Nav */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Link href="/dashboard" style={{ color: 'rgba(240,237,230,0.5)', textDecoration: 'none', fontSize: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
          ← Back to Dashboard
        </Link>
        <div style={{ display: 'flex', gap: 12 }}>
          <button onClick={() => downloadText(project.generated_prompt, `${(project.business_name || 'blueprint').replace(/\s+/g, '_')}.txt`)} style={{
            background: 'rgba(255,255,255,0.07)', border: 'none', color: '#f0ede6',
            borderRadius: 8, padding: '10px 18px', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
          }}>↓ Download</button>
          <button onClick={handleCopy} style={{
            background: copied ? 'rgba(34,197,94,0.2)' : 'linear-gradient(135deg,#c9a84c,#e8c96d)',
            border: 'none', color: copied ? '#4ade80' : '#0a0a0f',
            borderRadius: 8, padding: '10px 22px', cursor: 'pointer', fontSize: 14, fontWeight: 600, fontFamily: 'inherit',
          }}>{copied ? '✓ Copied!' : 'Copy Prompt'}</button>
        </div>
      </nav>

      <div style={{ maxWidth: 880, margin: '0 auto', padding: '48px 32px' }}>
        {/* Header */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
            <span style={{ background: 'rgba(201,168,76,0.12)', color: '#c9a84c', borderRadius: 100, padding: '4px 14px', fontSize: 12, fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              Master Prompt Ready
            </span>
            {project.platform_preference && (
              <span style={{ background: 'rgba(255,255,255,0.07)', color: 'rgba(240,237,230,0.7)', borderRadius: 100, padding: '4px 14px', fontSize: 12 }}>
                {project.platform_preference}
              </span>
            )}
          </div>
          <h1 className="font-serif" style={{ fontSize: 36, marginBottom: 8 }}>{project.business_name}</h1>
          <p style={{ color: 'rgba(240,237,230,0.4)', fontSize: 14 }}>
            {[project.business_type, project.website_goal, formatDate(project.created_at)].filter(Boolean).join(' · ')}
          </p>
        </div>

        {/* Info box */}
        <div style={{ padding: '14px 20px', background: 'rgba(201,168,76,0.07)', border: '1px solid rgba(201,168,76,0.2)', borderRadius: 10, marginBottom: 24 }}>
          <p style={{ fontSize: 13, color: '#c9a84c' }}>
            ⚡ <strong>Admin Action:</strong> Copy this prompt and run it in ChatGPT, Claude, or your preferred AI system to generate the full website plan.
          </p>
        </div>

        {/* Prompt */}
        <div className="prompt-box">{project.generated_prompt}</div>

        {/* Actions */}
        <div style={{ marginTop: 28, display: 'flex', gap: 14, flexWrap: 'wrap' }}>
          <button onClick={handleCopy} style={{
            background: copied ? 'rgba(34,197,94,0.2)' : 'linear-gradient(135deg,#c9a84c,#e8c96d)',
            border: 'none', color: copied ? '#4ade80' : '#0a0a0f',
            borderRadius: 8, padding: '14px 32px', cursor: 'pointer', fontSize: 15, fontWeight: 700, fontFamily: 'inherit',
          }}>{copied ? '✓ Copied!' : 'Copy Full Prompt'}</button>
          <button onClick={() => downloadText(project.generated_prompt, `${(project.business_name || 'blueprint').replace(/\s+/g, '_')}.txt`)} style={{
            background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)',
            color: '#f0ede6', borderRadius: 8, padding: '14px 24px', cursor: 'pointer', fontSize: 15, fontFamily: 'inherit',
          }}>↓ Download .txt</button>
          <Link href="/new-project" style={{
            background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(240,237,230,0.6)', borderRadius: 8, padding: '14px 24px',
            textDecoration: 'none', fontSize: 15,
          }}>+ New Blueprint</Link>
        </div>
      </div>
    </main>
  )
}
