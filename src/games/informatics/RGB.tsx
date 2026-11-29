
import { useState } from 'react'
import './RGB.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

type Color = [number, number, number]

const palette: { name: string; color: Color }[] = [
  { name: 'Қызыл', color: [255, 0, 0] },
  { name: 'Жасыл', color: [0, 255, 0] },
  { name: 'Көк', color: [0, 0, 255] },
  { name: 'Сары', color: [255, 255, 0] },
  { name: 'Көгілдір', color: [0, 255, 255] },
  { name: 'Маджента', color: [255, 0, 255] },
  { name: 'Ақ', color: [255, 255, 255] },
  { name: 'Қара', color: [0, 0, 0] },
]

const missions: {
  name: string
  target: Color
  hint: string
  type: 'rgb' | 'hex'
}[] = [
  {
    name: 'Күн сәулесі',
    target: [255, 255, 0],
    hint: 'Қызыл және жасыл түстерді толық қос.',
    type: 'rgb',
  },
  {
    name: 'Мұхит түсі',
    target: [0, 255, 255],
    hint: 'Жасыл және көк түстерді араластыр.',
    type: 'rgb',
  },
  {
    name: 'Неон әлемі',
    target: [255, 0, 255],
    hint: 'Қызыл және көк түстерді толық қос.',
    type: 'rgb',
  },
  {
    name: 'Ақ жарық',
    target: [255, 255, 255],
    hint: 'Үш арнаның мәні де максималды.',
    type: 'rgb',
  },
  {
    name: 'Қараңғы ғарыш',
    target: [0, 0, 0],
    hint: 'Барлық жарық көзін өшір.',
    type: 'rgb',
  },
  {
    name: 'Сұр түс',
    target: [128, 128, 128],
    hint: 'Үш арнаның мәнін 128-ге теңестір.',
    type: 'rgb',
  },
  {
    name: 'Қызғылт сары',
    target: [255, 165, 0],
    hint: 'R = 255, G = 165, B = 0.',
    type: 'rgb',
  },
  {
    name: 'HEX: Қызыл',
    target: [255, 0, 0],
    hint: '255 саны оналтылық жүйеде FF болады.',
    type: 'hex',
  },
  {
    name: 'HEX: Көк',
    target: [0, 0, 255],
    hint: 'HEX форматында арналар RRGGBB ретімен жазылады.',
    type: 'hex',
  },
  {
    name: 'Дизайнердің соңғы сынағы',
    target: [128, 64, 255],
    hint: '128 = 80, 64 = 40, 255 = FF.',
    type: 'hex',
  },
]

function toHex(color: Color) {
  return '#' + color
    .map(value =>
      value.toString(16).padStart(2, '0')
    )
    .join('')
    .toUpperCase()
}

function toRGB(color: Color) {
  return `rgb(${color.join(', ')})`
}

function textColor(color: Color) {
  const brightness =
    color[0] * 0.299 +
    color[1] * 0.587 +
    color[2] * 0.114

  return brightness > 145 ? '#000' : '#fff'
}

function readCompleted(): number[] {
  try {
    const data = JSON.parse(
      localStorage.getItem('rgb-completed') || '[]'
    )

    return Array.isArray(data)
      ? [...new Set<number>(
          data.filter(
            (n: number) =>
              Number.isInteger(n) &&
              n >= 0 &&
              n < missions.length
          )
        )]
      : []
  } catch {
    return []
  }
}

export default function RGB({
  onBack,
  onEarnXP,
}: Props) {
  const [color, setColor] =
    useState<Color>([75, 180, 255])

  const [mode, setMode] =
    useState<'lab' | 'mission'>('lab')

  const [mission, setMission] = useState(0)

  const [completed, setCompleted] =
    useState<number[]>(readCompleted)

  const [hexAnswer, setHexAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [solved, setSolved] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [correct, setCorrect] = useState(0)

  const [r, g, b] = color
  const task = missions[mission]

  const difference =
    Math.abs(r - task.target[0]) +
    Math.abs(g - task.target[1]) +
    Math.abs(b - task.target[2])

  const similarity = 100 * (1 - difference / 765)

  const hex = toHex(color)

  function updateChannel(
    index: number,
    value: number
  ) {
    if (!Number.isFinite(value)) return

    const next: Color = [...color]

    next[index] = Math.max(
      0,
      Math.min(255, Math.round(value))
    )

    setColor(next)
    setFeedback('')
  }

  function resetAnswer() {
    setFeedback('')
    setShowHint(false)
    setSolved(false)
    setHexAnswer('')
  }

  function selectMission(index: number) {
    setMission(index)
    setColor([75, 180, 255])
    resetAnswer()
  }

  function checkAnswer() {
    if (solved) return

    const normalized =
      hexAnswer.trim().replace(/^#/, '').toUpperCase()

    if (
      task.type === 'hex' &&
      !/^[0-9A-F]{6}$/.test(normalized)
    ) {
      setFeedback(
        'HEX кодын 6 таңбамен енгіз. Мысалы: #123ABC.'
      )
      return
    }

    setAttempts(previous => previous + 1)

    const isCorrect =
      task.type === 'rgb'
        ? difference === 0
        : '#' + normalized === toHex(task.target)

    if (!isCorrect) {
      setFeedback(
        task.type === 'rgb'
          ? 'Түстер әлі толық сәйкес емес. RGB мәндерін өзгерт.'
          : 'HEX коды дұрыс емес. Арналарды жеке есептеп көр.'
      )
      return
    }

    setSolved(true)
    setCorrect(previous => previous + 1)

    if (!completed.includes(mission)) {
      const updated = [...completed, mission]

      setCompleted(updated)

      localStorage.setItem(
        'rgb-completed',
        JSON.stringify(updated)
      )

      onEarnXP(30)

      setFeedback(
        'Керемет! Тапсырма дұрыс орындалды. +30 XP'
      )
    } else {
      setFeedback(
        'Дұрыс! Бұл миссияның XP марапаты бұрын алынған.'
      )
    }
  }

  const channels = [
    {
      name: 'R — Қызыл',
      value: r,
      accent: '#ef4444',
    },
    {
      name: 'G — Жасыл',
      value: g,
      accent: '#22c55e',
    },
    {
      name: 'B — Көк',
      value: b,
      accent: '#3b82f6',
    },
  ]

  const isHexMission =
    mode === 'mission' && task.type === 'hex'

  return (
    <div className="rgb-page">

      <div className="rgb-topbar">

        <button
          className="rgb-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="rgb-xp">
          🏆 {completed.length * 30} XP
        </div>

      </div>

      <header className="rgb-heading">

        <span>
          ИНФОРМАТИКА · DIGITAL COLOR LAB
        </span>

        <h1>🎨 RGB Color Lab</h1>

        <h2>Цифрлық түстер зертханасы</h2>

        <p>
          Жарықты басқар, жаңа түстер құрастыр
          және цифрлық дизайнның құпиясын аш!
        </p>

      </header>

      <section className="rgb-panel">

        <h2>📚 Теориялық анықтама</h2>

        <p>
          RGB — қызыл (Red), жасыл (Green)
          және көк (Blue) жарықтарды араластыру
          арқылы түстерді құрастыратын модель.
          Компьютер, телефон және теледидар
          экрандарында қолданылады.
        </p>

        <div className="rgb-theory-grid">

          {channels.map(channel => (
            <div key={channel.name}>

              <div
                className="rgb-theory-circle"
                style={{
                  background: channel.accent,
                  boxShadow:
                    `0 0 30px ${channel.accent}60`,
                }}
              />

              <h3
                style={{ color: channel.accent }}
              >
                {channel.name}
              </h3>

              <p>0–255 аралығы</p>

            </div>
          ))}

        </div>

        <div className="rgb-facts">

          <div>
            <strong>256³</strong>
            <span>Түстер комбинациясы</span>
          </div>

          <div>
            <strong>16 777 216</strong>
            <span>Мүмкін болатын түстер</span>
          </div>

          <div>
            <strong>24 бит</strong>
            <span>RGB түс тереңдігі</span>
          </div>

        </div>

        <div className="rgb-info">
          HEX — RGB мәндерін оналтылық санау
          жүйесінде жазу форматы.
          Мысалы, RGB(255, 0, 0) = #FF0000.
        </div>

      </section>

      <div className="rgb-tabs">

        <button
          className={mode === 'lab' ? 'active' : ''}
          onClick={() => {
            setMode('lab')
            resetAnswer()
          }}
        >
          🔬 Еркін зерттеу
        </button>

        <button
          className={mode === 'mission' ? 'active' : ''}
          onClick={() => {
            setMode('mission')
            resetAnswer()
          }}
        >
          🎯 Дизайнерлік миссиялар
        </button>

      </div>

      {mode === 'mission' && (
        <section className="rgb-panel rgb-missions">

          <h2>🎯 Дизайнерлік миссиялар</h2>

          <div className="rgb-mission-grid">

            {missions.map((item, index) => (
              <button
                key={index}
                title={item.name}
                className={[
                  mission === index ? 'active' : '',
                  completed.includes(index)
                    ? 'completed'
                    : '',
                ].join(' ')}
                onClick={() => selectMission(index)}
              >
                {completed.includes(index) ? '✓' : '○'}
                {' '}{index + 1}
              </button>
            ))}

          </div>

          <div className="rgb-task">

            <span>
              МИССИЯ {mission + 1}/10 · 30 XP
            </span>

            <h2>{task.name}</h2>

            <p>
              {task.type === 'rgb'
                ? 'RGB арналарын өзгертіп, мақсатты түсті дәл құрастыр.'
                : 'Берілген RGB мәндерін HEX форматына айналдыр.'}
            </p>

            {task.type === 'hex' && (
              <strong className="rgb-task-code">
                RGB({task.target.join(', ')})
              </strong>
            )}

          </div>

        </section>
      )}

      <div className="rgb-workspace">

        {!isHexMission && (
          <section className="rgb-panel rgb-lab">

            <div className="rgb-system">
              ● COLOR SIMULATOR ONLINE
            </div>

            <h2>🔬 Жарықтарды араластыру</h2>

            <svg
              viewBox="0 0 500 350"
              className="rgb-diagram"
              role="img"
              aria-label="RGB жарықтарының араласуы"
            >

              <rect
                width="500"
                height="350"
                rx="15"
                fill="#000"
              />

              <g style={{
                isolation: 'isolate',
              }}>

                <circle
                  cx="185"
                  cy="125"
                  r="110"
                  fill={`rgb(${r},0,0)`}
                  style={{ mixBlendMode: 'screen' }}
                />

                <circle
                  cx="315"
                  cy="125"
                  r="110"
                  fill={`rgb(0,${g},0)`}
                  style={{ mixBlendMode: 'screen' }}
                />

                <circle
                  cx="250"
                  cy="230"
                  r="110"
                  fill={`rgb(0,0,${b})`}
                  style={{ mixBlendMode: 'screen' }}
                />

              </g>

              <text
                x="130"
                y="85"
                fill="white"
                textAnchor="middle"
                fontSize="24"
              >
                R
              </text>

              <text
                x="370"
                y="85"
                fill="white"
                textAnchor="middle"
                fontSize="24"
              >
                G
              </text>

              <text
                x="250"
                y="305"
                fill="white"
                textAnchor="middle"
                fontSize="24"
              >
                B
              </text>

            </svg>

            <div className="rgb-controls">

              {channels.map((channel, index) => (

                <div
                  className="rgb-channel"
                  key={channel.name}
                >

                  <div className="rgb-channel-header">

                    <label
                      htmlFor={`rgb-range-${index}`}
                      style={{ color: channel.accent }}
                    >
                      {channel.name}
                    </label>

                    <input
                      type="number"
                      min="0"
                      max="255"
                      value={channel.value}
                      disabled={
                        mode === 'mission' && solved
                      }
                      aria-label={channel.name}
                      onChange={event =>
                        updateChannel(
                          index,
                          Number(event.target.value)
                        )
                      }
                    />

                  </div>

                  <input
                    id={`rgb-range-${index}`}
                    type="range"
                    min="0"
                    max="255"
                    step="1"
                    value={channel.value}
                    disabled={
                      mode === 'mission' && solved
                    }
                    style={{
                      accentColor: channel.accent,
                    }}
                    onChange={event =>
                      updateChannel(
                        index,
                        Number(event.target.value)
                      )
                    }
                  />

                  <div className="rgb-range-labels">
                    <span>0</span>
                    <span>128</span>
                    <span>255</span>
                  </div>

                </div>

              ))}

            </div>

            {mode === 'lab' && (
              <div className="rgb-actions">

                <button
                  className="rgb-secondary"
                  onClick={() =>
                    setColor([
                      Math.floor(Math.random() * 256),
                      Math.floor(Math.random() * 256),
                      Math.floor(Math.random() * 256),
                    ])
                  }
                >
                  🎲 Кездейсоқ түс
                </button>

                <button
                  className="rgb-secondary"
                  onClick={() => setColor([0, 0, 0])}
                >
                  ↻ Тазарту
                </button>

              </div>
            )}

          </section>
        )}

        {!isHexMission && (
          <section className="rgb-panel">

            <h2>🎨 Құрастырылған түс</h2>

            <div
              className="rgb-preview"
              style={{
                background: toRGB(color),
                color: textColor(color),
              }}
            >
              <strong>{hex}</strong>
              <span>RGB({color.join(', ')})</span>
            </div>

            <div className="rgb-code-box">

              <span>RGB КОДЫ</span>

              <strong>
                {color.join(' · ')}
              </strong>

            </div>

            <div className="rgb-code-box">

              <span>HEX КОДЫ</span>

              <strong>{hex}</strong>

            </div>

            <h3>Екілік код</h3>

            <div className="rgb-binary">

              {channels.map(channel => (
                <div key={channel.name}>

                  <span
                    style={{
                      color: channel.accent,
                    }}
                  >
                    {channel.name[0]}
                  </span>

                  <strong>
                    {channel.value
                      .toString(2)
                      .padStart(8, '0')}
                  </strong>

                </div>
              ))}

            </div>

          </section>
        )}

      </div>

      {mode === 'lab' && (
        <section className="rgb-panel rgb-palette">

          <h2>🌈 Дайын түстер палитрасы</h2>

          <p>
            Түсті таңдап, оның RGB және HEX
            кодтарының өзгеруін бақыла.
          </p>

          <div className="rgb-palette-grid">

            {palette.map(item => (
              <button
                key={item.name}
                onClick={() =>
                  setColor([...item.color])
                }
              >

                <div
                  style={{
                    background: toRGB(item.color),
                  }}
                />

                <strong>{item.name}</strong>

                <span>{toHex(item.color)}</span>

              </button>
            ))}

          </div>

        </section>
      )}

      {mode === 'mission' && (
        <section className="rgb-panel rgb-challenge">

          <h2>🎯 Түсті анықтау тапсырмасы</h2>

          {task.type === 'rgb' ? (
            <>

              <div className="rgb-compare">

                <div>

                  <div
                    className="rgb-compare-color"
                    style={{
                      background: toRGB(task.target),
                    }}
                  />

                  <h3>Мақсатты түс</h3>

                </div>

                <div>

                  <div
                    className="rgb-compare-color"
                    style={{
                      background: toRGB(color),
                    }}
                  />

                  <h3>Сенің түсің</h3>

                </div>

              </div>

              <div className="rgb-match">

                <span>Түстердің сәйкестігі</span>

                <strong>
                  {difference === 0
                    ? '100'
                    : similarity.toFixed(2)}%
                </strong>

              </div>

              <div className="rgb-progress">
                <div
                  style={{
                    width: `${similarity}%`,
                  }}
                />
              </div>

            </>
          ) : (
            <>

              <div
                className="rgb-preview"
                style={{
                  background: toRGB(task.target),
                  color: textColor(task.target),
                }}
              >
                <strong>
                  RGB({task.target.join(', ')})
                </strong>
              </div>

              <label
                className="rgb-hex-label"
                htmlFor="rgb-hex-answer"
              >
                HEX кодын енгіз:
              </label>

              <input
                id="rgb-hex-answer"
                className="rgb-hex-input"
                type="text"
                placeholder="#RRGGBB"
                maxLength={7}
                value={hexAnswer}
                disabled={solved}
                onChange={event => {
                  setHexAnswer(
                    event.target.value.toUpperCase()
                  )
                  setFeedback('')
                }}
                onKeyDown={event => {
                  if (event.key === 'Enter') {
                    checkAnswer()
                  }
                }}
              />

            </>
          )}

          <div className="rgb-actions">

            <button
              className="rgb-primary"
              disabled={solved}
              onClick={checkAnswer}
            >
              ✓ Жауапты тексеру
            </button>

            <button
              className="rgb-secondary"
              onClick={() =>
                setShowHint(previous => !previous)
              }
            >
              💡 {showHint
                ? 'Көмекті жасыру'
                : 'Көмек алу'}
            </button>

          </div>

          {showHint && (
            <div className="rgb-hint">
              {task.hint}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`rgb-feedback ${
                solved ? 'correct' : 'wrong'
              }`}
            >
              {feedback}
            </div>
          )}

          {solved && (
            <div className="rgb-solution">

              Дұрыс жауап: RGB(
              {task.target.join(', ')})
              {' · '}
              {toHex(task.target)}

            </div>
          )}

          {solved &&
            mission < missions.length - 1 && (
              <button
                className="rgb-primary rgb-next"
                onClick={() =>
                  selectMission(mission + 1)
                }
              >
                Келесі миссия →
              </button>
            )}

        </section>
      )}

      <section className="rgb-panel rgb-results">

        <h2>📊 Оқу нәтижелері</h2>

        <div className="rgb-result-grid">

          <div>
            <span>Миссиялар</span>
            <strong>{completed.length}/10</strong>
          </div>

          <div>
            <span>Жауаптар саны</span>
            <strong>{attempts}</strong>
          </div>

          <div>
            <span>Жауап дәлдігі</span>
            <strong>
              {attempts
                ? Math.round(correct / attempts * 100)
                : 0}%
            </strong>
          </div>

          <div>
            <span>Жиналған XP</span>
            <strong>{completed.length * 30}</strong>
          </div>

        </div>

        <div className="rgb-progress">

          <div
            style={{
              width: `${completed.length * 10}%`,
            }}
          />

        </div>

        <p>
          Жалпы прогресс: {completed.length * 10}%
        </p>

        {completed.length === 10 && (
          <div className="rgb-victory">

            <div>🏅</div>

            <h2>Цифрлық түс шебері!</h2>

            <p>
              Сен RGB және HEX түстер жүйесін
              меңгеріп, барлық миссияны орындадың!
            </p>

            <strong>300 XP</strong>

          </div>
        )}

      </section>

    </div>
  )
}
