
import { useState } from 'react'
import './PhysicsLab.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const elements = [
  ['H', 'Сутек'],
  ['He', 'Гелий'],
  ['Li', 'Литий'],
  ['Be', 'Бериллий'],
  ['B', 'Бор'],
  ['C', 'Көміртек'],
  ['N', 'Азот'],
  ['O', 'Оттек'],
  ['F', 'Фтор'],
  ['Ne', 'Неон'],
]

const missions = [
  { p: 1, n: 0, e: 1, name: 'Сутек-1' },
  { p: 2, n: 2, e: 2, name: 'Гелий-4' },
  { p: 3, n: 4, e: 3, name: 'Литий-7' },
  { p: 6, n: 6, e: 6, name: 'Көміртек-12' },
  { p: 7, n: 7, e: 7, name: 'Азот-14' },
  { p: 8, n: 8, e: 8, name: 'Оттек-16' },
  { p: 9, n: 10, e: 9, name: 'Фтор-19' },
  { p: 10, n: 10, e: 10, name: 'Неон-20' },
  { p: 3, n: 4, e: 2, name: 'Li⁺ ионы' },
  { p: 8, n: 8, e: 10, name: 'O²⁻ ионы' },
]

export default function Atom({ onBack, onEarnXP }: Props) {
  const [p, setP] = useState(1)
  const [n, setN] = useState(0)
  const [e, setE] = useState(1)
  const [mission, setMission] = useState(0)
  const [message, setMessage] = useState('')
  const [done, setDone] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('atom-done') || '[]')
    } catch {
      return []
    }
  })

  const element = elements[p - 1]
  const charge = p - e
  const task = missions[mission]

  function check() {
    if (p !== task.p || n !== task.n || e !== task.e) {
      setMessage('Бөлшектер санын қайта тексер!')
      return
    }

    if (done.includes(mission)) {
      setMessage('Дұрыс! Миссия бұрын орындалған.')
      return
    }

    const updated = [...done, mission]
    setDone(updated)
    localStorage.setItem('atom-done', JSON.stringify(updated))
    onEarnXP(30)
    setMessage('🎉 Керемет! +30 XP')
  }

  return (
    <div className="pl-page">
      <div className="pl-top">
        <button onClick={onBack}>← Артқа</button>
        <strong>🏆 {done.length * 30} XP</strong>
      </div>

      <header className="pl-heading">
        <small>EDUQUEST STEM · PHYSICS</small>
        <h1>⚛️ Atom Builder</h1>
        <h2>Атом құрастыру</h2>
        <p>Бөлшектерді өзгертіп, жаңа атомдар құрастыр.</p>
      </header>

      <section className="pl-panel">
        <h2>📚 Теория</h2>
        <p>Протон оң, электрон теріс зарядталған. Нейтронның заряды жоқ.</p>
        <div className="pl-formula">
          Z = p | A = p + n | q = (p − e)e₀
        </div>
      </section>

      <div className="pl-grid">
        <section className="pl-panel">
          <h2>Атом моделі</h2>

          <svg viewBox="0 0 400 400" className="pl-svg">
            <circle cx="200" cy="200" r="90"
              fill="none" stroke="#334155" />
            <circle cx="200" cy="200" r="155"
              fill="none" stroke="#334155" />

            {Array.from({ length: p + n }, (_, i) => {
              const a = i * 2.4
              const r = 12 * Math.sqrt(i)

              return (
                <circle key={i}
                  cx={200 + Math.cos(a) * r}
                  cy={200 + Math.sin(a) * r}
                  r="13"
                  fill={i < p ? '#ef4444' : '#94a3b8'}
                  stroke="#fff"
                  strokeWidth="1"
                />
              )
            })}

            {Array.from({ length: e }, (_, i) => {
              const inner = i < 2
              const count = inner ? Math.min(e, 2) : e - 2
              const a = (inner ? i : i - 2) * Math.PI * 2 / count
              const r = inner ? 90 : 155

              return (
                <circle key={i}
                  cx={200 + Math.cos(a) * r}
                  cy={200 + Math.sin(a) * r}
                  r="8"
                  fill="#38bdf8"
                />
              )
            })}
          </svg>

          <div className="pl-element">
            <small>{p + n}</small>
            <strong>{element[0]}</strong>
            <span>{element[1]}</span>
            <small>Z = {p}</small>
          </div>
        </section>

        <section className="pl-panel">
          <h2>🎛️ Басқару панелі</h2>

          <label>🔴 Протон: {p}</label>
          <input type="range" min="1" max="10"
            value={p} onChange={x => setP(+x.target.value)} />

          <label>⚪ Нейтрон: {n}</label>
          <input type="range" min="0" max="20"
            value={n} onChange={x => setN(+x.target.value)} />

          <label>🔵 Электрон: {e}</label>
          <input type="range" min="0" max="10"
            value={e} onChange={x => setE(+x.target.value)} />

          <div className="pl-results">
            <div><span>Массалық сан</span><strong>{p + n}</strong></div>
            <div><span>Заряд саны</span><strong>{charge}</strong></div>
          </div>

          <div className="pl-feedback">
            {charge === 0 ? 'Бейтарап атом' :
              charge > 0 ? 'Оң ион — катион' :
              'Теріс ион — анион'}
          </div>
        </section>
      </div>

      <section className="pl-panel">
        <h2>🎯 Миссиялар</h2>

        <div className="pl-buttons">
          {missions.map((m, i) => (
            <button key={m.name}
              className={mission === i ? 'active' : ''}
              onClick={() => {
                setMission(i)
                setMessage('')
              }}>
              {done.includes(i) ? '✓' : i + 1}
            </button>
          ))}
        </div>

        <h3>{task.name} құрастыр</h3>
        <p>Протон: {task.p} · Нейтрон: {task.n} · Электрон: {task.e}</p>

        <button className="pl-primary" onClick={check}>
          Нәтижені тексеру
        </button>

        <p className="pl-feedback">{message}</p>
        <p>Орындалды: {done.length}/10</p>
        <progress value={done.length} max="10" />
      </section>

      <p className="pl-note">
        Бұл атомның жеңілдетілген оқу моделі.
        Электрондар нақты жағдайда классикалық орбитамен қозғалмайды.
      </p>
    </div>
  )
}
