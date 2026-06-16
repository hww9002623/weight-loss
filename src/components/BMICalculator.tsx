'use client'

import { useState } from 'react'

export default function BMICalculator() {
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [result, setResult] = useState<{ value: number; category: string } | null>(null)
  const [error, setError] = useState('')

  const calculate = () => {
    setError('')
    const h = parseFloat(height)
    const w = parseFloat(weight)

    if (!h || h < 50 || h > 250) { setError('请输入有效身高（50-250cm）'); return }
    if (!w || w < 20 || w > 300) { setError('请输入有效体重（20-300kg）'); return }

    const bmi = w / ((h / 100) ** 2)
    let category = ''
    if (bmi < 18.5) category = '偏瘦'
    else if (bmi < 24) category = '正常'
    else if (bmi < 28) category = '偏胖'
    else category = '肥胖'
    setResult({ value: parseFloat(bmi.toFixed(1)), category })
  }

  const badgeColor = (cat: string) => {
    const m: Record<string, string> = {
      '正常': 'var(--accent2)', '偏瘦': 'var(--accent4)',
      '偏胖': '#8a6a2a', '肥胖': 'var(--accent1)',
    }
    return m[cat] || m['正常']
  }

  return (
    <div className="calc-card">
      <h3 className="calc-title">BMI</h3>
      <p className="calc-sub">体重指数 · 了解你的体重是否健康</p>

      <div className="calc-fields">
        <div className="calc-field">
          <label className="calc-label" htmlFor="bmi-height">身高 <span className="calc-unit">cm</span></label>
          <input id="bmi-height" type="number" inputMode="decimal" name="height" autoComplete="off" className="calc-input" value={height} onChange={e => setHeight(e.target.value)} onKeyDown={e => e.key === 'Enter' && calculate()} placeholder="160" aria-describedby={error ? 'bmi-error' : undefined} />
        </div>
        <div className="calc-field">
          <label className="calc-label" htmlFor="bmi-weight">体重 <span className="calc-unit">kg</span></label>
          <input id="bmi-weight" type="number" inputMode="decimal" name="weight" autoComplete="off" className="calc-input" value={weight} onChange={e => setWeight(e.target.value)} onKeyDown={e => e.key === 'Enter' && calculate()} placeholder="55" aria-describedby={error ? 'bmi-error' : undefined} />
        </div>
      </div>

      <button className="calc-btn" onClick={calculate}>
        计算
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </button>

      {error && <p className="calc-error" role="alert" id="bmi-error">{error}</p>}

      {result && !error && (
        <div className="calc-result" aria-live="polite">
          <span className="calc-result-label">BMI</span>
          <span className="calc-result-num">{result.value}</span>
          <span className="calc-badge" style={{ color: badgeColor(result.category) }}>{result.category}</span>
        </div>
      )}
    </div>
  )
}
