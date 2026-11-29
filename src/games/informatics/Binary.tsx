
import { useState } from 'react'
import './Binary.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const weights = [128, 64, 32, 16, 8, 4, 2, 1]

const missions = [
  {
    target: 5,
    title: 'Алғашқы құлып',
    hint: '5 = 4 + 1',
  },
  {
    target: 13,
    title: 'Сервер бөлмесі',
    hint: '13 = 8 + 4 + 1',
  },
  {
    target: 42,
    title: 'Деректер орталығы',
    hint: '42 = 32 + 8 + 2',
  },
  {
    target: 85,
    title: 'Цифрлық архив',
    hint: '85 = 64 + 16 + 4 + 1',
  },
  {
    target: 128,
    title: 'Басқару жүйесі',
    hint: '128 — бір ғана разрядтың салмағы.',
  },
  {
    target: 170,
    title: 'Қорғалған зертхана',
    hint: '170 = 128 + 32 + 8 + 2',
  },
  {
    target: 255,
    title: 'Бас цифрлық құлып',
    hint: 'Барлық 8 биттің салмағын қос.',
  },
]

function readCompleted(): number[] {
  try {
    const data = JSON.parse(
      localStorage.getItem('binary-completed') || '[]'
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

export default function Binary({
  onBack,
  onEarnXP,
}: Props) {
  const [bits, setBits] = useState<number[]>(
    Array(8).fill(0)
  )

  const [mission, setMission] = useState(0)

  const [completed, setCompleted] =
    useState<number[]>(readCompleted)

  const [mode, setMode] =
    useState<'practice' | 'mission'>('mission')

  const [feedback, setFeedback] = useState('')
  const [success, setSuccess] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [correct, setCorrect] = useState(0)
  const [decimalInput, setDecimalInput] = useState('')

  const task = missions[mission]

  const decimal = bits.reduce(
    (sum, bit, index) =>
      sum + bit * weights[index],
    0
  )

  const binaryCode = bits.join('')

  const activeWeights = weights.filter(
    (_, index) => bits[index] === 1
  )

  const activeBits = bits.filter(
    bit => bit === 1
  ).length

  const hexadecimal = decimal
    .toString(16)
    .toUpperCase()
    .padStart(2, '0')

  function toggleBit(index: number) {
    setBits(previous =>
      previous.map((bit, i) =>
        i === index ? 1 - bit : bit
      )
    )

    setSuccess(false)
    setFeedback('')
  }

  function resetBits() {
    setBits(Array(8).fill(0))
    setFeedback('')
    setSuccess(false)
    setShowHint(false)
  }

  function selectMission(index: number) {
    setMission(index)
    resetBits()
  }

  function changeMode(
    nextMode: 'practice' | 'mission'
  ) {
    setMode(nextMode)
    resetBits()
  }

  function convertDecimal() {
    if (decimalInput.trim() === '') {
      setFeedback('Алдымен ондық санды енгіз.')
      return
    }

    const value = Number(decimalInput)

    if (
      !Number.isInteger(value) ||
      value < 0 ||
      value > 255
    ) {
      setFeedback(
        '0 мен 255 арасындағы бүтін санды енгіз.'
      )
      return
    }

    const code = value
      .toString(2)
      .padStart(8, '0')

    setBits(code.split('').map(Number))
    setSuccess(true)

    setFeedback(
      `Түрлендіру нәтижесі: ${value}₁₀ = ${code}₂`
    )
  }

  function checkCode() {
    if (success) return

    setAttempts(previous => previous + 1)

    if (decimal !== task.target) {
      setSuccess(false)

      setFeedback(
        `Құлып ашылмады. Қазіргі мән: ${decimal}. ` +
        `Қажетті мән: ${task.target}. Қайта есепте!`
      )

      return
    }

    setSuccess(true)
    setCorrect(previous => previous + 1)

    if (!completed.includes(mission)) {
      const updated = [...completed, mission]

      setCompleted(updated)

      localStorage.setItem(
        'binary-completed',
        JSON.stringify(updated)
      )

      onEarnXP(30)

      setFeedback(
        'ACCESS GRANTED — Құлып ашылды! +30 XP'
      )
    } else {
      setFeedback(
        'ACCESS GRANTED — Бұл миссия бұрын орындалған.'
      )
    }
  }

  return (
    <div className="bin-page">

      <div className="bin-topbar">

        <button
          className="bin-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="bin-xp">
          🏆 {completed.length * 30} XP
        </div>

      </div>

      <div className="bin-heading">

        <span>
          ИНФОРМАТИКА · ЦИФРЛЫҚ ЗЕРТХАНА
        </span>

        <h1>💻 Binary Hacker</h1>

        <h2>Екілік санау жүйесі</h2>

        <p>
          Екілік кодтарды құрастыр,
          биттерді басқар және цифрлық
          құлыптарды аш!
        </p>

      </div>

      <section className="bin-panel">

        <h2>📚 Теориялық анықтама</h2>

        <p>
          Екілік санау жүйесі — тек 0 және 1
          цифрларынан тұратын позициялық
          санау жүйесі.
        </p>

        <div className="bin-theory-grid">

          <div>
            <strong>0 / 1</strong>
            <h3>Бит</h3>
            <p>Ақпараттың ең кіші өлшем бірлігі.</p>
          </div>

          <div>
            <strong>8 бит</strong>
            <h3>Байт</h3>
            <p>8 биттен тұратын ақпарат бірлігі.</p>
          </div>

          <div>
            <strong>2⁸ = 256</strong>
            <h3>Мүмкін мәндер</h3>
            <p>0-ден 255-ке дейінгі бүтін сандар.</p>
          </div>

        </div>

        <div className="bin-example">

          <span>Түрлендіру мысалы</span>

          <strong>00001101₂ = 13₁₀</strong>

          <p>8 + 4 + 1 = 13</p>

        </div>

      </section>

      <div className="bin-tabs">

        <button
          className={
            mode === 'practice' ? 'active' : ''
          }
          onClick={() => changeMode('practice')}
        >
          🔬 Еркін зерттеу
        </button>

        <button
          className={
            mode === 'mission' ? 'active' : ''
          }
          onClick={() => changeMode('mission')}
        >
          🔐 Цифрлық миссиялар
        </button>

      </div>

      {mode === 'mission' && (

        <section className="bin-panel bin-mission-panel">

          <h2>🎯 Цифрлық құлыптар</h2>

          <div className="bin-mission-tabs">

            {missions.map((item, index) => (

              <button
                key={index}
                title={item.title}
                className={`
                  ${mission === index ? 'active' : ''}
                  ${completed.includes(index)
                    ? 'completed'
                    : ''}
                `}
                onClick={() => selectMission(index)}
              >
                {completed.includes(index)
                  ? '✓'
                  : '🔒'}
                {' '}{index + 1}
              </button>

            ))}

          </div>

          <div className="bin-lock-card">

            <div className={`bin-lock ${
              success ? 'unlocked' : ''
            }`}>

              {success ? '🔓' : '🔐'}

            </div>

            <div className="bin-lock-info">

              <span>
                МИССИЯ {mission + 1}/7 · 30 XP
              </span>

              <h2>{task.title}</h2>

              <p>
                Көрсетілген ондық санды
                екілік кодқа түрлендір.
              </p>

              <strong>{task.target}</strong>

            </div>

          </div>

        </section>

      )}

      <section className="bin-panel bin-console">

        <div className="bin-console-header">

          <div className="bin-indicator" />

          <span>8-BIT DIGITAL CONTROL SYSTEM</span>

          <span className="bin-online">
            ● ONLINE
          </span>

        </div>

        <h2>⚡ 8 биттік басқару панелі</h2>

        <p>
          Битті басқанда оның мәні
          0-ден 1-ге немесе 1-ден 0-ге өзгереді.
        </p>

        <div className="bin-bit-grid">

          {bits.map((bit, index) => (

            <div
              className="bin-bit-column"
              key={index}
            >

              <span className="bin-bit-power">
                2<sup>{7 - index}</sup>
              </span>

              <strong className="bin-weight">
                {weights[index]}
              </strong>

              <button
                className={`bin-bit ${
                  bit === 1 ? 'on' : 'off'
                }`}
                aria-label={`${weights[index]} салмақты бит`}
                aria-pressed={bit === 1}
                onClick={() => toggleBit(index)}
              >
                {bit}
              </button>

              <div className={`bin-wire ${
                bit === 1 ? 'active' : ''
              }`} />

              <span className="bin-bit-value">
                {bit * weights[index]}
              </span>

            </div>

          ))}

        </div>

        <div className="bin-bus" />

        <div className="bin-calculation">

          <span>РАЗРЯДТЫҚ САЛМАҚТАР ҚОСЫНДЫСЫ</span>

          <strong>
            {activeWeights.length > 0
              ? activeWeights.join(' + ')
              : '0'}
            {' = '}{decimal}
          </strong>

        </div>

        <div className="bin-output-grid">

          <div>
            <span>Екілік жүйе (BIN)</span>
            <strong>{binaryCode}</strong>
            <small>2-лік санау жүйесі</small>
          </div>

          <div>
            <span>Ондық жүйе (DEC)</span>
            <strong>{decimal}</strong>
            <small>10-дық санау жүйесі</small>
          </div>

          <div>
            <span>Оналтылық жүйе (HEX)</span>
            <strong>{hexadecimal}</strong>
            <small>16-лық санау жүйесі</small>
          </div>

        </div>

        <div className="bin-active-info">

          <span>
            Белсенді биттер: {activeBits}/8
          </span>

          <div className="bin-progress">

            <div
              style={{
                width: `${activeBits / 8 * 100}%`,
              }}
            />

          </div>

        </div>

        {mode === 'mission' && (

          <>

            <button
              className="bin-primary"
              disabled={success}
              onClick={checkCode}
            >
              🔐 Цифрлық құлыпты ашу
            </button>

            <div className="bin-actions">

              <button
                className="bin-secondary"
                onClick={() =>
                  setShowHint(previous => !previous)
                }
              >
                💡 {showHint
                  ? 'Көмекті жасыру'
                  : 'Көмек алу'}
              </button>

              <button
                className="bin-secondary"
                onClick={resetBits}
              >
                ↻ Биттерді тазалау
              </button>

            </div>

            {showHint && (
              <div className="bin-hint">
                💡 {task.hint}
              </div>
            )}

            {success &&
              mission < missions.length - 1 && (

              <button
                className="bin-primary"
                onClick={() =>
                  selectMission(mission + 1)
                }
              >
                Келесі миссия →
              </button>

            )}

          </>

        )}

        {mode === 'practice' && (

          <div className="bin-actions">

            <button
              className="bin-secondary"
              onClick={() => {
                setBits(Array(8).fill(1))
                setFeedback('')
                setSuccess(false)
              }}
            >
              Барлығын қосу
            </button>

            <button
              className="bin-secondary"
              onClick={() => {
                setBits(previous =>
                  previous.map(bit => 1 - bit)
                )
                setFeedback('')
                setSuccess(false)
              }}
            >
              Биттерді инверсиялау
            </button>

            <button
              className="bin-secondary"
              onClick={resetBits}
            >
              Тазалау
            </button>

          </div>

        )}

        {feedback && (

          <div
            role="status"
            className={`bin-feedback ${
              success ? 'correct' : 'wrong'
            }`}
          >
            <span>
              {success ? '✓ SYSTEM OK' : '! SYSTEM MESSAGE'}
            </span>

            <p>{feedback}</p>
          </div>

        )}

      </section>

      {mode === 'practice' && (

        <section className="bin-panel bin-converter">

          <h2>🔄 Санау жүйелерінің конвертері</h2>

          <p>
            0–255 аралығындағы бүтін санды енгізіп,
            оның екілік кодын зертте.
          </p>

          <form
            className="bin-form"
            onSubmit={event => {
              event.preventDefault()
              convertDecimal()
            }}
          >

            <input
              type="number"
              min="0"
              max="255"
              step="1"
              value={decimalInput}
              placeholder="Ондық сан"
              aria-label="Ондық сан"
              onChange={event =>
                setDecimalInput(event.target.value)
              }
            />

            <button
              className="bin-primary"
              type="submit"
            >
              Түрлендіру
            </button>

          </form>

        </section>

      )}

      <section className="bin-panel bin-reference">

        <h2>📋 Разрядтық салмақтар кестесі</h2>

        <div className="bin-table-wrap">

          <table>

            <thead>
              <tr>
                <th>Разряд</th>
                <th>Дәреже</th>
                <th>Салмақ</th>
                <th>Бит</th>
                <th>Мәні</th>
              </tr>
            </thead>

            <tbody>

              {weights.map((weight, index) => (

                <tr key={index}>

                  <td>{7 - index}</td>

                  <td>
                    2<sup>{7 - index}</sup>
                  </td>

                  <td>{weight}</td>

                  <td>{bits[index]}</td>

                  <td>{bits[index] * weight}</td>

                </tr>

              ))}

            </tbody>

            <tfoot>

              <tr>
                <td colSpan={4}>Жалпы мән</td>
                <td>{decimal}</td>
              </tr>

            </tfoot>

          </table>

        </div>

      </section>

      <section className="bin-panel bin-results">

        <h2>📊 Оқу нәтижелері</h2>

        <div className="bin-result-grid">

          <div>
            <span>Ашылған құлыптар</span>
            <strong>{completed.length}/7</strong>
          </div>

          <div>
            <span>Осы сессиядағы әрекеттер</span>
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

        <div className="bin-progress">

          <div
            style={{
              width: `${completed.length / 7 * 100}%`,
            }}
          />

        </div>

        <p>
          Жалпы прогресс:
          {' '}{Math.round(completed.length / 7 * 100)}%
        </p>

        {completed.length === missions.length && (

          <div className="bin-victory">

            <div>🏅</div>

            <h2>Екілік код шебері!</h2>

            <p>
              Барлық цифрлық құлыптарды ашып,
              екілік санау жүйесін меңгердің!
            </p>

            <strong>210 XP</strong>

          </div>

        )}

      </section>

    </div>
  )
}
