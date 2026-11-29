
import { useState, useEffect } from 'react'
import './Newton.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const G = 9.81

const laws = [
  {
    number: 'I',
    icon: '🛹',
    title: 'Инерция заңы',
    formula: 'ΣF = 0 → v = const',
    description:
      'Денеге әсер ететін күштердің қорытқысы нөлге тең болса, дене тыныштық күйін немесе бірқалыпты түзу сызықты қозғалысын сақтайды.',
    example:
      'Автобус кенет тоқтағанда жолаушының алға ұмтылуы.',
  },
  {
    number: 'II',
    icon: '🚀',
    title: 'Динамиканың негізгі заңы',
    formula: 'F = ma',
    description:
      'Дененің үдеуі қорытқы күшке тура пропорционал, ал массасына кері пропорционал.',
    example:
      'Бірдей күш әсерінен жеңіл арба ауыр арбаға қарағанда үлкен үдеу алады.',
  },
  {
    number: 'III',
    icon: '⚡',
    title: 'Әрекет және қарсы әрекет заңы',
    formula: 'F₁₂ = −F₂₁',
    description:
      'Екі дененің бір-біріне әсер ететін күштері модульдері бойынша тең және бағыттары қарама-қарсы.',
    example:
      'Зымыран газды артқа шығарып, өзі алға қозғалады.',
  },
]

const missions = [
  {
    title: 'Инерция құпиясы',
    task: 'Дене тыныштықта. Тарту күшін нөлге теңестір.',
    hint: 'F = 0 Н',
    check: (m: number, f: number, u: number, a: number) =>
      f === 0 && a === 0 && m > 0 && u >= 0,
    explanation:
      'Қорытқы күш нөлге тең болғанда бастапқыда тыныштықтағы дене қозғалмайды.',
  },
  {
    title: 'Алғашқы қозғалыс',
    task: 'Массасы 5 кг денеге 20 Н күш түсір. Үйкеліс болмасын.',
    hint: 'm = 5 кг, F = 20 Н, μ = 0',
    check: (m: number, f: number, u: number) =>
      m === 5 && f === 20 && u === 0,
    explanation: 'a = 20 / 5 = 4 м/с².',
  },
  {
    title: 'Ауыр дене',
    task: 'Массасы 10 кг денеге 20 Н күш түсір. Үйкеліс болмасын.',
    hint: 'm = 10 кг, F = 20 Н, μ = 0',
    check: (m: number, f: number, u: number) =>
      m === 10 && f === 20 && u === 0,
    explanation:
      'Масса екі есе артқанда, бірдей күш әсерінен үдеу екі есе кемиді.',
  },
  {
    title: 'Үлкен үдеу',
    task: 'Үйкеліссіз ортада 5 м/с² үдеу ал.',
    hint: 'Мысалы, m = 4 кг және F = 20 Н.',
    check: (m: number, f: number, u: number, a: number) =>
      m > 0 && f > 0 && u === 0 && Math.abs(a - 5) < 0.01,
    explanation: 'Үдеу қорытқы күштің массаға қатынасына тең.',
  },
  {
    title: 'Үйкеліс зертханасы',
    task: 'Массаны 10 кг, үйкеліс коэффициентін 0.5, күшті 60 Н етіп орнат.',
    hint: 'm = 10, μ = 0.5, F = 60',
    check: (m: number, f: number, u: number) =>
      m === 10 && f === 60 && Math.abs(u - 0.5) < 0.001,
    explanation:
      'Үйкеліс күші 49.05 Н. Қорытқы күш 10.95 Н.',
  },
  {
    title: 'Тепе-теңдік',
    task: 'Нөлден үлкен тарту күші әсер етсе де, дене тыныштықта қалсын.',
    hint: 'Үйкеліс тарту күшін теңгеруі керек.',
    check: (m: number, f: number, u: number, a: number) =>
      m > 0 && f > 0 && u > 0 && a === 0,
    explanation:
      'Тыныштық үйкелісі тарту күшін теңгергенде дене қозғалмайды.',
  },
  {
    title: 'Жылдам зерттеу',
    task: 'Үйкеліссіз ортада массасы 2 кг денеге 40 Н күш түсір.',
    hint: 'm = 2, F = 40, μ = 0',
    check: (m: number, f: number, u: number) =>
      m === 2 && f === 40 && u === 0,
    explanation: 'a = 40 / 2 = 20 м/с².',
  },
  {
    title: 'Үдеуді басқару',
    task: 'Үйкеліссіз ортада дәл 2 м/с² үдеу ал.',
    hint: 'F = 2m',
    check: (m: number, f: number, u: number, a: number) =>
      m > 0 && f > 0 && u === 0 && Math.abs(a - 2) < 0.01,
    explanation:
      'Күш пен массаның қатынасы 2-ге тең болғанда үдеу 2 м/с² болады.',
  },
  {
    title: 'Қозғалыс шекарасы',
    task: 'Үйкеліс коэффициентін нөлден үлкен етіп, 1–3 м/с² аралығында үдеу ал.',
    hint: 'Мысалы, m = 5 кг, F = 20 Н, μ = 0.2.',
    check: (m: number, f: number, u: number, a: number) =>
      m > 0 && f > 0 && u > 0 && a >= 1 && a <= 3,
    explanation:
      'Үйкеліс қорытқы күшті азайтады, сондықтан үдеу де азаяды.',
  },
  {
    title: 'Механика шебері',
    task: 'Массасы 20 кг денеге үйкеліссіз ортада 3 м/с² үдеу бер.',
    hint: 'F = ma = 20 × 3',
    check: (m: number, f: number, u: number, a: number) =>
      m === 20 && f === 60 && u === 0 && Math.abs(a - 3) < 0.01,
    explanation:
      'Ньютонның екінші заңы бойынша қажетті күш 60 Н.',
  },
]

function readCompleted(): number[] {
  try {
    const data = JSON.parse(
      localStorage.getItem('newton-completed') || '[]'
    )

    if (!Array.isArray(data)) return []

    return [...new Set<number>(
      data.filter(
        (n: number) =>
          Number.isInteger(n) &&
          n >= 0 &&
          n < missions.length
      )
    )]
  } catch {
    return []
  }
}

export default function Newton({
  onBack,
  onEarnXP,
}: Props) {
  const [mass, setMass] = useState(5)
  const [force, setForce] = useState(30)
  const [mu, setMu] = useState(0.2)

  const [time, setTime] = useState(0)
  const [running, setRunning] = useState(false)

  const [mode, setMode] =
    useState<'free' | 'mission'>('free')

  const [current, setCurrent] = useState(0)

  const [completed, setCompleted] =
    useState<number[]>(readCompleted)

  const [feedback, setFeedback] = useState('')
  const [success, setSuccess] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const [thirdForce, setThirdForce] = useState(40)

  const normal = mass * G
  const gravity = mass * G
  const maxFriction = mu * normal

  const friction = Math.min(force, maxFriction)
  const netForce = Math.max(0, force - friction)

  const acceleration = netForce / mass
  const velocity = acceleration * time
  const distance = acceleration * time * time / 2

  const mission = missions[current]

  const progress =
    completed.length / missions.length * 100

  useEffect(() => {
    if (!running) return

    const startedAt = performance.now() - time * 1000

    const interval = window.setInterval(() => {
      const elapsed =
        (performance.now() - startedAt) / 1000

      if (elapsed >= 5) {
        setTime(5)
        setRunning(false)
      } else {
        setTime(elapsed)
      }
    }, 30)

    return () => window.clearInterval(interval)
  }, [running])

  function resetSimulation() {
    setRunning(false)
    setTime(0)
  }

  function clearFeedback() {
    setFeedback('')
    setSuccess(false)
  }

  function changeMass(value: number) {
    resetSimulation()
    setMass(value)
    clearFeedback()
  }

  function changeForce(value: number) {
    resetSimulation()
    setForce(value)
    clearFeedback()
  }

  function changeMu(value: number) {
    resetSimulation()
    setMu(value)
    clearFeedback()
  }

  function resetAll() {
    resetSimulation()
    setMass(5)
    setForce(30)
    setMu(0.2)
    clearFeedback()
  }

  function selectMission(index: number) {
    setCurrent(index)
    setMode('mission')
    setShowHint(false)
    clearFeedback()
    resetSimulation()
  }

  function checkMission() {
    const correct = mission.check(
      mass,
      force,
      mu,
      acceleration
    )

    if (!correct) {
      setSuccess(false)
      setFeedback(
        'Әзірге дұрыс емес. Физикалық шамаларды қайта тексер.'
      )
      return
    }

    setSuccess(true)

    if (!completed.includes(current)) {
      const updated = [...completed, current]

      setCompleted(updated)

      localStorage.setItem(
        'newton-completed',
        JSON.stringify(updated)
      )

      onEarnXP(30)

      setFeedback(
        `Тамаша! +30 XP. ${mission.explanation}`
      )
    } else {
      setFeedback(
        `Дұрыс! ${mission.explanation} XP бұрын алынған.`
      )
    }
  }

  const blockX =
    135 + (distance / Math.max(10, acceleration * 12.5)) * 390

  const graphMax = Math.max(1, acceleration * 5)

  const graphX = 55 + time / 5 * 500

  const graphY =
    210 - velocity / graphMax * 180

  return (
    <div className="nt-page">

      <div className="nt-topbar">
        <button className="nt-secondary" onClick={onBack}>
          ← Пәндерге оралу
        </button>

        <div className="nt-xp">
          🏆 {completed.length * 30} XP
        </div>
      </div>

      <header className="nt-heading">
        <span>ФИЗИКА · MECHANICS LAB</span>
        <h1>⚛️ Newton Lab</h1>
        <h2>Ньютон заңдары</h2>
        <p>
          Күш, масса және қозғалыс арасындағы
          байланысты тәжірибе арқылы зертте.
        </p>
      </header>

      <section className="nt-panel">
        <h2>📚 Ньютонның үш заңы</h2>

        <div className="nt-laws">

          {laws.map(law => (
            <article className="nt-law" key={law.number}>

              <div className="nt-law-top">
                <span>{law.icon}</span>
                <strong>{law.number} ЗАҢ</strong>
              </div>

              <h3>{law.title}</h3>

              <div className="nt-formula">
                {law.formula}
              </div>

              <p>{law.description}</p>

              <div className="nt-example">
                💡 {law.example}
              </div>

            </article>
          ))}

        </div>
      </section>

      <div className="nt-modes">

        <button
          className={mode === 'free' ? 'active' : ''}
          onClick={() => {
            setMode('free')
            clearFeedback()
          }}
        >
          🔬 Еркін зерттеу
        </button>

        <button
          className={mode === 'mission' ? 'active' : ''}
          onClick={() => {
            setMode('mission')
            clearFeedback()
          }}
        >
          🎯 Зерттеу миссиялары
        </button>

      </div>

      {mode === 'mission' && (
        <section className="nt-panel nt-mission">

          <div className="nt-mission-buttons">

            {missions.map((item, index) => (
              <button
                key={index}
                title={item.title}
                className={[
                  current === index ? 'active' : '',
                  completed.includes(index)
                    ? 'completed'
                    : '',
                ].join(' ')}
                onClick={() => selectMission(index)}
              >
                {completed.includes(index)
                  ? '✓'
                  : index + 1}
              </button>
            ))}

          </div>

          <div className="nt-mission-title">
            МИССИЯ {current + 1}/10 · 30 XP
          </div>

          <h2>{mission.title}</h2>
          <p>{mission.task}</p>

          <button
            className="nt-secondary"
            onClick={() => setShowHint(!showHint)}
          >
            💡 {showHint
              ? 'Көмекті жасыру'
              : 'Көмек алу'}
          </button>

          {showHint && (
            <div className="nt-hint">
              {mission.hint}
            </div>
          )}

        </section>
      )}

      <div className="nt-workspace">

        <section className="nt-panel nt-simulation">

          <div className="nt-section-top">
            <h2>🔬 Виртуалды зертхана</h2>
            <span>
              {running ? '● ҚОЗҒАЛЫСТА' : '● ДАЙЫН'}
            </span>
          </div>

          <div className="nt-scene">

            <svg
              viewBox="0 0 760 340"
              className="nt-scene-svg"
            >

              <defs>

                <pattern
                  id="nt-grid"
                  width="30"
                  height="30"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M30 0H0V30"
                    fill="none"
                    stroke="#1e293b"
                    strokeWidth="1"
                  />
                </pattern>

                <marker
                  id="nt-green"
                  markerWidth="7"
                  markerHeight="7"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0 0L6 3L0 6Z" fill="#4ade80" />
                </marker>

                <marker
                  id="nt-red"
                  markerWidth="7"
                  markerHeight="7"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0 0L6 3L0 6Z" fill="#f87171" />
                </marker>

                <marker
                  id="nt-blue"
                  markerWidth="7"
                  markerHeight="7"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0 0L6 3L0 6Z" fill="#60a5fa" />
                </marker>

                <marker
                  id="nt-purple"
                  markerWidth="7"
                  markerHeight="7"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0 0L6 3L0 6Z" fill="#c084fc" />
                </marker>

                <linearGradient id="nt-block">
                  <stop offset="0%" stopColor="#92400e" />
                  <stop offset="100%" stopColor="#d97706" />
                </linearGradient>

              </defs>

              <rect
                width="760"
                height="340"
                fill="#050a13"
              />

              <rect
                width="760"
                height="340"
                fill="url(#nt-grid)"
              />

              <text
                x="20"
                y="28"
                fill="#64748b"
                fontSize="13"
              >
                MECHANICS SIMULATION
              </text>

              <rect
                x="20"
                y="240"
                width="720"
                height="15"
                rx="4"
                fill="#475569"
              />

              {Array.from({ length: 36 }, (_, i) => (
                <line
                  key={i}
                  x1={30 + i * 20}
                  y1="255"
                  x2={20 + i * 20}
                  y2="270"
                  stroke="#475569"
                  strokeWidth="2"
                />
              ))}

              <g transform={`translate(${blockX},0)`}>

                <rect
                  x="-50"
                  y="155"
                  width="100"
                  height="85"
                  rx="10"
                  fill="url(#nt-block)"
                  stroke="#fbbf24"
                  strokeWidth="2"
                />

                <text
                  x="0"
                  y="192"
                  fill="white"
                  textAnchor="middle"
                  fontSize="23"
                  fontWeight="bold"
                >
                  {mass} кг
                </text>

                <text
                  x="0"
                  y="215"
                  fill="#fde68a"
                  textAnchor="middle"
                  fontSize="12"
                >
                  ДЕНЕ
                </text>

                {force > 0 && (
                  <>
                    <line
                      x1="50"
                      y1="185"
                      x2={50 + Math.min(110, force * 1.1)}
                      y2="185"
                      stroke="#4ade80"
                      strokeWidth="4"
                      markerEnd="url(#nt-green)"
                    />

                    <text
                      x="65"
                      y="170"
                      fill="#4ade80"
                      fontSize="14"
                    >
                      F = {force} Н
                    </text>
                  </>
                )}

                {friction > 0 && (
                  <>
                    <line
                      x1="-50"
                      y1="220"
                      x2={-50 - Math.min(70, friction * 0.8)}
                      y2="220"
                      stroke="#f87171"
                      strokeWidth="4"
                      markerEnd="url(#nt-red)"
                    />

                    <text
                      x="-55"
                      y="207"
                      textAnchor="end"
                      fill="#f87171"
                      fontSize="13"
                    >
                      {friction.toFixed(1)} Н
                    </text>
                  </>
                )}

                <line
                  x1="0"
                  y1="155"
                  x2="0"
                  y2="75"
                  stroke="#60a5fa"
                  strokeWidth="3"
                  markerEnd="url(#nt-blue)"
                />

                <text
                  x="12"
                  y="90"
                  fill="#60a5fa"
                  fontSize="13"
                >
                  N = {normal.toFixed(1)} Н
                </text>

                <line
                  x1="0"
                  y1="240"
                  x2="0"
                  y2="305"
                  stroke="#c084fc"
                  strokeWidth="3"
                  markerEnd="url(#nt-purple)"
                />

                <text
                  x="12"
                  y="302"
                  fill="#c084fc"
                  fontSize="13"
                >
                  mg = {gravity.toFixed(1)} Н
                </text>

              </g>

              <text
                x="20"
                y="320"
                fill="#94a3b8"
                fontSize="14"
              >
                t = {time.toFixed(2)} с
              </text>

            </svg>

          </div>

          <div className="nt-legend">
            <span className="green">● Тарту күші</span>
            <span className="red">● Үйкеліс күші</span>
            <span className="blue">● Тірек реакциясы</span>
            <span className="purple">● Ауырлық күші</span>
          </div>

          <div className="nt-simulation-buttons">

            <button
              className="nt-primary"
              onClick={() => {
                if (time >= 5) setTime(0)
                setRunning(true)
              }}
              disabled={running}
            >
              ▶ {time > 0 && time < 5
                ? 'Жалғастыру'
                : 'Тәжірибені бастау'}
            </button>

            <button
              className="nt-secondary"
              onClick={() => setRunning(false)}
              disabled={!running}
            >
              ⏸ Кідірту
            </button>

            <button
              className="nt-secondary"
              onClick={resetSimulation}
            >
              ↻ Қайта бастау
            </button>

          </div>

          <div className="nt-time-track">
            <div style={{ width: `${time / 5 * 100}%` }} />
          </div>

          <div className="nt-time-label">
            <span>0 с</span>
            <strong>{time.toFixed(2)} с</strong>
            <span>5 с</span>
          </div>

          <div className="nt-state">
            {netForce === 0
              ? '⚖️ Күштер теңгерілген. Дене тыныштықта.'
              : '🚀 Қорытқы күш нөлден үлкен. Дене үдеумен қозғалады.'}
          </div>

        </section>

        <section className="nt-panel nt-controls">

          <h2>🎛️ Басқару панелі</h2>

          <div className="nt-control">

            <div className="nt-control-label">
              <span>Дененің массасы</span>
              <strong>{mass} кг</strong>
            </div>

            <input
              type="range"
              min="1"
              max="20"
              step="1"
              value={mass}
              onChange={e => changeMass(Number(e.target.value))}
            />

            <div className="nt-range-label">
              <span>1 кг</span>
              <span>20 кг</span>
            </div>

          </div>

          <div className="nt-control">

            <div className="nt-control-label">
              <span>Тарту күші</span>
              <strong className="green">{force} Н</strong>
            </div>

            <input
              type="range"
              min="0"
              max="100"
              step="1"
              value={force}
              onChange={e => changeForce(Number(e.target.value))}
            />

            <div className="nt-range-label">
              <span>0 Н</span>
              <span>100 Н</span>
            </div>

          </div>

          <div className="nt-control">

            <div className="nt-control-label">
              <span>Үйкеліс коэффициенті</span>
              <strong className="red">{mu.toFixed(2)}</strong>
            </div>

            <input
              type="range"
              min="0"
              max="0.8"
              step="0.05"
              value={mu}
              onChange={e => changeMu(Number(e.target.value))}
            />

            <div className="nt-range-label">
              <span>0</span>
              <span>0.8</span>
            </div>

          </div>

          <h3>Бет түрлері</h3>

          <div className="nt-surfaces">

            {[
              { name: 'Үйкеліссіз', icon: '✨', value: 0 },
              { name: 'Мұз', icon: '🧊', value: 0.05 },
              { name: 'Ағаш', icon: '🪵', value: 0.3 },
              { name: 'Кедір-бұдыр', icon: '🪨', value: 0.6 },
            ].map(surface => (
              <button
                key={surface.name}
                className={mu === surface.value ? 'active' : ''}
                onClick={() => changeMu(surface.value)}
              >
                <span>{surface.icon}</span>
                {surface.name}
                <small>μ = {surface.value}</small>
              </button>
            ))}

          </div>

          <button
            className="nt-secondary nt-full"
            onClick={resetAll}
          >
            ↻ Бастапқы параметрлер
          </button>

        </section>

      </div>

      <section className="nt-panel nt-results">

        <h2>📊 Нақты уақыттағы есептеулер</h2>

        <div className="nt-data-grid">

          {[
            {
              name: 'Үйкеліс күші',
              symbol: 'Fүйк',
              value: friction,
              unit: 'Н',
              color: 'red',
            },
            {
              name: 'Қорытқы күш',
              symbol: 'ΣF',
              value: netForce,
              unit: 'Н',
              color: 'green',
            },
            {
              name: 'Үдеу',
              symbol: 'a',
              value: acceleration,
              unit: 'м/с²',
              color: 'gold',
            },
            {
              name: 'Жылдамдық',
              symbol: 'v',
              value: velocity,
              unit: 'м/с',
              color: 'blue',
            },
            {
              name: 'Жүрілген жол',
              symbol: 's',
              value: distance,
              unit: 'м',
              color: 'purple',
            },
            {
              name: 'Тірек реакциясы',
              symbol: 'N',
              value: normal,
              unit: 'Н',
              color: 'blue',
            },
          ].map(item => (
            <div className="nt-data" key={item.name}>
              <span>{item.name}</span>
              <small>{item.symbol}</small>
              <strong className={item.color}>
                {item.value.toFixed(2)}
              </strong>
              <span>{item.unit}</span>
            </div>
          ))}

        </div>

        <div className="nt-calculation">

          <h3>🧮 Есептеу формулалары</h3>

          <div className="nt-calculation-grid">

            <div>
              <span>Үйкелістің шекті күші</span>
              <strong>Fmax = μmg</strong>
              <p>
                {mu.toFixed(2)} × {mass} × 9.81 =
                {' '}{maxFriction.toFixed(2)} Н
              </p>
            </div>

            <div>
              <span>Қорытқы күш</span>
              <strong>ΣF = F − Fүйк</strong>
              <p>
                {force} − {friction.toFixed(2)} =
                {' '}{netForce.toFixed(2)} Н
              </p>
            </div>

            <div>
              <span>Ньютонның екінші заңы</span>
              <strong>a = ΣF / m</strong>
              <p>
                {netForce.toFixed(2)} / {mass} =
                {' '}{acceleration.toFixed(2)} м/с²
              </p>
            </div>

            <div>
              <span>Жылдамдық</span>
              <strong>v = at</strong>
              <p>
                {acceleration.toFixed(2)} × {time.toFixed(2)} =
                {' '}{velocity.toFixed(2)} м/с
              </p>
            </div>

            <div>
              <span>Жүрілген жол</span>
              <strong>s = at² / 2</strong>
              <p>{distance.toFixed(2)} м</p>
            </div>

            <div>
              <span>Ауырлық күші</span>
              <strong>Fg = mg</strong>
              <p>
                {mass} × 9.81 =
                {' '}{gravity.toFixed(2)} Н
              </p>
            </div>

          </div>

        </div>

      </section>

      <section className="nt-panel nt-graph">

        <h2>📈 Жылдамдық – уақыт графигі</h2>

        <p>
          Қорытқы күш тұрақты болғанда жылдамдық
          уақытқа сызықты тәуелді болады.
        </p>

        <svg viewBox="0 0 600 265">

          <rect
            width="600"
            height="265"
            rx="12"
            fill="#050a13"
          />

          {Array.from({ length: 6 }, (_, i) => (
            <g key={i}>
              <line
                x1={55 + i * 100}
                y1="30"
                x2={55 + i * 100}
                y2="210"
                stroke="#263449"
                strokeDasharray="5 5"
              />
              <text
                x={55 + i * 100}
                y="232"
                fill="#94a3b8"
                textAnchor="middle"
                fontSize="12"
              >
                {i}
              </text>
            </g>
          ))}

          {Array.from({ length: 5 }, (_, i) => (
            <g key={i}>
              <line
                x1="55"
                y1={210 - i * 45}
                x2="555"
                y2={210 - i * 45}
                stroke="#263449"
                strokeDasharray="5 5"
              />
              <text
                x="45"
                y={214 - i * 45}
                textAnchor="end"
                fill="#94a3b8"
                fontSize="11"
              >
                {(graphMax * i / 4).toFixed(1)}
              </text>
            </g>
          ))}

          <path
            d="M55 20V210H570"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="2"
          />

          <path
            d={`M55 210L${graphX} ${graphY}`}
            fill="none"
            stroke="#60a5fa"
            strokeWidth="4"
            strokeLinecap="round"
          />

          <circle
            cx={graphX}
            cy={graphY}
            r="5"
            fill="#60a5fa"
            stroke="white"
            strokeWidth="2"
          />

          <text x="12" y="17" fill="#94a3b8" fontSize="12">
            v, м/с
          </text>

          <text x="550" y="252" fill="#94a3b8" fontSize="12">
            t, с
          </text>

        </svg>

      </section>

      <section className="nt-panel nt-third-law">

        <h2>⚡ Ньютонның үшінші заңы</h2>

        <p>
          Екі дененің өзара әрекеттесу күштерін зертте.
          Бұл күштер әртүрлі денелерге әсер етеді.
        </p>

        <div className="nt-third-scene">

          <svg viewBox="0 0 600 220">

            <defs>
              <marker
                id="nt-third-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path
                  d="M0 0L7 4L0 8Z"
                  fill="#fbbf24"
                />
              </marker>
            </defs>

            <rect
              width="600"
              height="220"
              rx="12"
              fill="#050a13"
            />

            <rect
              x="170"
              y="65"
              width="130"
              height="90"
              rx="12"
              fill="#1d4ed8"
              stroke="#60a5fa"
              strokeWidth="2"
            />

            <rect
              x="300"
              y="65"
              width="130"
              height="90"
              rx="12"
              fill="#7e22ce"
              stroke="#c084fc"
              strokeWidth="2"
            />

            <text
              x="235"
              y="103"
              textAnchor="middle"
              fill="white"
              fontSize="18"
            >
              A денесі
            </text>

            <text
              x="365"
              y="103"
              textAnchor="middle"
              fill="white"
              fontSize="18"
            >
              B денесі
            </text>

            {thirdForce > 0 && (
              <>
                <line
                  x1="235"
                  y1="130"
                  x2={235 - thirdForce * 1.5}
                  y2="130"
                  stroke="#fbbf24"
                  strokeWidth="4"
                  markerEnd="url(#nt-third-arrow)"
                />

                <line
                  x1="365"
                  y1="130"
                  x2={365 + thirdForce * 1.5}
                  y2="130"
                  stroke="#fbbf24"
                  strokeWidth="4"
                  markerEnd="url(#nt-third-arrow)"
                />
              </>
            )}

            <text
              x="150"
              y="185"
              fill="#60a5fa"
              textAnchor="middle"
              fontSize="16"
            >
              FBA = −{thirdForce} Н
            </text>

            <text
              x="450"
              y="185"
              fill="#c084fc"
              textAnchor="middle"
              fontSize="16"
            >
              FAB = +{thirdForce} Н
            </text>

          </svg>

        </div>

        <div className="nt-control">

          <div className="nt-control-label">
            <span>Өзара әрекеттесу күшінің модулі</span>
            <strong>{thirdForce} Н</strong>
          </div>

          <input
            type="range"
            min="0"
            max="100"
            value={thirdForce}
            onChange={e => setThirdForce(Number(e.target.value))}
          />

        </div>

        <div className="nt-third-formula">
          F₁₂ = −F₂₁
        </div>

        <p>
          Күштердің модульдері бірдей, бағыттары
          қарама-қарсы. Олар әртүрлі денелерге
          әсер ететіндіктен, бірін-бірі жоймайды.
        </p>

      </section>

      {mode === 'mission' && (
        <section className="nt-panel nt-check">

          <h2>🎯 Миссияны аяқтау</h2>
          <h3>{mission.title}</h3>
          <p>{mission.task}</p>

          <button
            className="nt-primary nt-full"
            onClick={checkMission}
          >
            ✓ Тәжірибе нәтижесін тексеру
          </button>

          {feedback && (
            <div
              role="status"
              className={`nt-feedback ${
                success ? 'success' : 'error'
              }`}
            >
              {feedback}
            </div>
          )}

          {success && current < missions.length - 1 && (
            <button
              className="nt-secondary nt-full"
              onClick={() => selectMission(current + 1)}
            >
              Келесі миссия →
            </button>
          )}

        </section>
      )}

      <section className="nt-panel nt-progress-panel">

        <h2>🏆 Зерттеушінің жетістіктері</h2>

        <div className="nt-achievements">

          <div>
            <span>Миссиялар</span>
            <strong>{completed.length}/10</strong>
          </div>

          <div>
            <span>Жиналған XP</span>
            <strong>{completed.length * 30}</strong>
          </div>

          <div>
            <span>Жалпы прогресс</span>
            <strong>{progress}%</strong>
          </div>

        </div>

        <div className="nt-progress">
          <div style={{ width: `${progress}%` }} />
        </div>

        {completed.length === missions.length && (
          <div className="nt-victory">
            <div>🏅</div>
            <h2>Механика шебері!</h2>
            <p>
              Сен Ньютон заңдары бойынша барлық
              зерттеу миссияларын орындадың!
            </p>
            <strong>300 XP</strong>
          </div>
        )}

      </section>

      <div className="nt-note">
        ℹ️ Зертхана көлденең беттегі, бастапқы
        жылдамдығы нөлге тең денені модельдейді.
        Тыныштық және сырғанау үйкелісінің
        коэффициенттері бірдей деп алынады.
        Ауа кедергісі ескерілмейді.
        Қозғалыс көрінісі экран өлшеміне бейімделген.
      </div>

    </div>
  )
}
