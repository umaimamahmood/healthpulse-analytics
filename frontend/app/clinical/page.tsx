'use client'
import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import Nav from '../nav'

interface ConditionStay {
  medical_condition: string
  avg_stay: number
}

interface AgeGroup {
  age_group: string
  count: number
}

interface TestResult {
  test_results: string
  count: number
}

interface Medication {
  medication: string
  count: number
}

export default function Clinical() {
  const [conditionStay, setConditionStay] = useState<ConditionStay[]>([])
  const [ageGroups, setAgeGroups] = useState<AgeGroup[]>([])
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [medications, setMedications] = useState<Medication[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    const { data: stayData } = await supabase.rpc('get_condition_stay')
    const { data: ageData } = await supabase.rpc('get_age_groups')
    const { data: testData } = await supabase.rpc('get_test_results')
    const { data: medData } = await supabase.rpc('get_medications')

    if (stayData) setConditionStay(stayData)
    if (ageData) setAgeGroups(ageData)
    if (testData) setTestResults(testData)
    if (medData) setMedications(medData)
    setLoading(false)
  }

  const maxStay = conditionStay[0]?.avg_stay || 1
  const maxAge = Math.max(...ageGroups.map(a => a.count), 1)
  const maxMed = medications[0]?.count || 1
  const totalTests = testResults.reduce((a, t) => a + t.count, 0)

  const testColors: Record<string, string> = {
    Normal: '#1D9E75',
    Abnormal: '#E24B4A',
    Inconclusive: '#888780'
  }

  const ageOrder = ['0-20', '21-40', '41-60', '61-80', '81+']

  if (loading) return (
    <div style={{ background: '#0F1923', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <p style={{ color: '#5A8FA8', fontSize: '18px' }}>Loading clinical data...</p>
    </div>
  )

  return (
    <div style={{ background: '#0F1923', minHeight: '100vh', padding: '24px', fontFamily: 'sans-serif' }}>
      <Nav />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>

        {/* Avg Stay by Condition */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Avg Length of Stay by Condition</p>
          {conditionStay.map((c) => (
            <div key={c.medical_condition} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{c.medical_condition}</span>
                <span style={{ color: '#8AB4CC', fontSize: '11px' }}>{c.avg_stay} days</span>
              </div>
              <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                <div style={{ width: `${(c.avg_stay / maxStay) * 100}%`, background: '#5DCAA5', height: '8px', borderRadius: '3px' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Age Distribution */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Patient Age Distribution</p>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '12px', height: '140px', padding: '0 8px' }}>
            {ageOrder.map((age) => {
              const found = ageGroups.find(a => a.age_group === age)
              const count = found?.count || 0
              const height = `${(count / maxAge) * 120}px`
              return (
                <div key={age} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                  <span style={{ color: '#8AB4CC', fontSize: '10px' }}>{count.toLocaleString()}</span>
                  <div style={{ width: '100%', height, background: '#AFA9EC', borderRadius: '3px 3px 0 0' }} />
                  <span style={{ color: '#5A8FA8', fontSize: '10px' }}>{age}</span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Medication Distribution */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Medication Distribution</p>
          {medications.map((m) => (
            <div key={m.medication} style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{m.medication}</span>
                <span style={{ color: '#8AB4CC', fontSize: '11px' }}>{m.count.toLocaleString()}</span>
              </div>
              <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                <div style={{ width: `${(m.count / maxMed) * 100}%`, background: '#EF9F27', height: '8px', borderRadius: '3px' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Test Results */}
        <div style={{ background: '#1A2E3D', border: '0.5px solid #1E3A4A', borderRadius: '10px', padding: '16px 20px' }}>
          <p style={{ color: '#8AB4CC', fontSize: '13px', fontWeight: 500, margin: '0 0 16px' }}>Test Results Distribution</p>
          {testResults.map((t) => (
            <div key={t.test_results} style={{ marginBottom: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ color: '#5A8FA8', fontSize: '11px' }}>{t.test_results}</span>
                <span style={{ color: '#8AB4CC', fontSize: '11px' }}>{((t.count / totalTests) * 100).toFixed(1)}%</span>
              </div>
              <div style={{ background: '#0F1923', borderRadius: '3px', height: '8px' }}>
                <div style={{ width: `${(t.count / totalTests) * 100}%`, background: testColors[t.test_results] || '#888780', height: '8px', borderRadius: '3px' }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}