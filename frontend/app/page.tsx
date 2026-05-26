'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Nav from './nav'

interface Stats {
  totalPatients: number
  totalVisits: number
  avgStay: number
  totalRevenue: number
}

interface Condition {
  medical_condition: string
  count: number
}

interface Insurance {
  insurance_provider: string
  total: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({
    totalPatients: 0,
    totalVisits: 0,
    avgStay: 0,
    totalRevenue: 0
  })
  const [conditions, setConditions] = useState<Condition[]>([])
  const [insurance, setInsurance] = useState<Insurance[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const { data: statsData } = await supabase.rpc('get_dashboard_stats')
    const { data: conditionsData } = await supabase.rpc('get_top_conditions')
    const { data: insuranceData } = await supabase.rpc('get_insurance_revenue')

    if (statsData) {
      setStats({
        totalPatients: statsData.total_patients,
        totalVisits: statsData.total_visits,
        avgStay: statsData.avg_stay,
        totalRevenue: statsData.total_revenue
      })
    }
    if (conditionsData) setConditions(conditionsData)
    if (insuranceData) setInsurance(insuranceData)
    setLoading(false)
  }

  const maxCondition = conditions[0]?.count || 1
  const maxInsurance = insurance[0]?.total || 1

  if (loading) return (
    <div style={{ background: '#0F1923', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#5A8FA8', fontSize: '18px' }}>Loading HealthPulse data...</p>
    </div>
  )

  return (
    <div style={{ background: '#0F1923', minHeight: '100vh', padding: '24px', fontFamily: 'sans-serif' }}>

      {/* Header */}
<Nav />

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px', marginBottom: '20px' }}>
        {[
          { label: 'Total Patients', value: stats.totalPatients.toLocaleString(), color: '#AFA9EC' },
          { label: 'Total Visits', value: stats.totalVisits.toLocaleString(), color: '#5DCAA5' },
          { label: 'Avg Length of Stay', value: `${stats.avgStay} days`, color: '#EF9F27' },
          { label: 'Total Revenue', value: `$${(stats.totalRevenue / 1e9).toFixed(2)}B`, color: '#F0997B' },
        ].map((kpi) => (
          <div key={kpi.label} style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
            <p style={{ color: '#5A8FA8', fontSize: '11px', margin: '0 0 8px' }}>{kpi.label}</p>
            <p style={{ color: kpi.color, fontSize: '24px', fontWeight: 500, margin: 0 }}>{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>

        {/* Top Conditions */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Top Medical Conditions</p>
          {conditions.map((c) => (
            <div key={c.medical_condition} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{c.medical_condition}</span>
                <span style={{ color: '#8AB4CC', fontSize: '11px' }}>{c.count.toLocaleString()}</span>
              </div>
              <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                <div style={{ width: `${(c.count / maxCondition) * 100}%`, background: '#AFA9EC', height: '8px', borderRadius: '3px' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Revenue by Insurance */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Revenue by Insurance Provider</p>
          {insurance.map((ins, i) => {
            const colors = ['#5DCAA5', '#AFA9EC', '#EF9F27', '#F0997B', '#378ADD']
            return (
              <div key={ins.insurance_provider} style={{ marginBottom: '10px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{ins.insurance_provider}</span>
                  <span style={{ color: '#8AB4CC', fontSize: '11px' }}>${(ins.total / 1e6).toFixed(1)}M</span>
                </div>
                <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                  <div style={{ width: `${(ins.total / maxInsurance) * 100}%`, background: colors[i % colors.length], height: '8px', borderRadius: '3px' }} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}