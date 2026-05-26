'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Nav() {
  const pathname = usePathname()

  const links = [
    { href: '/', label: 'Executive Overview' },
    { href: '/clinical', label: 'Clinical Analytics' },
    { href: '/financial', label: 'Financial Performance' },
  ]

  return (
    <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 24px', marginBottom: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <h1 style={{ color: '#E2F0FB', fontSize: '20px', fontWeight: 500, margin: 0 }}>HealthPulse Analytics</h1>
        <p style={{ color: '#5A8FA8', fontSize: '12px', margin: '4px 0 0' }}>Healthcare performance dashboard · All hospitals · 2019–2024</p>
      </div>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        {links.map((link) => (
          <Link key={link.href} href={link.href} style={{
            padding: '6px 14px',
            borderRadius: '6px',
            fontSize: '12px',
            textDecoration: 'none',
            background: pathname === link.href ? '#185FA5' : 'transparent',
            color: pathname === link.href ? '#E2F0FB' : '#5A8FA8',
            border: '0.5px solid',
            borderColor: pathname === link.href ? '#185FA5' : '#1E3A4A',
          }}>
            {link.label}
          </Link>
        ))}
        <div style={{ background: '#1D9E75', color: '#E2F0FB', padding: '6px 16px', borderRadius: '6px', fontSize: '12px', marginLeft: '8px' }}>Live Data</div>
      </div>
    </div>
  )
}