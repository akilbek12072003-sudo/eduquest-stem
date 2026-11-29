
import { useState } from 'react'
import './PhysicsLab.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const missions = [
  { q1: 1, q2: 1, r: 10 },
  { q1: 2, q2: -2, r: 20 },
  { q1: 3, q2: 3, r: 30 },
  { q1: -4, q2: -4, r: 40 },
  { q1: 5, q2: -5, r: 50 },
  { q1: 2, q2: 4, r: 20 },
  { q1: -3, q2: 6, r: 30 },
  { q1: 4, q2: 8, r: 40 },
  { q1: 5, q2: 10, r: 50 },
  { q1: -10, q2: 10, r: 20 },
]

function force(a: number, b: number, d: number) {
  return 9e9 * Math.abs(a * b) * 1e-12 /
    Math.pow(d / 100, 2)
}

export default function Electrostatic({
  onBack, onEarnXP
}: Props) {
  const [q1, setQ1] = useState(3)
  const [q2, setQ2] = useState(-3)
  const [distance, setDistance] = useState(30)
  const [mission, setMission] = useState(0)
  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('electrostatic-done') || '[]')
    } catch {
      return []
    }
  })

  const f = force(q1, q2, distance)
  const attraction = q1 * q2 < 0
  const task = missions[mission]
  const x1 = 250 - distance * 3
  const x2 = 250 + distance * 3

  function check() {
    const value = Number(answer.replace(',', '.'))
    const expected = force(task.q1, task.q2, task.r)

    if (!answer.trim() || !Number.isFinite(value) ||
      Math.abs(value - expected) > 0.01) {
      setMessage('Қате. Зарядтарды Кл, арақашықтықты метрге айналдыр.')
      return
    }

    if (done.includes(mission)) {
      setMessage('Дұрыс! Бұрын орындалған.')
      return
    }

    const updated = [...done, mission]
    setDone(updated)
    localStorage.setItem('electrostatic-done', JSON.stringify(updated))
    onEarnXP(30)
    setMessage('🎉 Миссия орындалды! +30 XP')
  }

  return (
    <div className="pl-page">
      <div className="pl-top">
        <button onClick={onBack}>← Артқа</button>
        <strong>🏆 {done.length * 30} XP</strong>
      </div>

      <header className="pl-heading">
        <small>EDUQUEST STEM · PHYSICS</small>
        <h1>⚡ Electrostatic Lab</h1>
        <h2>Электростатика және Кулон заңы</h2>
      </header>

      <section className="pl-panel">
        <h2>📚 Теория</h2>
        <div className="pl-formula">F = k|q₁q₂| / r²</div>
        <p>k ≈ 9 × 10⁹ Н·м²/Кл²</p>
        <p>Аттас зарядтар тебіледі, әр аттас зарядтар тартылады.</p>
      </section>

      <div className="pl-grid">
        <section className="pl-panel">
          <h2>Зарядтардың әрекеттесуі</h2>

          <svg viewBox="0 0 500 300" className="pl-svg">
            <defs>
              <marker id="el-arrow" markerWidth="7"
                markerHeight="7" refX="6" refY="3.5"
                orient="auto">
                <path d="M0 0L7 3.5L0 7Z" fill="#fbbf24" />
              </marker>
            </defs>

            <circle cx={x1} cy="140" r="30"
              fill={q1 > 0 ? '#ef4444' : q1 < 0 ? '#2563eb' : '#64748b'} />
            <circle cx={x2} cy="140" r="30"
              fill={q2 > 0 ? '#ef4444' : q2 < 0 ? '#2563eb' : '#64748b'} />

            <text x={x1} y="149" textAnchor="middle"
              fill="#fff" fontSize="25">
              {q1 > 0 ? '+' : q1 < 0 ? '−' : '0'}
            </text>
            <text x={x2} y="149" textAnchor="middle"
              fill="#fff" fontSize="25">
              {q2 > 0 ? '+' : q2 < 0 ? '−' : '0'}
            </text>

            {f > 0 && (
              <>
                <line x1={x1} y1="85"
                  x2={x1 + (attraction ? 45 : -45)}
                  y2="85" stroke="#fbbf24"
                  strokeWidth="4" markerEnd="url(#el-arrow)" />
                <line x1={x2} y1="85"
                  x2={x2 + (attraction ? -45 : 45)}
                  y2="85" stroke="#fbbf24"
                  strokeWidth="4" markerEnd="url(#el-arrow)" />
              </>
            )}

            <line x1={x1} y1="210" x2={x2} y2="210"
              stroke="#94a3b8" strokeDasharray="5 5" />

            <text x="250" y="240" fill="#fbbf24"
              textAnchor="middle">{distance} см</text>
          </svg>

          <div className="pl-feedback">
            {f === 0 ? 'Электр күші жоқ' :
              attraction ? '🧲 Зарядтар тартылады' :
              '↔ Зарядтар тебіледі'}
          </div>
        </section>

        <section className="pl-panel">
          <h2>🎛️ Параметрлер</h2>

          <label>Бірінші заряд: {q1} мкКл</label>
          <input type="range" min="-10" max="10"
            value={q1} onChange={e => setQ1(+e.target.value)} />

          <label>Екінші заряд: {q2} мкКл</label>
          <input type="range" min="-10" max="10"
            value={q2} onChange={e => setQ2(+e.target.value)} />

          <label>Арақашықтық: {distance} см</label>
          <input type="range" min="15" max="50"
            value={distance}
            onChange={e => setDistance(+e.target.value)} />

          <div className="pl-results">
            <div>
              <span>Кулон күші</span>
              <strong>{f.toFixed(3)}</strong>
              <small>Н</small>
            </div>
          </div>
        </section>
      </div>

      <section className="pl-panel">
        <h2>🎯 Миссиялар</h2>

        <div className="pl-buttons">
          {missions.map((_, i) => (
            <button key={i}
              className={mission === i ? 'active' : ''}
              onClick={() => {
                setMission(i)
                setAnswer('')
                setMessage('')
              }}>
              {done.includes(i) ? '✓' : i + 1}
            </button>
          ))}
        </div>

        <p>
          q₁ = {task.q1} мкКл, q₂ = {task.q2} мкКл,
          r = {task.r} см. Кулон күшінің модулін есепте.
        </p>

        <input className="pl-answer"
          inputMode="decimal"
          placeholder="Жауап, Н"
          value={answer}
          onChange={e => setAnswer(e.target.value)} />

        <button className="pl-primary" onClick={check}>
          Тексеру
        </button>

        <p className="pl-feedback">{message}</p>
        <p>Орындалды: {done.length}/10</p>
        <progress value={done.length} max="10" />
      </section>

      <p className="pl-note">
        Вакуумдағы нүктелік зарядтардың жеңілдетілген моделі.
      </p>
    </div>
  )
}
