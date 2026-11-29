
import { useState } from 'react'
import './Integers.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const missions = [
  { start: 0, change: 3 },
  { start: 3, change: -5 },
  { start: -2, change: 6 },
  { start: 4, change: -8 },
  { start: -4, change: 4 },
]

const floors = Array.from(
  { length: 11 },
  (_, i) => 5 - i
)

export default function Integers({
  onBack,
  onEarnXP,
}: Props) {

  const [mission, setMission] = useState(0)
  const [floor, setFloor] = useState(0)
  const [steps, setSteps] = useState(0)
  const [success, setSuccess] = useState(false)
  const [feedback, setFeedback] = useState('')

  const [completed, setCompleted] = useState<number[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('integers-completed') || '[]'
      )
    } catch {
      return []
    }
  })

  const task = missions[mission]
  const target = task.start + task.change

  function move(direction: number) {
    if (success) return

    const next = floor + direction

    if (next < -5 || next > 5) return

    setFloor(next)
    setSteps(s => s + 1)
    setFeedback('')
  }

  function checkAnswer() {
    if (success) return

    if (floor !== target) {
      setFeedback(
        'Қате! Сан түзуін бақылап, қайта есептеп көр.'
      )
      return
    }

    setSuccess(true)

    if (!completed.includes(mission)) {
      const updated = [...completed, mission]

      setCompleted(updated)

      localStorage.setItem(
        'integers-completed',
        JSON.stringify(updated)
      )

      onEarnXP(30)
      setFeedback('🎉 Дұрыс жауап! +30 XP')
    } else {
      setFeedback('🎉 Дұрыс! Бұл миссия бұрын орындалған.')
    }
  }

  function selectMission(index: number) {
    setMission(index)
    setFloor(missions[index].start)
    setSteps(0)
    setSuccess(false)
    setFeedback('')
  }

  function format(n: number) {
    return n > 0 ? `+${n}` : String(n)
  }

  return (
    <div className="int-page">

      <div className="int-topbar">

        <button
          className="int-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="int-xp">
          🏆 {completed.length * 30} XP
        </div>

      </div>

      <div className="int-heading">

        <span>
          МАТЕМАТИКА · ИНТЕРАКТИВТІ СИМУЛЯТОР
        </span>

        <h1>🏙️ Сандар мұнарасы</h1>

        <p>
          Лифтті басқару арқылы оң және теріс
          сандардың заңдылықтарын зертте!
        </p>

      </div>

      <section className="int-panel">

        <h2>📚 Теориялық анықтама</h2>

        <div className="int-theory">

          <div className="int-positive">
            <strong>+5</strong>
            <h3>Оң сандар</h3>
            <p>Нөлден үлкен. Жерүсті қабаттары.</p>
          </div>

          <div className="int-zero">
            <strong>0</strong>
            <h3>Нөл</h3>
            <p>Оң да, теріс те емес. Кіреберіс.</p>
          </div>

          <div className="int-negative">
            <strong>−5</strong>
            <h3>Теріс сандар</h3>
            <p>Нөлден кіші. Жерасты қабаттары.</p>
          </div>

        </div>

      </section>

      <div className="int-mission-tabs">

        {missions.map((_, index) => (
          <button
            key={index}
            className={
              mission === index ? 'active' : ''
            }
            onClick={() => selectMission(index)}
          >
            {completed.includes(index) ? '✓ ' : ''}
            {index + 1}-миссия
          </button>
        ))}

      </div>

      <section className="int-mission">

        <span>🎯 МИССИЯ №{mission + 1} · 30 XP</span>

        <h2>
          {format(task.start)} қабаттан
          {' '}{Math.abs(task.change)} қабат
          {' '}{task.change > 0 ? 'жоғары көтеріл' : 'төмен түс'}.
        </h2>

        <div className="int-equation">
          {task.start}
          {task.change >= 0 ? ' + ' : ' − '}
          {Math.abs(task.change)}
          {' = '}
          {success ? target : '?'}
        </div>

      </section>

      <div className="int-layout">

        <section className="int-panel">

          <h2>🏢 Виртуалды ғимарат</h2>

          <div className="int-building">

            <div className="int-sky" />
            <div className="int-ground" />

            <div className="int-tower">

              {floors.map(n => (

                <div
                  key={n}
                  className={`int-floor ${
                    n === 0
                      ? 'zero'
                      : n > 0
                        ? 'positive'
                        : 'negative'
                  }`}
                >

                  <span className="int-floor-label">
                    {format(n)}
                  </span>

                  <div className="int-window" />

                  <div className="int-shaft" />

                  <div className="int-window" />

                </div>

              ))}

              <div
                className="int-elevator"
                style={{
                  top: `${(5 - floor) * 48 + 4}px`,
                }}
              >
                <div className="int-door" />
                <div className="int-door" />
              </div>

            </div>

            <div className="int-ground-line">
              Жер деңгейі
            </div>

          </div>

        </section>

        <section className="int-panel">

          <h2>⚙️ Басқару панелі</h2>

          <div className="int-display">

            <span>Қазіргі қабат</span>

            <strong
              style={{
                color:
                  floor > 0
                    ? '#818cf8'
                    : floor < 0
                      ? '#fbbf24'
                      : '#34d399',
              }}
            >
              {format(floor)}
            </strong>

            <p>
              {floor > 0
                ? 'Жерүсті қабаты'
                : floor < 0
                  ? 'Жерасты қабаты'
                  : 'Кіреберіс'}
            </p>

          </div>

          <div className="int-controls">

            <button
              className="int-up"
              disabled={floor === 5 || success}
              onClick={() => move(1)}
            >
              ↑ Жоғары (+1)
            </button>

            <button
              className="int-down"
              disabled={floor === -5 || success}
              onClick={() => move(-1)}
            >
              ↓ Төмен (−1)
            </button>

          </div>

          <div className="int-stat">

            <div>
              <span>Бастапқы қабат</span>
              <strong>{format(task.start)}</strong>
            </div>

            <div>
              <span>Қадам саны</span>
              <strong>{steps}</strong>
            </div>

          </div>

          <div className="int-live">

            <span>Нақты орын ауыстыру</span>

            <strong>
              {task.start} + ({floor - task.start}) = {floor}
            </strong>

          </div>

          <button
            className="int-primary"
            disabled={success}
            onClick={checkAnswer}
          >
            ✓ Жауапты тексеру
          </button>

          {feedback && (
            <div
              role="status"
              className={`int-feedback ${
                success ? 'correct' : 'wrong'
              }`}
            >
              {feedback}
            </div>
          )}

          {success && mission < missions.length - 1 && (
            <button
              className="int-primary"
              onClick={() => selectMission(mission + 1)}
            >
              Келесі миссия →
            </button>
          )}

          <button
            className="int-secondary int-reset"
            onClick={() => selectMission(mission)}
          >
            ↻ Қайта бастау
          </button>

        </section>

      </div>

      <section className="int-panel int-number-panel">

        <h2>📏 Интерактивті сан түзуі</h2>

        <div className="int-number-svg">

          <svg viewBox="0 0 660 150">

            <defs>
              <marker
                id="int-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="6"
                refY="3"
                orient="auto"
              >
                <path
                  d="M0,0 L6,3 L0,6"
                  fill="#818cf8"
                />
              </marker>
            </defs>

            <rect
              x="30"
              y="65"
              width="300"
              height="30"
              fill="#fbbf2410"
            />

            <rect
              x="330"
              y="65"
              width="300"
              height="30"
              fill="#818cf810"
            />

            <line
              x1="15"
              y1="80"
              x2="645"
              y2="80"
              stroke="#94a3b8"
              strokeWidth="2"
            />

            {Array.from(
              { length: 11 },
              (_, i) => i - 5
            ).map(n => (

              <g key={n}>

                <line
                  x1={330 + n * 60}
                  x2={330 + n * 60}
                  y1="70"
                  y2="90"
                  stroke="#94a3b8"
                />

                <text
                  x={330 + n * 60}
                  y="115"
                  textAnchor="middle"
                  fill={
                    n < 0
                      ? '#fbbf24'
                      : n > 0
                        ? '#a5b4fc'
                        : '#34d399'
                  }
                  fontSize="17"
                >
                  {n}
                </text>

              </g>

            ))}

            {floor !== task.start && (
              <path
                d={`M ${330 + task.start * 60} 60
                    Q ${(330 + task.start * 60 +
                         330 + floor * 60) / 2} 0
                    ${330 + floor * 60} 60`}
                fill="none"
                stroke="#818cf8"
                strokeWidth="3"
                markerEnd="url(#int-arrow)"
              />
            )}

            <circle
              cx={330 + task.start * 60}
              cy="80"
              r="7"
              fill="#34d399"
            />

            <circle
              cx={330 + floor * 60}
              cy="80"
              r="11"
              fill="#818cf8"
              stroke="#e0e7ff"
              strokeWidth="2"
              className="int-number-point"
            />

          </svg>

        </div>

        <div className="int-legend">
          <span>🟡 Теріс сандар</span>
          <span>🟢 Бастапқы нүкте</span>
          <span>🟣 Қазіргі орын</span>
        </div>

        <p className="int-explanation">
          Оң санды қосқанда сан түзуімен оңға,
          теріс санды қосқанда солға жылжимыз.
        </p>

      </section>

      <section className="int-panel int-progress-panel">

        <h2>🏆 Жетістіктер</h2>

        <div className="int-progress">

          <div
            style={{
              width: `${completed.length / 5 * 100}%`,
            }}
          />

        </div>

        <p>{completed.length}/5 миссия орындалды</p>

        {completed.length === 5 && (

          <div className="int-victory">

            <div>🏅</div>

            <h2>Сандар мұнарасының шебері!</h2>

            <p>
              Оң және теріс сандар бойынша
              барлық миссияны орындадың!
            </p>

            <strong>150 XP</strong>

          </div>

        )}

      </section>

    </div>
  )
}
