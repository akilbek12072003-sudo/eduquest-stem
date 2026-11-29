
import { useState } from 'react'
import './PhysicsLab.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const missions = [
  { u: 6, r: 3 },
  { u: 12, r: 4 },
  { u: 24, r: 8 },
  { u: 10, r: 5 },
  { u: 9, r: 3 },
  { u: 15, r: 10 },
  { u: 20, r: 5 },
  { u: 18, r: 6 },
  { u: 24, r: 12 },
  { u: 5, r: 20 },
]

export default function Electricity({
  onBack, onEarnXP
}: Props) {
  const [u, setU] = useState(12)
  const [r, setR] = useState(6)
  const [closed, setClosed] = useState(true)
  const [mission, setMission] = useState(0)
  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('electricity-done') || '[]')
    } catch {
      return []
    }
  })

  const current = closed ? u / r : 0
  const power = u * current
  const task = missions[mission]

  function check() {
    const value = Number(answer.replace(',', '.'))

    if (!answer.trim() || !Number.isFinite(value) ||
      Math.abs(value - task.u / task.r) > 0.02) {
      setMessage('Қате. I = U / R формуласын қолдан.')
      return
    }

    if (done.includes(mission)) {
      setMessage('Дұрыс! Бұрын орындалған.')
      return
    }

    const updated = [...done, mission]
    setDone(updated)
    localStorage.setItem('electricity-done', JSON.stringify(updated))
    onEarnXP(30)
    setMessage('🎉 Дұрыс! +30 XP')
  }

  return (
    <div className="pl-page">
      <div className="pl-top">
        <button onClick={onBack}>← Артқа</button>
        <strong>🏆 {done.length * 30} XP</strong>
      </div>

      <header className="pl-heading">
        <small>EDUQUEST STEM · PHYSICS</small>
        <h1>💡 Electric Circuit Lab</h1>
        <h2>Электр тізбегі және Ом заңы</h2>
      </header>

      <section className="pl-panel">
        <h2>📚 Теория</h2>
        <div className="pl-formula">I = U / R</div>
        <div className="pl-formula">P = UI = I²R</div>
        <p>I — ток күші, U — кернеу, R — кедергі.</p>
      </section>

      <div className="pl-grid">
        <section className="pl-panel">
          <h2>Электр тізбегі</h2>

          <svg viewBox="0 0 500 330" className="pl-svg">
            <path d="M60 140V60H210 M290 60H440V270H60V190"
              stroke={closed ? '#fbbf24' : '#64748b'}
              strokeWidth="4" fill="none" />

            <line x1="35" y1="140" x2="85" y2="140"
              stroke="#fff" strokeWidth="5" />
            <line x1="45" y1="160" x2="75" y2="160"
              stroke="#fff" strokeWidth="5" />
            <path d="M60 160V190" stroke="#64748b"
              strokeWidth="4" />

            <text x="15" y="130" fill="#fbbf24">+</text>
            <text x="15" y="180" fill="#fbbf24">−</text>
            <text x="90" y="155" fill="#fff">{u} V</text>

            <circle cx="210" cy="60" r="6" fill="#fff" />
            <circle cx="290" cy="60" r="6" fill="#fff" />
            <line x1="210" y1="60" x2="290"
              y2={closed ? 60 : 25}
              stroke="#fff" strokeWidth="4" />

            <rect x="405" y="120" width="70" height="90"
              rx="5" fill="#172033" stroke="#fbbf24"
              strokeWidth="3" />

            <text x="440" y="170" textAnchor="middle"
              fill="#fff">{r} Ω</text>

            <circle cx="250" cy="270" r="28"
              fill="#101b2c" stroke="#38bdf8" strokeWidth="3" />

            <text x="250" y="276" textAnchor="middle"
              fill="#38bdf8" fontSize="20">A</text>

            {closed && Array.from({ length: 8 }, (_, i) => (
              <circle key={i} r="4" fill="#fbbf24">
                <animateMotion
                  dur={`${Math.max(0.5, 5 / current)}s`}
                  begin={`${-i * Math.max(0.5, 5 / current) / 8}s`}
                  repeatCount="indefinite"
                  path="M60 60H440V270H60Z"
                />
              </circle>
            ))}
          </svg>

          <div className="pl-feedback">
            {closed ? '🟢 Тізбек тұйық' : '🔴 Тізбек ажыратылған'}
          </div>

          <button className="pl-primary"
            onClick={() => setClosed(!closed)}>
            {closed ? 'Тізбекті ажырату' : 'Тізбекті қосу'}
          </button>
        </section>

        <section className="pl-panel">
          <h2>🎛️ Басқару панелі</h2>

          <label>Кернеу: {u} В</label>
          <input type="range" min="1" max="24"
            value={u} onChange={e => setU(+e.target.value)} />

          <label>Кедергі: {r} Ом</label>
          <input type="range" min="1" max="30"
            value={r} onChange={e => setR(+e.target.value)} />

          <div className="pl-results">
            <div>
              <span>Ток күші</span>
              <strong>{current.toFixed(2)}</strong>
              <small>А</small>
            </div>
            <div>
              <span>Қуат</span>
              <strong>{power.toFixed(2)}</strong>
              <small>Вт</small>
            </div>
          </div>

          <div className="pl-formula">
            I = {u} / {r} = {current.toFixed(2)} A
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

        <p>U = {task.u} В, R = {task.r} Ом. Ток күшін есепте.</p>

        <input className="pl-answer"
          inputMode="decimal"
          placeholder="Жауап, А"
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
        Идеал кернеу көзі мен резистордың виртуалды моделі.
      </p>
    </div>
  )
}
