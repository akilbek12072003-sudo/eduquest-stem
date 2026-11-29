
import { useState } from 'react'
import './PhysicsLab.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const missions = [
  { n: 1, t: 300, v: 10 },
  { n: 2, t: 300, v: 10 },
  { n: 1, t: 600, v: 10 },
  { n: 1, t: 300, v: 20 },
  { n: 2, t: 400, v: 20 },
  { n: 3, t: 500, v: 30 },
  { n: 4, t: 300, v: 40 },
  { n: 2, t: 600, v: 15 },
  { n: 5, t: 400, v: 25 },
  { n: 3, t: 600, v: 10 },
]

export default function Gas({ onBack, onEarnXP }: Props) {
  const [n, setN] = useState(1)
  const [t, setT] = useState(300)
  const [v, setV] = useState(10)
  const [mission, setMission] = useState(0)
  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [done, setDone] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('gas-done') || '[]')
    } catch {
      return []
    }
  })

  const pressure = n * 8.314 * t / v
  const task = missions[mission]
  const correct = task.n * 8.314 * task.t / task.v
  const chamberHeight = 65 + v * 5
  const count = Math.round(n * 12)

  function check() {
    if (!answer.trim() ||
      Math.abs(Number(answer.replace(',', '.')) - correct) > 1 ||
      !Number.isFinite(Number(answer.replace(',', '.')))) {
      setMessage('Қате. P = nRT / V формуласын қолдан.')
      return
    }

    if (done.includes(mission)) {
      setMessage('Дұрыс! Бұрын орындалған.')
      return
    }

    const updated = [...done, mission]
    setDone(updated)
    localStorage.setItem('gas-done', JSON.stringify(updated))
    onEarnXP(30)
    setMessage('🎉 Дұрыс жауап! +30 XP')
  }

  return (
    <div className="pl-page">
      <div className="pl-top">
        <button onClick={onBack}>← Артқа</button>
        <strong>🏆 {done.length * 30} XP</strong>
      </div>

      <header className="pl-heading">
        <small>EDUQUEST STEM · PHYSICS</small>
        <h1>🧪 Gas Laboratory</h1>
        <h2>Менделеев–Клапейрон заңы</h2>
        <p>Идеал газдың параметрлерін зертте.</p>
      </header>

      <section className="pl-panel">
        <h2>📚 Теория</h2>
        <div className="pl-formula">PV = nRT</div>
        <p>R = 8,314 Дж/(моль·К). Температура Кельвинмен өлшенеді.</p>
        <p>Көлем литрмен берілсе, қысым килопаскальмен есептеледі.</p>
      </section>

      <div className="pl-grid">
        <section className="pl-panel">
          <h2>Газ камерасы</h2>

          <div className="pl-chamber"
            style={{ height: chamberHeight }}>
            {Array.from({ length: count }, (_, i) => (
              <span key={i}
                className="pl-particle"
                style={{
                  left: `${5 + (i * 37) % 88}%`,
                  top: `${8 + (i * 23) % 80}%`,
                  animationDuration: `${600 / t + i % 3 * 0.15}s`,
                  animationDelay: `${-i * 0.13}s`,
                  background: t > 450 ? '#fb7185' : '#38bdf8',
                }}
              />
            ))}
          </div>

          <div className="pl-results">
            <div>
              <span>Қысым</span>
              <strong>{pressure.toFixed(2)}</strong>
              <small>кПа</small>
            </div>
            <div>
              <span>Температура</span>
              <strong>{(t - 273.15).toFixed(1)}</strong>
              <small>°C</small>
            </div>
          </div>
        </section>

        <section className="pl-panel">
          <h2>🎛️ Параметрлер</h2>

          <label>Зат мөлшері: {n} моль</label>
          <input type="range" min="1" max="5" step="0.5"
            value={n} onChange={e => setN(+e.target.value)} />

          <label>Температура: {t} К</label>
          <input type="range" min="200" max="600" step="10"
            value={t} onChange={e => setT(+e.target.value)} />

          <label>Көлем: {v} л</label>
          <input type="range" min="5" max="50"
            value={v} onChange={e => setV(+e.target.value)} />

          <div className="pl-formula">
            P = {n} × 8,314 × {t} / {v}
          </div>

          <button onClick={() => {
            setN(1)
            setT(300)
            setV(10)
          }}>↻ Қалпына келтіру</button>
        </section>
      </div>

      <section className="pl-panel">
        <h2>🎯 Есептер</h2>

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
          n = {task.n} моль, T = {task.t} К,
          V = {task.v} л. Газ қысымын тап.
        </p>

        <input className="pl-answer"
          type="text"
          inputMode="decimal"
          placeholder="Жауап, кПа"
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
        Бөлшектер анимациясы газ қозғалысының шартты көрінісі.
      </p>
    </div>
  )
}
