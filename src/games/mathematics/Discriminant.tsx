
import { useState } from 'react'
import './Discriminant.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const missions = [
  {
    title: 'Екі түбір',
    description: 'Екі нақты түбірі бар теңдеу құрастыр.',
    hint: 'Дискриминант нөлден үлкен болуы керек.',
  },
  {
    title: 'Бір түбір',
    description: 'Бір нақты түбірі бар теңдеу құрастыр.',
    hint: 'Дискриминант нөлге тең болуы керек.',
  },
  {
    title: 'Түбірі жоқ',
    description: 'Нақты түбірлері жоқ теңдеу құрастыр.',
    hint: 'Дискриминант нөлден кіші болуы керек.',
  },
]

export default function Discriminant({
  onBack,
  onEarnXP,
}: Props) {
  const [a, setA] = useState(1)
  const [b, setB] = useState(2)
  const [c, setC] = useState(-3)
  const [level, setLevel] = useState(0)

  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('discriminant-missions') || '[]'
      )
      return Array.isArray(saved)
        ? saved.filter((n: number) => [0, 1, 2].includes(n))
        : []
    } catch {
      return []
    }
  })

  const [message, setMessage] = useState('')

  const D = b * b - 4 * a * c

  const roots =
    D > 0
      ? [
          (-b - Math.sqrt(D)) / (2 * a),
          (-b + Math.sqrt(D)) / (2 * a),
        ]
      : D === 0
        ? [-b / (2 * a)]
        : []

  const correct =
    level === 0
      ? D > 0
      : level === 1
        ? D === 0
        : D < 0

  const width = 600
  const height = 360
  const scale = 25

  const toX = (x: number) => width / 2 + x * scale
  const toY = (y: number) => height / 2 - y * scale

  const points = Array.from({ length: 481 }, (_, i) => {
    const x = -12 + i * 0.05
    const y = a * x * x + b * x + c

    return `${toX(x)},${toY(y)}`
  }).join(' ')

  function checkMission() {
    if (completed.includes(level)) return

    if (!correct) {
      setMessage('💡 ' + missions[level].hint)
      return
    }

    const updated = [...completed, level]

    setCompleted(updated)

    localStorage.setItem(
      'discriminant-missions',
      JSON.stringify(updated)
    )

    onEarnXP(50)
    setMessage('🎉 Жарайсың! Миссия орындалды. +50 XP')
  }

  function reset() {
    setA(1)
    setB(2)
    setC(-3)
    setMessage('')
  }

  return (
    <div className="disc-page">
      <button className="disc-back" onClick={onBack}>
        ← Пәндерге оралу
      </button>

      <div className="disc-heading">
        <span className="disc-label">МАТЕМАТИКА · 8-СЫНЫП</span>
        <h1>📐 Дискриминант зертханасы</h1>
        <p>
          Коэффициенттерді өзгертіп, квадрат теңдеудің
          түбірлері мен параболаны зертте.
        </p>
      </div>

      <div className="disc-theory">
        <h2>📚 Теориялық түсінік</h2>
        <div className="disc-equation">
          ax² + bx + c = 0
        </div>
        <div className="disc-equation">
          D = b² − 4ac
        </div>

        <div className="disc-rules">
          <span>D &gt; 0 — екі нақты түбір</span>
          <span>D = 0 — бір нақты түбір</span>
          <span>D &lt; 0 — нақты түбір жоқ</span>
        </div>

        <p>a ≠ 0 болуы міндетті.</p>
      </div>

      <div className="disc-levels">
        {missions.map((mission, index) => (
          <button
            key={mission.title}
            className={level === index ? 'selected' : ''}
            onClick={() => {
              setLevel(index)
              setMessage('')
            }}
          >
            {completed.includes(index) ? '✓' : index + 1}.
            {' '}{mission.title}
          </button>
        ))}
      </div>

      <div className="disc-mission">
        <span>🎯 МИССИЯ №{level + 1} · 50 XP</span>
        <h3>{missions[level].description}</h3>
        <p>Көмек: {missions[level].hint}</p>
      </div>

      <div className="disc-layout">
        <div className="disc-panel">
          <h2>Параболаның графигі</h2>

          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="disc-graph"
            role="img"
            aria-label="Квадрат функцияның графигі"
          >
            <defs>
              <clipPath id="disc-clip">
                <rect width={width} height={height} />
              </clipPath>
            </defs>

            {Array.from({ length: 25 }, (_, i) => i - 12)
              .map(x => (
                <line
                  key={`x-${x}`}
                  x1={toX(x)}
                  y1={0}
                  x2={toX(x)}
                  y2={height}
                  stroke="#26334b"
                />
              ))}

            {Array.from({ length: 15 }, (_, i) => i - 7)
              .map(y => (
                <line
                  key={`y-${y}`}
                  x1={0}
                  y1={toY(y)}
                  x2={width}
                  y2={toY(y)}
                  stroke="#26334b"
                />
              ))}

            <line
              x1={0}
              y1={height / 2}
              x2={width}
              y2={height / 2}
              stroke="#94a3b8"
              strokeWidth={2}
            />

            <line
              x1={width / 2}
              y1={0}
              x2={width / 2}
              y2={height}
              stroke="#94a3b8"
              strokeWidth={2}
            />

            {[-10, -8, -6, -4, -2, 2, 4, 6, 8, 10]
              .map(x => (
                <text
                  key={x}
                  x={toX(x)}
                  y={height / 2 + 16}
                  fill="#94a3b8"
                  fontSize={12}
                  textAnchor="middle"
                >
                  {x}
                </text>
              ))}

            <text x={580} y={165} fill="#94a3b8">x</text>
            <text x={310} y={18} fill="#94a3b8">y</text>

            <g clipPath="url(#disc-clip)">
              <polyline
                points={points}
                fill="none"
                stroke="#818cf8"
                strokeWidth={3}
              />

              {roots.map((root, i) => (
                <circle
                  key={i}
                  cx={toX(root)}
                  cy={toY(0)}
                  r={6}
                  fill="#34d399"
                />
              ))}
            </g>
          </svg>

          <div className="disc-equation">
            {a}x² {b < 0 ? '−' : '+'} {Math.abs(b)}x
            {' '}{c < 0 ? '−' : '+'} {Math.abs(c)} = 0
          </div>
        </div>

        <div className="disc-panel">
          <h2>⚙️ Басқару панелі</h2>

          <label>
            a коэффициенті <strong>{a}</strong>
            <select
              value={a}
              onChange={e => {
                setA(Number(e.target.value))
                setMessage('')
              }}
            >
              {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]
                .map(n => (
                  <option key={n} value={n}>{n}</option>
                ))}
            </select>
          </label>

          <label>
            b коэффициенті <strong>{b}</strong>
            <input
              type="range"
              min="-10"
              max="10"
              value={b}
              onChange={e => {
                setB(Number(e.target.value))
                setMessage('')
              }}
            />
          </label>

          <label>
            c коэффициенті <strong>{c}</strong>
            <input
              type="range"
              min="-10"
              max="10"
              value={c}
              onChange={e => {
                setC(Number(e.target.value))
                setMessage('')
              }}
            />
          </label>

          <div className="disc-result">
            <span>Дискриминант</span>
            <h2>D = {D}</h2>
            <p>
              {b}² − 4 × ({a}) × ({c}) = {D}
            </p>
          </div>

          <div className="disc-result">
            <span>Нақты түбірлер саны: {roots.length}</span>

            {roots.map((root, i) => (
              <h3 key={i}>
                x{i + 1} = {Number(root.toFixed(3))}
              </h3>
            ))}

            {D < 0 && <p>Нақты түбірлері жоқ</p>}
          </div>

          <button
            className="disc-check"
            onClick={checkMission}
            disabled={completed.includes(level)}
          >
            {completed.includes(level)
              ? '✓ Миссия орындалды'
              : 'Миссияны тексеру'}
          </button>

          <button className="disc-reset" onClick={reset}>
            ↻ Қайта бастау
          </button>

          {message && (
            <div className="disc-message" role="status">
              {message}
            </div>
          )}
        </div>
      </div>

      <div className="disc-progress">
        <h3>🏆 Зертхананың нәтижесі</h3>
        <p>Орындалған миссиялар: {completed.length} / 3</p>

        <div className="disc-progress-track">
          <div
            style={{ width: `${completed.length / 3 * 100}%` }}
          />
        </div>

        {completed.length === 3 && (
          <h3>🎖️ Квадрат теңдеулер шебері!</h3>
        )}
      </div>
    </div>
  )
}
