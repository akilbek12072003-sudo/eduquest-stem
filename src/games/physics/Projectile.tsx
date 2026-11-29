
import { useState, useEffect } from 'react'
import './Projectile.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const planets = [
  { name: '🌍 Жер', g: 9.81 },
  { name: '🌕 Ай', g: 1.62 },
  { name: '🔴 Марс', g: 3.71 },
]

const missions = [
  { name: 'Алғашқы ұшу', target: 20, planet: 0 },
  { name: 'Дәл мерген', target: 40, planet: 0 },
  { name: 'Алыс нысана', target: 60, planet: 0 },
  { name: 'Жоғары жылдамдық', target: 100, planet: 0 },
  { name: 'Айға саяхат', target: 80, planet: 1 },
  { name: 'Ай зерттеушісі', target: 150, planet: 1 },
  { name: 'Айдағы рекорд', target: 250, planet: 1 },
  { name: 'Марс миссиясы', target: 50, planet: 2 },
  { name: 'Марс зертханасы', target: 120, planet: 2 },
  { name: 'Баллистика шебері', target: 200, planet: 2 },
]

export default function Projectile({
  onBack,
  onEarnXP,
}: Props) {
  const [speed, setSpeed] = useState(20)
  const [angle, setAngle] = useState(45)
  const [planet, setPlanet] = useState(0)
  const [time, setTime] = useState(0)
  const [running, setRunning] = useState(false)
  const [mode, setMode] = useState<'free' | 'mission'>('free')
  const [current, setCurrent] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      const data = JSON.parse(
        localStorage.getItem('projectile-completed') || '[]'
      )
      return Array.isArray(data)
        ? [...new Set<number>(data.filter(
            (n: number) =>
              Number.isInteger(n) && n >= 0 && n < 10
          ))]
        : []
    } catch {
      return []
    }
  })

  const g = planets[planet].g
  const rad = angle * Math.PI / 180
  const vx = speed * Math.cos(rad)
  const vy = speed * Math.sin(rad)
  const flight = 2 * vy / g
  const range = vx * flight
  const height = vy * vy / (2 * g)
  const mission = missions[current]
  const target = mode === 'mission' ? mission.target : range
  const scale = Math.min(
    640 / Math.max(range, target, 1),
    220 / Math.max(height, 1)
  )

  const x = vx * time
  const y = Math.max(0, vy * time - g * time * time / 2)

  const trajectory = Array.from({ length: 101 }, (_, i) => {
    const t = flight * i / 100
    const px = 55 + vx * t * scale
    const py = 280 - (vy * t - g * t * t / 2) * scale
    return `${i === 0 ? 'M' : 'L'}${px} ${py}`
  }).join(' ')

  useEffect(() => {
    if (!running) return

    const start = performance.now()

    const timer = window.setInterval(() => {
      const elapsed = (performance.now() - start) / 1000

      // Ұзақ ұшуларды 4 секундта көрсету
      const simulatedTime = Math.min(
        flight,
        elapsed * Math.max(1, flight / 4)
      )

      setTime(simulatedTime)

      if (simulatedTime >= flight) {
        setRunning(false)
      }
    }, 16)

    return () => window.clearInterval(timer)
  }, [running, flight])

  function reset() {
    setRunning(false)
    setTime(0)
    setFeedback('')
  }

  function selectMission(index: number) {
    reset()
    setCurrent(index)
    setPlanet(missions[index].planet)
    setMode('mission')
  }

  function launch() {
    setTime(0)
    setFeedback('')
    setRunning(true)
  }

  function checkMission() {
    if (running || time < flight - 0.001) {
      setFeedback('Алдымен денені ұшырып, тәжірибені аяқта.')
      return
    }

    if (Math.abs(range - mission.target) > 2) {
      setFeedback(
        `Нысанаға дәл тимеді. Айырмашылық: ${
          Math.abs(range - mission.target).toFixed(2)
        } м. Параметрлерді өзгерт.`
      )
      return
    }

    if (!completed.includes(current)) {
      const updated = [...completed, current]
      setCompleted(updated)
      localStorage.setItem(
        'projectile-completed',
        JSON.stringify(updated)
      )
      onEarnXP(30)
      setFeedback('🎉 Нысанаға дәл тидің! +30 XP')
    } else {
      setFeedback('Дұрыс! Бұл миссияның XP ұпайы бұрын алынған.')
    }
  }

  return (
    <div className="pj-page">
      <div className="pj-top">
        <button onClick={onBack}>← Пәндерге оралу</button>
        <strong>🏆 {completed.length * 30} XP</strong>
      </div>

      <header className="pj-heading">
        <small>ФИЗИКА · VIRTUAL LABORATORY</small>
        <h1>🚀 Projectile Lab</h1>
        <h2>Бұрыштай лақтырылған дене</h2>
        <p>
          Жылдамдық пен бұрышты өзгертіп,
          дененің қозғалысын зертте.
        </p>
      </header>

      <section className="pj-panel">
        <h2>📚 Теория</h2>
        <p>
          Горизонтқа бұрыш жасай лақтырылған дене
          ауа кедергісі болмаған жағдайда парабола
          бойымен қозғалады.
        </p>

        <div className="pj-formulas">
          <div>vₓ = v₀ cos α</div>
          <div>vᵧ₀ = v₀ sin α</div>
          <div>T = 2v₀ sin α / g</div>
          <div>L = v₀² sin 2α / g</div>
          <div>H = v₀² sin² α / 2g</div>
          <div>y = vᵧ₀t − gt²/2</div>
        </div>
      </section>

      <div className="pj-tabs">
        <button
          className={mode === 'free' ? 'active' : ''}
          onClick={() => {
            reset()
            setMode('free')
          }}
        >
          🔬 Еркін зерттеу
        </button>
        <button
          className={mode === 'mission' ? 'active' : ''}
          onClick={() => selectMission(current)}
        >
          🎯 Миссиялар
        </button>
      </div>

      {mode === 'mission' && (
        <section className="pj-panel">
          <div className="pj-missions">
            {missions.map((m, i) => (
              <button
                key={m.name}
                className={i === current ? 'active' : ''}
                onClick={() => selectMission(i)}
              >
                {completed.includes(i) ? '✓' : i + 1}
              </button>
            ))}
          </div>

          <h2>{mission.name}</h2>
          <p>
            {planets[mission.planet].name} бетінде
            {' '}{mission.target} метр қашықтықтағы
            нысанаға дәл тигіз.
          </p>
          <p>Рұқсат етілген ауытқу: ±2 м.</p>
          <p>Марапат: 30 XP</p>
        </section>
      )}

      <div className="pj-workspace">
        <section className="pj-panel">
          <h2>🔬 Қозғалыс симуляторы</h2>

          <svg viewBox="0 0 760 330" className="pj-scene">
            <defs>
              <pattern
                id="pj-grid"
                width="30"
                height="30"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M30 0H0V30"
                  fill="none"
                  stroke="#1e293b"
                />
              </pattern>
            </defs>

            <rect width="760" height="330" fill="#050a13" />
            <rect width="760" height="330" fill="url(#pj-grid)" />

            <path
              d="M55 25V280H735"
              stroke="#64748b"
              strokeWidth="2"
              fill="none"
            />

            <path
              d={trajectory}
              stroke="#fbbf24"
              strokeWidth="3"
              strokeDasharray="7 5"
              fill="none"
            />

            <line
              x1={55 + range * scale / 2}
              y1="280"
              x2={55 + range * scale / 2}
              y2={280 - height * scale}
              stroke="#60a5fa"
              strokeDasharray="5 5"
            />

            <text
              x={55 + range * scale / 2}
              y={265 - height * scale}
              textAnchor="middle"
              fill="#60a5fa"
              fontSize="14"
            >
              H = {height.toFixed(1)} м
            </text>

            <circle
              cx={55 + target * scale}
              cy="280"
              r="15"
              fill="#ef444430"
              stroke="#ef4444"
              strokeWidth="3"
            />

            <circle
              cx={55 + target * scale}
              cy="280"
              r="5"
              fill="#ef4444"
            />

            <circle
              cx={55 + x * scale}
              cy={280 - y * scale}
              r="9"
              fill="#fbbf24"
              stroke="#fff"
              strokeWidth="2"
            />

            <text x="20" y="20" fill="#94a3b8" fontSize="13">
              y, м
            </text>

            <text x="720" y="310" fill="#94a3b8" fontSize="13">
              x, м
            </text>

            <text
              x={55 + target * scale}
              y="310"
              fill="#f87171"
              fontSize="12"
              textAnchor="middle"
            >
              {target.toFixed(1)} м
            </text>
          </svg>

          <div className="pj-actions">
            <button
              className="pj-primary"
              onClick={launch}
              disabled={running}
            >
              🚀 Ұшыру
            </button>
            <button onClick={reset}>
              ↻ Қайта бастау
            </button>
          </div>

          <p>
            Уақыт: {time.toFixed(2)} / {flight.toFixed(2)} с
          </p>

          <div className="pj-progress">
            <div style={{ width: `${time / flight * 100}%` }} />
          </div>
        </section>

        <section className="pj-panel">
          <h2>🎛️ Басқару панелі</h2>

          <label>
            Бастапқы жылдамдық
            <strong>{speed} м/с</strong>
          </label>
          <input
            type="range"
            min="5"
            max="50"
            step="0.5"
            value={speed}
            onChange={e => {
              reset()
              setSpeed(Number(e.target.value))
            }}
          />

          <label>
            Лақтыру бұрышы
            <strong>{angle}°</strong>
          </label>
          <input
            type="range"
            min="5"
            max="85"
            value={angle}
            onChange={e => {
              reset()
              setAngle(Number(e.target.value))
            }}
          />

          <h3>Аспан денесін таңда</h3>

          <div className="pj-planets">
            {planets.map((p, i) => (
              <button
                key={p.name}
                disabled={mode === 'mission'}
                className={planet === i ? 'active' : ''}
                onClick={() => {
                  reset()
                  setPlanet(i)
                }}
              >
                {p.name}
                <small>g = {p.g} м/с²</small>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className="pj-panel">
        <h2>📊 Тәжірибе нәтижелері</h2>

        <div className="pj-results">
          {[
            ['Ұшу қашықтығы', range, 'м'],
            ['Максималды биіктік', height, 'м'],
            ['Ұшу уақыты', flight, 'с'],
            ['Көлденең жылдамдық', vx, 'м/с'],
            ['Ағымдағы биіктік', y, 'м'],
            ['Ағымдағы қашықтық', x, 'м'],
          ].map(([name, value, unit]) => (
            <div key={String(name)}>
              <span>{name}</span>
              <strong>{Number(value).toFixed(2)}</strong>
              <small>{unit}</small>
            </div>
          ))}
        </div>
      </section>

      {mode === 'mission' && (
        <section className="pj-panel">
          <h2>🎯 Нәтижені тексеру</h2>

          <button
            className="pj-primary"
            onClick={checkMission}
          >
            ✓ Миссияны тексеру
          </button>

          {feedback && (
            <div className="pj-feedback" role="status">
              {feedback}
            </div>
          )}

          {completed.includes(current) && current < 9 && (
            <button onClick={() => selectMission(current + 1)}>
              Келесі миссия →
            </button>
          )}
        </section>
      )}

      <section className="pj-panel">
        <h2>🏆 Зерттеушінің жетістіктері</h2>
        <h3>{completed.length}/10 миссия</h3>

        <div className="pj-progress">
          <div style={{ width: `${completed.length * 10}%` }} />
        </div>

        <p>Жиналған XP: {completed.length * 30}/300</p>

        {completed.length === 10 && (
          <h2>🏅 Баллистика шебері!</h2>
        )}
      </section>

      <p className="pj-note">
        Модельде ауа кедергісі ескерілмейді.
        Лақтыру және қону биіктіктері бірдей.
        Анимация уақыты экранға бейімделген.
      </p>
    </div>
  )
}
