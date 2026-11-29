
import { useState } from 'react'
import './Logic.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

type Gate = 'AND' | 'OR' | 'NOT' | 'XOR' | 'NAND' | 'NOR'
type Bit = 0 | 1

const gates: {
  id: Gate
  name: string
  symbol: string
  formula: string
  description: string
}[] = [
  {
    id: 'AND',
    name: 'ЖӘНЕ',
    symbol: '&',
    formula: 'Y = A ∧ B',
    description:
      'Екі кіріс те 1 болғанда ғана шығыс 1 болады.',
  },
  {
    id: 'OR',
    name: 'НЕМЕСЕ',
    symbol: '≥1',
    formula: 'Y = A ∨ B',
    description:
      'Кемінде бір кіріс 1 болса, шығыс 1 болады.',
  },
  {
    id: 'NOT',
    name: 'ЕМЕС',
    symbol: '1',
    formula: 'Y = ¬A',
    description:
      'Кіріс сигналын қарама-қарсы мәнге өзгертеді.',
  },
  {
    id: 'XOR',
    name: 'Айрықша НЕМЕСЕ',
    symbol: '=1',
    formula: 'Y = A ⊕ B',
    description:
      'Кіріс сигналдары әртүрлі болса, шығыс 1 болады.',
  },
  {
    id: 'NAND',
    name: 'ЖӘНЕ-ЕМЕС',
    symbol: '&',
    formula: 'Y = ¬(A ∧ B)',
    description:
      'AND амалының терістелген нәтижесі.',
  },
  {
    id: 'NOR',
    name: 'НЕМЕСЕ-ЕМЕС',
    symbol: '≥1',
    formula: 'Y = ¬(A ∨ B)',
    description:
      'OR амалының терістелген нәтижесі.',
  },
]

function calculate(
  gate: Gate,
  a: Bit,
  b: Bit
): Bit {
  switch (gate) {
    case 'AND':
      return a === 1 && b === 1 ? 1 : 0
    case 'OR':
      return a === 1 || b === 1 ? 1 : 0
    case 'NOT':
      return a === 1 ? 0 : 1
    case 'XOR':
      return a !== b ? 1 : 0
    case 'NAND':
      return a === 1 && b === 1 ? 0 : 1
    case 'NOR':
      return a === 0 && b === 0 ? 1 : 0
  }
}

const missions: {
  gate: Gate
  a: Bit
  b: Bit
  title: string
}[] = [
  { gate: 'AND', a: 1, b: 1, title: 'Қауіпсіздік жүйесі' },
  { gate: 'AND', a: 1, b: 0, title: 'Қосарлы тексеру' },
  { gate: 'OR', a: 0, b: 1, title: 'Дабыл жүйесі' },
  { gate: 'OR', a: 0, b: 0, title: 'Сигналды бақылау' },
  { gate: 'NOT', a: 0, b: 0, title: 'Инвертор' },
  { gate: 'NOT', a: 1, b: 0, title: 'Кері сигнал' },
  { gate: 'XOR', a: 1, b: 0, title: 'Салыстыру жүйесі' },
  { gate: 'XOR', a: 1, b: 1, title: 'Бірдей сигналдар' },
  { gate: 'NAND', a: 1, b: 1, title: 'Терістеу жүйесі' },
  { gate: 'NAND', a: 0, b: 1, title: 'Цифрлық бақылау' },
  { gate: 'NOR', a: 0, b: 0, title: 'Автоматты жүйе' },
  { gate: 'NOR', a: 1, b: 0, title: 'Соңғы сынақ' },
]

function readCompleted(): number[] {
  try {
    const data = JSON.parse(
      localStorage.getItem('logic-completed') || '[]'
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

interface CircuitProps {
  gate: Gate
  a: Bit
  b: Bit
  reveal?: boolean
}

function Circuit({
  gate,
  a,
  b,
  reveal = true,
}: CircuitProps) {
  const output = calculate(gate, a, b)

  const info = gates.find(
    item => item.id === gate
  )!

  const inverted = [
    'NOT',
    'NAND',
    'NOR',
  ].includes(gate)

  const signalColor = (value: Bit) =>
    value === 1 ? '#4ade80' : '#475569'

  const lightOn = reveal && output === 1

  return (
    <svg
      className="logic-circuit"
      viewBox="0 0 600 320"
      role="img"
      aria-label={`${gate} логикалық схемасы`}
    >
      <defs>
        <pattern
          id="logic-grid"
          width="25"
          height="25"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 25 0 L 0 0 0 25"
            fill="none"
            stroke="#19372d"
            strokeWidth="0.7"
          />
        </pattern>

        <filter id="logic-glow">
          <feGaussianBlur stdDeviation="7" />
        </filter>
      </defs>

      <rect
        width="600"
        height="320"
        rx="15"
        fill="#050e0b"
      />

      <rect
        width="600"
        height="320"
        fill="url(#logic-grid)"
      />

      <text
        x="25"
        y="28"
        fill="#34d399"
        fontSize="12"
      >
        DIGITAL CIRCUIT SIMULATOR
      </text>

      <path
        d={
          gate === 'NOT'
            ? 'M100 160 H240'
            : 'M100 105 H240'
        }
        stroke={signalColor(a)}
        strokeWidth="5"
        fill="none"
      />

      {gate !== 'NOT' && (
        <path
          d="M100 215 H240"
          stroke={signalColor(b)}
          strokeWidth="5"
          fill="none"
        />
      )}

      <rect
        x="35"
        y={gate === 'NOT' ? 128 : 73}
        width="65"
        height="64"
        rx="10"
        fill={a ? '#15803d' : '#1e293b'}
        stroke={signalColor(a)}
        strokeWidth="2"
      />

      <text
        x="67"
        y={gate === 'NOT' ? 116 : 61}
        fill="#94a3b8"
        textAnchor="middle"
        fontSize="17"
      >
        A
      </text>

      <text
        x="67"
        y={gate === 'NOT' ? 169 : 114}
        fill="white"
        textAnchor="middle"
        fontSize="30"
        fontWeight="bold"
      >
        {a}
      </text>

      {gate !== 'NOT' && (
        <>
          <rect
            x="35"
            y="183"
            width="65"
            height="64"
            rx="10"
            fill={b ? '#15803d' : '#1e293b'}
            stroke={signalColor(b)}
            strokeWidth="2"
          />

          <text
            x="67"
            y="171"
            fill="#94a3b8"
            textAnchor="middle"
            fontSize="17"
          >
            B
          </text>

          <text
            x="67"
            y="224"
            fill="white"
            textAnchor="middle"
            fontSize="30"
            fontWeight="bold"
          >
            {b}
          </text>
        </>
      )}

      <rect
        x="240"
        y="65"
        width="120"
        height="190"
        rx="5"
        fill="#10251f"
        stroke="#34d399"
        strokeWidth="3"
      />

      <text
        x="300"
        y="155"
        fill="#86efac"
        textAnchor="middle"
        fontSize="42"
        fontWeight="bold"
      >
        {info.symbol}
      </text>

      <text
        x="300"
        y="193"
        fill="#94a3b8"
        textAnchor="middle"
        fontSize="20"
      >
        {gate}
      </text>

      {inverted && (
        <circle
          cx="369"
          cy="160"
          r="9"
          fill="#050e0b"
          stroke="#34d399"
          strokeWidth="3"
        />
      )}

      <path
        d={`M${inverted ? 378 : 360} 160 H485`}
        stroke={
          reveal
            ? signalColor(output)
            : '#475569'
        }
        strokeWidth="5"
      />

      {lightOn && (
        <circle
          cx="520"
          cy="160"
          r="42"
          fill="#fbbf24"
          opacity="0.5"
          filter="url(#logic-glow)"
        />
      )}

      <circle
        cx="520"
        cy="160"
        r="35"
        fill={lightOn ? '#fde047' : '#334155'}
        stroke={lightOn ? '#fef9c3' : '#64748b'}
        strokeWidth="3"
      />

      <path
        d="M508 193 H532 M510 200 H530 M514 207 H526"
        stroke="#94a3b8"
        strokeWidth="5"
        strokeLinecap="round"
      />

      <text
        x="520"
        y="252"
        fill={lightOn ? '#fde047' : '#94a3b8'}
        textAnchor="middle"
        fontSize="25"
        fontWeight="bold"
      >
        Y = {reveal ? output : '?'}
      </text>
    </svg>
  )
}

export default function Logic({
  onBack,
  onEarnXP,
}: Props) {
  const [gate, setGate] = useState<Gate>('AND')
  const [a, setA] = useState<Bit>(0)
  const [b, setB] = useState<Bit>(0)

  const [mode, setMode] =
    useState<'lab' | 'mission'>('lab')

  const [mission, setMission] = useState(0)

  const [completed, setCompleted] =
    useState<number[]>(readCompleted)

  const [answer, setAnswer] =
    useState<Bit | null>(null)

  const [feedback, setFeedback] = useState('')
  const [solved, setSolved] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [correct, setCorrect] = useState(0)

  const task = missions[mission]

  const currentGate =
    mode === 'lab' ? gate : task.gate

  const currentA =
    mode === 'lab' ? a : task.a

  const currentB =
    mode === 'lab' ? b : task.b

  const info = gates.find(
    item => item.id === currentGate
  )!

  const output = calculate(
    currentGate,
    currentA,
    currentB
  )

  const rows: [Bit, Bit][] =
    currentGate === 'NOT'
      ? [[0, 0], [1, 0]]
      : [[0, 0], [0, 1], [1, 0], [1, 1]]

  function resetAnswer() {
    setAnswer(null)
    setFeedback('')
    setSolved(false)
    setShowHint(false)
  }

  function selectMission(index: number) {
    setMission(index)
    resetAnswer()
  }

  function checkAnswer(value: Bit) {
    if (solved) return

    setAnswer(value)
    setAttempts(previous => previous + 1)

    if (value !== output) {
      setFeedback(
        'Жауап дұрыс емес. Логикалық амалдың ережесін қайта қара.'
      )
      return
    }

    setSolved(true)
    setCorrect(previous => previous + 1)

    if (!completed.includes(mission)) {
      const updated = [...completed, mission]

      setCompleted(updated)

      localStorage.setItem(
        'logic-completed',
        JSON.stringify(updated)
      )

      onEarnXP(25)

      setFeedback(
        'Дұрыс! Логикалық схема іске қосылды. +25 XP'
      )
    } else {
      setFeedback(
        'Дұрыс! Бұл миссияның XP марапаты бұрын алынған.'
      )
    }
  }

  return (
    <div className="logic-page">

      <div className="logic-topbar">
        <button
          className="logic-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="logic-xp">
          🏆 {completed.length * 25} XP
        </div>
      </div>

      <div className="logic-heading">
        <span>
          ИНФОРМАТИКА · DIGITAL LOGIC LAB
        </span>

        <h1>⚡ Logic Lab</h1>

        <h2>Логикалық элементтер зертханасы</h2>

        <p>
          Цифрлық сигналдарды басқар,
          логикалық амалдарды зертте
          және электрондық схемаларды іске қос!
        </p>
      </div>

      <section className="logic-panel">

        <h2>📚 Теориялық анықтама</h2>

        <p>
          Логикалық элемент — екілік сигналдарды
          өңдейтін және логикалық амал орындайтын
          цифрлық электрондық құрылғы.
        </p>

        <div className="logic-theory">

          <div>
            <strong>0</strong>
            <h3>Жалған</h3>
            <p>Логикалық төмен деңгей</p>
          </div>

          <div>
            <strong>1</strong>
            <h3>Ақиқат</h3>
            <p>Логикалық жоғары деңгей</p>
          </div>

          <div>
            <strong>A, B → Y</strong>
            <h3>Логикалық элемент</h3>
            <p>Кіріс сигналдарынан нәтиже алу</p>
          </div>

        </div>

      </section>

      <div className="logic-tabs">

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
          🎯 Логикалық миссиялар
        </button>

      </div>

      {mode === 'lab' && (
        <section className="logic-panel logic-gates">

          <h2>Логикалық элементті таңда</h2>

          <div className="logic-gate-grid">

            {gates.map(item => (
              <button
                key={item.id}
                className={
                  gate === item.id ? 'active' : ''
                }
                onClick={() => setGate(item.id)}
              >
                <strong>{item.id}</strong>
                <span>{item.name}</span>
                <small>{item.formula}</small>
              </button>
            ))}

          </div>

        </section>
      )}

      {mode === 'mission' && (
        <section className="logic-panel logic-missions">

          <h2>🎯 Логикалық миссиялар</h2>

          <div className="logic-mission-grid">

            {missions.map((item, index) => (
              <button
                key={index}
                title={item.title}
                className={[
                  mission === index ? 'active' : '',
                  completed.includes(index)
                    ? 'completed'
                    : '',
                ].join(' ')}
                onClick={() => selectMission(index)}
              >
                {completed.includes(index) ? '✓' : '🔒'}
                {' '}{index + 1}
              </button>
            ))}

          </div>

          <div className="logic-task">
            <span>
              МИССИЯ {mission + 1}/12 · 25 XP
            </span>

            <h2>{task.title}</h2>

            <p>
              Берілген логикалық элемент пен кіріс
              сигналдары бойынша шығыс мәнін анықта.
            </p>

            <strong>
              {task.gate} · A = {task.a}
              {task.gate !== 'NOT'
                ? ` · B = ${task.b}`
                : ''}
            </strong>
          </div>

        </section>
      )}

      <div className="logic-workspace">

        <section className="logic-panel logic-lab">

          <div className="logic-system">
            ● DIGITAL SYSTEM ONLINE
          </div>

          <h2>🔌 Электрондық схема</h2>

          <Circuit
            gate={currentGate}
            a={currentA}
            b={currentB}
            reveal={mode === 'lab' || solved}
          />

          {mode === 'lab' && (
            <div className="logic-switches">

              <button
                className={`logic-switch ${a ? 'on' : ''}`}
                onClick={() =>
                  setA(previous => previous === 0 ? 1 : 0)
                }
                aria-pressed={a === 1}
              >
                <span>A кірісі</span>

                <div className="logic-toggle">
                  <div />
                </div>

                <strong>{a}</strong>
              </button>

              <button
                className={`logic-switch ${b ? 'on' : ''}`}
                disabled={gate === 'NOT'}
                onClick={() =>
                  setB(previous => previous === 0 ? 1 : 0)
                }
                aria-pressed={b === 1}
              >
                <span>B кірісі</span>

                <div className="logic-toggle">
                  <div />
                </div>

                <strong>{b}</strong>
              </button>

            </div>
          )}

          {mode === 'lab' && (
            <div className="logic-output">
              <span>ШЫҒЫС СИГНАЛЫ</span>

              <strong className={output ? 'lit' : ''}>
                {output ? '💡' : '○'} Y = {output}
              </strong>

              <p>
                {output
                  ? 'Шам жанып тұр'
                  : 'Шам сөндірулі'}
              </p>
            </div>
          )}

          {mode === 'mission' && (
            <div className="logic-answer-area">

              <h3>Шығыс сигналы қандай болады?</h3>

              <div className="logic-answer-grid">

                {([0, 1] as Bit[]).map(value => (
                  <button
                    key={value}
                    disabled={solved}
                    className={
                      answer === value
                        ? solved ? 'correct' : 'wrong'
                        : ''
                    }
                    onClick={() => checkAnswer(value)}
                  >
                    <strong>{value}</strong>

                    <span>
                      {value === 1 ? 'Ақиқат' : 'Жалған'}
                    </span>
                  </button>
                ))}

              </div>

              <button
                className="logic-secondary"
                onClick={() =>
                  setShowHint(previous => !previous)
                }
              >
                💡 {showHint
                  ? 'Көмекті жасыру'
                  : 'Көмек алу'}
              </button>

              {showHint && (
                <div className="logic-hint">
                  {info.description}
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`logic-feedback ${
                    solved ? 'correct' : 'wrong'
                  }`}
                >
                  {feedback}
                </div>
              )}

              {solved &&
                mission < missions.length - 1 && (
                  <button
                    className="logic-primary"
                    onClick={() =>
                      selectMission(mission + 1)
                    }
                  >
                    Келесі миссия →
                  </button>
                )}

            </div>
          )}

        </section>

        <section className="logic-panel logic-reference">

          <h2>📋 Логикалық амал</h2>

          <div className="logic-formula">
            <span>{info.name}</span>
            <strong>{info.id}</strong>
            <p>{info.formula}</p>
          </div>

          {(mode === 'lab' || showHint || solved) && (
            <p>{info.description}</p>
          )}

          {(mode === 'lab' || solved) ? (
            <>
              <h3>Ақиқат кестесі</h3>

              <table className="logic-table">

                <thead>
                  <tr>
                    <th>A</th>

                    {currentGate !== 'NOT' && (
                      <th>B</th>
                    )}

                    <th>Y</th>
                  </tr>
                </thead>

                <tbody>

                  {rows.map(([x, z], index) => {
                    const active =
                      x === currentA &&
                      (
                        currentGate === 'NOT' ||
                        z === currentB
                      )

                    return (
                      <tr
                        key={index}
                        className={active ? 'active' : ''}
                      >
                        <td>{x}</td>

                        {currentGate !== 'NOT' && (
                          <td>{z}</td>
                        )}

                        <td>
                          {calculate(currentGate, x, z)}
                        </td>
                      </tr>
                    )
                  })}

                </tbody>

              </table>

              <p className="logic-table-note">
                Жасыл жол — қазіргі кіріс сигналдарына
                сәйкес келетін нәтиже.
              </p>
            </>
          ) : (
            <div className="logic-hidden-table">
              🔒 Ақиқат кестесі дұрыс жауаптан
              кейін ашылады.
            </div>
          )}

        </section>

      </div>

      <section className="logic-panel logic-results">

        <h2>📊 Оқу нәтижелері</h2>

        <div className="logic-result-grid">

          <div>
            <span>Орындалған миссиялар</span>
            <strong>{completed.length}/12</strong>
          </div>

          <div>
            <span>Осы сессиядағы жауаптар</span>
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
            <strong>{completed.length * 25}</strong>
          </div>

        </div>

        <div className="logic-progress">
          <div
            style={{
              width: `${completed.length / 12 * 100}%`,
            }}
          />
        </div>

        <p>
          Жалпы прогресс:
          {' '}
          {Math.round(completed.length / 12 * 100)}%
        </p>

        {completed.length === 12 && (
          <div className="logic-victory">

            <div>🏅</div>

            <h2>Цифрлық логика шебері!</h2>

            <p>
              Барлық логикалық элементтерді меңгеріп,
              12 миссияны сәтті орындадың!
            </p>

            <strong>300 XP</strong>

          </div>
        )}

      </section>

    </div>
  )
}
