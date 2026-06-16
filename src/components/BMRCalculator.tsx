'use client'

import { useState } from 'react'

export default function BMRCalculator() {
  const [gender, setGender] = useState<'female' | 'male'>('female')
  const [height, setHeight] = useState('')
  const [weight, setWeight] = useState('')
  const [age, setAge] = useState('')
  const [result, setResult] = useState<{ bmr: number; tdee: { label: string; value: number }[] } | null>(null)
  const [error, setError] = useState('')

  const calculate = () => {
    setError('')
    const h = parseFloat(height)
    const w = parseFloat(weight)
    const a = parseFloat(age)

    if (!h || h < 100 || h > 250) { setError('请输入有效身高（100-250cm）'); return }
    if (!w || w < 20 || w > 300) { setError('请输入有效体重（20-300kg）'); return }
    if (!a || a < 10 || a > 120) { setError('请输入有效年龄（10-120岁）'); return }

    const bmr = gender === 'female'
      ? 447.593 + 9.247 * w + 3.098 * h - 4.330 * a
      : 88.362 + 13.397 * w + 4.799 * h - 5.677 * a

    setResult({
      bmr: Math.round(bmr),
      tdee: [
        { label: '久坐', value: Math.round(bmr * 1.2) },
        { label: '轻度活动', value: Math.round(bmr * 1.375) },
        { label: '中等强度', value: Math.round(bmr * 1.55) },
        { label: '高强度', value: Math.round(bmr * 1.725) },
      ],
    })
  }

  return (
    <div className="calc-card">
      <h3 className="calc-title">BMR</h3>
      <p className="calc-sub">基础代谢率 · 估算你的每日基础消耗</p>

      <div className="calc-gender" role="radiogroup" aria-label="性别">
        {(['female', 'male'] as const).map(g => (
          <button
            key={g}
            className={`calc-gender-btn${gender === g ? ' active' : ''}`}
            onClick={() => setGender(g)}
            role="radio"
            aria-checked={gender === g}
          >
            {g === 'female' ? '女' : '男'}
          </button>
        ))}
      </div>

      <div className="calc-fields">
        <div className="calc-field">
          <label className="calc-label" htmlFor="bmr-height">身高 <span className="calc-unit">cm</span></label>
          <input id="bmr-height" type="number" inputMode="decimal" name="height" autoComplete="off" className="calc-input" value={height} onChange={e => setHeight(e.target.value)} onKeyDown={e => e.key === 'Enter' && calculate()} placeholder="160" aria-describedby={error ? 'bmr-error' : undefined} />
        </div>
        <div className="calc-field">
          <label className="calc-label" htmlFor="bmr-weight">体重 <span className="calc-unit">kg</span></label>
          <input id="bmr-weight" type="number" inputMode="decimal" name="weight" autoComplete="off" className="calc-input" value={weight} onChange={e => setWeight(e.target.value)} onKeyDown={e => e.key === 'Enter' && calculate()} placeholder="55" aria-describedby={error ? 'bmr-error' : undefined} />
        </div>
      </div>

      <div className="calc-field" style={{ marginBottom: '1.2rem' }}>
        <label className="calc-label" htmlFor="bmr-age">年龄 <span className="calc-unit">岁</span></label>
        <input id="bmr-age" type="number" inputMode="decimal" name="age" autoComplete="off" className="calc-input" value={age} onChange={e => setAge(e.target.value)} onKeyDown={e => e.key === 'Enter' && calculate()} placeholder="25" aria-describedby={error ? 'bmr-error' : undefined} />
      </div>

      <button className="calc-btn" onClick={calculate}>
        计算
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M17 8l4 4m0 0l-4 4m4-4H3" />
        </svg>
      </button>

      {error && <p className="calc-error" role="alert" id="bmr-error">{error}</p>}

      {result && !error && (
        <div className="calc-result" aria-live="polite">
          <span className="calc-result-label">BMR</span>
          <span className="calc-result-num">{result.bmr} <small>kcal/天</small></span>

          <div className="calc-tdee">
            {result.tdee.map((t, i) => (
              <div key={i} className="calc-tdee-row">
                <span className="calc-tdee-label">{t.label}</span>
                <span className="calc-tdee-val">{t.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
