'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Nav from '../nav'

interface ConditionRevenue {
  medical_condition: string
  total: number
}

interface InsuranceRevenue {
  insurance_provider: string
  total: number
}

interface MonthlyRevenue {
  month_name: string
  month: number
  total: number
}

interface AdmissionRevenue {
  admission_type: string
  total: number
}

export default function Financial() {
  const [conditionRevenue, setConditionRevenue] = useState<ConditionRevenue[]>([])
  const [insuranceRevenue, setInsuranceRevenue] = useState<InsuranceRevenue[]>([])
  const [monthlyRevenue, setMonthlyRevenue] = useState<MonthlyRevenue[]>([])
  const [admissionRevenue, setAdmissionRevenue] = useState<AdmissionRevenue[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const { data: condData } = await supabase.rpc('get_condition_revenue')
    const { data: insData } = await supabase.rpc('get_insurance_revenue')
    const { data: monthData } = await supabase.rpc('get_monthly_revenue')
    const { data: admData } = await supabase.rpc('get_admission_revenue')

    if (condData) setConditionRevenue(condData)
    if (insData) setInsuranceRevenue(insData)
    if (monthData) setMonthlyRevenue([...monthData].sort((a, b) => a.month - b.month))
    if (admData) setAdmissionRevenue(admData)
    setLoading(false)
  }

  const maxCond = conditionRevenue[0]?.total || 1
  const maxIns = insuranceRevenue[0]?.total || 1
  const maxMonth = Math.max(...monthlyRevenue.map(m => m.total), 1)
  const maxAdm = admissionRevenue[0]?.total || 1

  const insColors = ['#5DCAA5', '#AFA9EC', '#EF9F27', '#F0997B', '#378ADD']
  const admColors = ['#F0997B', '#EF9F27', '#5DCAA5']

  if (loading) return (
    <div style={{ background: '#0F1923', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#5A8FA8', fontSize: '18px' }}>Loading financial data...</p>
    </div>
  )

  return (
    <div style={{ background: '#0F1923', minHeight: '100vh', padding: '24px', fontFamily: 'sans-serif' }}>
      <Nav />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>

        {/* Revenue by Condition */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Revenue by Medical Condition</p>
          {conditionRevenue.map((c) => (
            <div key={c.medical_condition} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{c.medical_condition}</span>
                <span style={{ color: '#8AB4CC', fontSize: '11px' }}>${(c.total / 1e6).toFixed(1)}M</span>
              </div>
              <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                <div style={{ width: `${(c.total / maxCond) * 100}%`, background: '#5DCAA5', height: '8px', borderRadius: '3px' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Revenue by Insurance */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Revenue by Insurance Provider</p>
          {insuranceRevenue.map((ins, i) => (
            <div key={ins.insurance_provider} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{ins.insurance_provider}</span>
                <span style={{ color: '#8AB4CC', fontSize: '11px' }}>${(ins.total / 1e6).toFixed(1)}M</span>
              </div>
              <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                <div style={{ width: `${(ins.total / maxIns) * 100}%`, background: insColors[i % insColors.length], height: '8px', borderRadius: '3px' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Monthly Revenue */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Monthly Revenue Trend</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: '140px' }}>
            {monthlyRevenue.map((m) => (
              <div key={m.month} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <div style={{ width: '100%', height: `${(m.total / maxMonth) * 120}px`, background: '#EF9F27', borderRadius: '3px 3px 0 0' }} />
                <span style={{ color: '#5A8FA8', fontSize: '9px' }}>{m.month_name?.slice(0, 3)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue by Admission Type */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Revenue by Admission Type</p>
          {admissionRevenue.map((a, i) => (
            <div key={a.admission_type} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{a.admission_type}</span>
                <span style={{ color: '#8AB4CC', fontSize: '11px' }}>${(a.total / 1e6).toFixed(1)}M</span>
              </div>
              <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                <div style={{ width: `${(a.total / maxAdm) * 100}%`, background: admColors[i % admColors.length], height: '8px', borderRadius: '3px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}