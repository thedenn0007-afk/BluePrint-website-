'use client'
import Link from 'next/link'

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-ink-900" style={{ background: '#0a0a0f', color: '#f0ede6' }}>

      {/* ── Nav ─────────────────────────────────────────────────── */}
      <nav style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '20px 48px', borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}>
        <span className="font-serif" style={{ fontSize: 22, fontWeight: 700, color: '#f0ede6' }}>
          Blueprint<span style={{ color: '#c9a84c' }}>.</span>
        </span>
        <div style={{ display: 'flex', gap: 14 }}>
          <Link href="/dashboard" style={{
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            color: 'rgba(240,237,230,0.7)', borderRadius: 8, padding: '10px 20px',
            textDecoration: 'none', fontSize: 14,
          }}>Dashboard</Link>
          <Link href="/new-project" style={{
            background: 'linear-gradient(135deg,#c9a84c,#e8c96d)', color: '#0a0a0f',
            borderRadius: 8, padding: '10px 22px', textDecoration: 'none', fontSize: 14, fontWeight: 600,
          }}>Start Building →</Link>
        </div>
      </nav>

      {/* ── Hero ────────────────────────────────────────────────── */}
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '100px 32px 80px', textAlign: 'center' }}>
        <div style={{
          display: 'inline-block', background: 'rgba(201,168,76,0.1)',
          border: '1px solid rgba(201,168,76,0.3)', borderRadius: 100,
          padding: '6px 18px', fontSize: 12, color: '#c9a84c',
          marginBottom: 32, letterSpacing: '0.08em', textTransform: 'uppercase',
        }}>Website Blueprint Builder — Admin Prompt Tool</div>

        <h1 className="font-serif" style={{ fontSize: 'clamp(40px,7vw,76px)', fontWeight: 900, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: 28 }}>
          Turn Your Idea Into a<br />
          <span style={{ background: 'linear-gradient(135deg,#c9a84c,#e8c96d)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Complete Website Plan
          </span>
        </h1>

        <p style={{ fontSize: 19, color: 'rgba(240,237,230,0.55)', maxWidth: 580, margin: '0 auto 48px', lineHeight: 1.7, fontWeight: 300 }}>
          Answer a few guided questions. Get a professional master prompt ready for your developer or AI system — in under 5 minutes.
        </p>

        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/new-project" style={{
            background: 'linear-gradient(135deg,#c9a84c,#e8c96d)', color: '#0a0a0f',
            borderRadius: 8, padding: '16px 40px', textDecoration: 'none', fontSize: 17, fontWeight: 700,
            boxShadow: '0 8px 32px rgba(201,168,76,0.3)',
          }}>Build My Blueprint →</Link>
          <Link href="/dashboard" style={{
            background: 'transparent', border: '1px solid rgba(255,255,255,0.15)',
            color: 'rgba(240,237,230,0.8)', borderRadius: 8, padding: '16px 32px',
            textDecoration: 'none', fontSize: 17,
          }}>View Saved Projects</Link>
        </div>
      </div>

      {/* ── Features ────────────────────────────────────────────── */}
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 32px 100px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(240px,1fr))', gap: 20 }}>
          {[
            { icon: '◈', title: '13 Smart Questions', desc: 'Card-based wizard with multi-select, color picker, and image uploads. One question at a time.' },
            { icon: '⚡', title: 'Instant Master Prompt', desc: 'All your answers get assembled into a detailed AI prompt, ready to run anywhere.' },
            { icon: '🎨', title: 'Visual Color Picker', desc: 'Choose from style-based palettes, presets, or build a custom palette with a color picker.' },
            { icon: '📁', title: 'Save & Manage', desc: 'All blueprints are stored. View, copy, download, or delete them from your dashboard.' },
          ].map(f => (
            <div key={f.title} style={{
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 12, padding: 28,
            }}>
              <div style={{ fontSize: 28, marginBottom: 16 }}>{f.icon}</div>
              <h3 className="font-serif" style={{ fontSize: 19, marginBottom: 10 }}>{f.title}</h3>
              <p style={{ color: 'rgba(240,237,230,0.5)', fontSize: 14, lineHeight: 1.7 }}>{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer ──────────────────────────────────────────────── */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '24px 48px', textAlign: 'center' }}>
        <p style={{ color: 'rgba(240,237,230,0.25)', fontSize: 13 }}>
          Website Blueprint Builder · Built for admins and agencies
        </p>
      </div>
    </main>
  )
}
