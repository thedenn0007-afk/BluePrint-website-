'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import type { SavedProject } from '@/lib/types'
import { formatDate, copyToClipboard, downloadText } from '@/lib/utils'

export default function DashboardPage() {
  const [projects, setProjects] = useState<SavedProject[]>([])
  const [copied, setCopied] = useState<string | null>(null)

  useEffect(() => {
    const saved = localStorage.getItem('blueprint_projects')
    if (saved) setProjects(JSON.parse(saved))
  }, [])

  const handleCopy = async (project: SavedProject) => {
    await copyToClipboard(project.generated_prompt)
    setCopied(project.id)
    setTimeout(() => setCopied(null), 2000)
  }

  const handleDelete = (id: string) => {
    const updated = projects.filter(p => p.id !== id)
    setProjects(updated)
    localStorage.setItem('blueprint_projects', JSON.stringify(updated))
  }

  return (
    <main style={{ background: '#0a0a0f', minHeight: '100vh', color: '#f0ede6', fontFamily: "'DM Sans', sans-serif" }}>

      {/* Nav */}
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 40px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <Link href="/" className="font-serif" style={{ fontSize: 20, fontWeight: 700, color: '#f0ede6', textDecoration: 'none' }}>
          Blueprint<span style={{ color: '#c9a84c' }}>.</span>
        </Link>
        <Link href="/new-project" style={{
          background: 'linear-gradient(135deg,#c9a84c,#e8c96d)', color: '#0a0a0f',
          borderRadius: 8, padding: '10px 20px', textDecoration: 'none', fontSize: 14, fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>+ New Blueprint</Link>
      </nav>

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '48px 32px' }}>
        <h1 className="font-serif" style={{ fontSize: 36, marginBottom: 8 }}>Your Blueprints</h1>
        <p style={{ color: 'rgba(240,237,230,0.45)', marginBottom: 40, fontSize: 15 }}>
          {projects.length} project{projects.length !== 1 ? 's' : ''} saved
        </p>

        {projects.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0' }}>
            <div style={{ fontSize: 48, marginBottom: 20 }}>◈</div>
            <p style={{ color: 'rgba(240,237,230,0.4)', fontSize: 16, marginBottom: 24 }}>No blueprints yet.</p>
            <Link href="/new-project" style={{
              background: 'linear-gradient(135deg,#c9a84c,#e8c96d)', color: '#0a0a0f',
              borderRadius: 8, padding: '12px 28px', textDecoration: 'none', fontSize: 15, fontWeight: 600,
            }}>Build Your First Blueprint</Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {projects.map(p => (
              <div key={p.id} style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 12, padding: '24px 28px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 20, flexWrap: 'wrap',
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                    <h3 className="font-serif" style={{ fontSize: 20 }}>{p.business_name || 'Unnamed Project'}</h3>
                    {p.business_type && (
                      <span style={{ background: 'rgba(201,168,76,0.12)', color: '#c9a84c', borderRadius: 100, padding: '2px 12px', fontSize: 12 }}>
                        {p.business_type}
                      </span>
                    )}
                  </div>
                  <p style={{ color: 'rgba(240,237,230,0.45)', fontSize: 13 }}>
                    {[p.website_goal, p.platform_preference, formatDate(p.created_at)].filter(Boolean).join(' · ')}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 10, flexShrink: 0, flexWrap: 'wrap' }}>
                  <Link href={`/dashboard/${p.id}`} style={{
                    background: 'rgba(255,255,255,0.07)', border: 'none', color: '#f0ede6',
                    borderRadius: 8, padding: '8px 16px', textDecoration: 'none', fontSize: 13, fontWeight: 500,
                  }}>View</Link>
                  <button onClick={() => handleCopy(p)} style={{
                    background: copied === p.id ? 'rgba(34,197,94,0.2)' : 'linear-gradient(135deg,#c9a84c,#e8c96d)',
                    border: 'none', color: copied === p.id ? '#4ade80' : '#0a0a0f',
                    borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
                  }}>{copied === p.id ? '✓ Copied' : 'Copy Prompt'}</button>
                  <button onClick={() => downloadText(p.generated_prompt, `${(p.business_name || 'blueprint').replace(/\s+/g, '_')}.txt`)} style={{
                    background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                    color: 'rgba(240,237,230,0.6)', borderRadius: 8, padding: '8px 14px',
                    cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
                  }}>↓</button>
                  <button onClick={() => handleDelete(p.id)} style={{
                    background: 'rgba(239,68,68,0.1)', border: 'none', color: '#f87171',
                    borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontSize: 13, fontFamily: 'inherit',
                  }}>✕</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
