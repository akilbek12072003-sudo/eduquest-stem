
import { useState, useEffect } from 'react'
import './Multiplication.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

type Level = 'easy' | 'medium' | 'hard'
type Status = 'ready' | 'playing' | 'won' | 'lost'

const levels = [
  {
    id: 'easy' as Level,
    name: 'Жеңіл',
    description: '2–5 сандары',
    min: 2,
    max: 5,
  },
  {
    id: 'medium' as Level,
    name: 'Орташа',
    description: '2–9 сандары',
    min: 2,
    max: 9,
  },
  {
    id: 'hard' as Level,
    name: 'Күрделі',
    description: '6–12 сандары',
    min: 6,
    max: 12,
  },
]

function random(min: number, max: number) {
  return Math.floor(
    Math.random() * (max - min + 1)
  ) + min
}

function createQuestion(level: Level) {
  const config = levels.find(
    item => item.id === level
  )!

  const a = random(config.min, config.max)
  const b = random(config.min, config.max)
  const answer = a * b

  const options = new Set<number>([answer])

  while (options.size < 4) {
    const wrong = answer + random(-12, 12)

    if (wrong > 0 && wrong !== answer) {
      options.add(wrong)
    }
  }

  const shuffled = [...options]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = random(0, i)

    ;[shuffled[i], shuffled[j]] = [
      shuffled[j],
      shuffled[i],
    ]
  }

  return {
    a,
    b,
    answer,
    options: shuffled,
  }
}

function readCompleted(): Level[] {
  try {
    const data = JSON.parse(
      localStorage.getItem('multiplication-completed') || '[]'
    )

    return Array.isArray(data)
      ? data.filter((id: Level) =>
          levels.some(level => level.id === id)
        )
      : []
  } catch {
    return []
  }
}

function playSound(correct: boolean) {
  try {
    const audio = new AudioContext()
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()

    oscillator.connect(gain)
    gain.connect(audio.destination)

    oscillator.type = correct ? 'sine' : 'triangle'

    oscillator.frequency.setValueAtTime(
      correct ? 600 : 180,
      audio.currentTime
    )

    oscillator.frequency.exponentialRampToValueAtTime(
      correct ? 1000 : 90,
      audio.currentTime + 0.2
    )

    gain.gain.setValueAtTime(
      0.08,
      audio.currentTime
    )

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audio.currentTime + 0.3
    )

    oscillator.start()
    oscillator.stop(audio.currentTime + 0.3)

    oscillator.onended = () => {
      void audio.close()
    }
  } catch {
    // Дыбыс қолжетімсіз болса, ойын жалғасады.
  }
}

export default function Multiplication({
  onBack,
  onEarnXP,
}: Props) {

  const [level, setLevel] = useState<Level>('easy')

  const [status, setStatus] =
    useState<Status>('ready')

  const [question, setQuestion] = useState(
    () => createQuestion('easy')
  )

  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [time, setTime] = useState(60)
  const [attempts, setAttempts] = useState(0)
  const [feedback, setFeedback] = useState('')
  const [sound, setSound] = useState(true)
  const [position, setPosition] = useState(0)
  const [lastCorrect, setLastCorrect] = useState(true)

  const [completed, setCompleted] =
    useState<Level[]>(readCompleted)

  const [best, setBest] = useState(() =>
    Number(
      localStorage.getItem('multiplication-best')
    ) || 0
  )

  useEffect(() => {
    if (status !== 'playing') return

    const interval = window.setInterval(() => {
      setTime(previous => Math.max(0, previous - 1))
    }, 1000)

    return () => window.clearInterval(interval)
  }, [status])

  useEffect(() => {
    if (time === 0 && status === 'playing') {
      setStatus('lost')
      setFeedback('Уақыт аяқталды!')
    }
  }, [time, status])

  function startGame(nextLevel: Level = level) {
    setLevel(nextLevel)
    setQuestion(createQuestion(nextLevel))
    setScore(0)
    setLives(3)
    setTime(60)
    setAttempts(0)
    setFeedback('')
    setPosition(0)
    setStatus('playing')
  }

  function chooseAnswer(value: number) {
    if (status !== 'playing' || time === 0) return

    setAttempts(previous => previous + 1)

    const correct = value === question.answer

    setLastCorrect(correct)

    if (sound) {
      playSound(correct)
    }

    if (correct) {
      const nextScore = score + 1

      setScore(nextScore)

      setPosition(previous =>
        previous === 0
          ? 65
          : previous === 65
            ? -65
            : 0
      )

      setFeedback(
        '🚀 Дұрыс! Астероидтан сәтті өттің!'
      )

      if (nextScore > best) {
        setBest(nextScore)

        localStorage.setItem(
          'multiplication-best',
          String(nextScore)
        )
      }

      if (nextScore === 10) {
        setStatus('won')

        if (!completed.includes(level)) {
          const updated = [...completed, level]

          setCompleted(updated)

          localStorage.setItem(
            'multiplication-completed',
            JSON.stringify(updated)
          )

          onEarnXP(100)

          setFeedback(
            '🎉 Миссия орындалды! +100 XP'
          )
        } else {
          setFeedback(
            '🎉 Миссия сәтті қайталанды!'
          )
        }

        return
      }

    } else {
      const remaining = lives - 1

      setLives(remaining)

      setFeedback(
        `Қате! ${question.a} × ${question.b} = ${question.answer}`
      )

      if (remaining === 0) {
        setStatus('lost')
        return
      }
    }

    setQuestion(createQuestion(level))
  }

  const accuracy = attempts > 0
    ? Math.round(score / attempts * 100)
    : 0

  return (
    <div className="mult-page">

      <div className="mult-topbar">

        <button
          className="mult-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="mult-top-actions">

          <button
            className="mult-secondary"
            onClick={() => setSound(!sound)}
            aria-label="Дыбысты басқару"
          >
            {sound ? '🔊' : '🔇'}
          </button>

          <div className="mult-xp">
            🏆 {completed.length * 100} XP
          </div>

        </div>

      </div>

      <header className="mult-heading">

        <span>
          МАТЕМАТИКА · ҒАРЫШ САЯХАТЫ
        </span>

        <h1>🚀 Ғарыш миссиясы</h1>

        <p>
          Көбейту кестесін меңгер,
          астероидтардан өт және
          ғарышты бағындыр!
        </p>

      </header>

      <section className="mult-panel">

        <h2>📚 Көбейту дегеніміз не?</h2>

        <p>
          Көбейту — бірдей қосылғыштарды
          бірнеше рет қосу амалы.
        </p>

        <div className="mult-theory">

          <div className="mult-stars-example">

            {Array.from({ length: 3 }, (_, row) => (
              <div key={row}>
                ⭐ ⭐ ⭐ ⭐
              </div>
            ))}

          </div>

          <div>
            <strong>3 × 4 = 12</strong>

            <p>4 + 4 + 4 = 12</p>

            <p>
              3 топтың әрқайсысында 4 жұлдыз бар.
            </p>
          </div>

        </div>

      </section>

      <h2 className="mult-section-title">
        🎯 Қиындық деңгейін таңда
      </h2>

      <div className="mult-levels">

        {levels.map(item => (

          <button
            key={item.id}
            disabled={status === 'playing'}
            className={`mult-level ${
              level === item.id ? 'active' : ''
            }`}
            onClick={() => {
              setLevel(item.id)
              setStatus('ready')
              setFeedback('')
            }}
          >

            <span>
              {item.id === 'easy'
                ? '🌍'
                : item.id === 'medium'
                  ? '🪐'
                  : '🌌'}
            </span>

            <h3>{item.name}</h3>

            <p>{item.description}</p>

            <small>
              {completed.includes(item.id)
                ? '✓ Орындалды'
                : '🏆 100 XP'}
            </small>

          </button>

        ))}

      </div>

      <div className="mult-stats">

        <div>
          <span>Өмір саны</span>
          <strong className="mult-hearts">
            {'❤️'.repeat(lives)}
            {'🖤'.repeat(3 - lives)}
          </strong>
        </div>

        <div>
          <span>Қалған уақыт</span>

          <strong className={time <= 10 ? 'danger' : ''}>
            ⏱ {time} с
          </strong>
        </div>

        <div>
          <span>Дұрыс жауап</span>
          <strong>{score}/10</strong>
        </div>

        <div>
          <span>Жеке рекорд</span>
          <strong>{best}/10</strong>
        </div>

      </div>

      <div className="mult-timer">

        <div
          style={{
            width: `${time / 60 * 100}%`,
            background: time <= 10
              ? '#ef4444'
              : '#34d399',
          }}
        />

      </div>

      <div className="mult-layout">

        <section className="mult-panel">

          <h2>🌌 Ғарыш кеңістігі</h2>

          <div className={`mult-space ${
            status === 'playing' ? 'running' : ''
          }`}>

            {Array.from({ length: 70 }, (_, i) => (
              <span
                key={i}
                className="mult-star"
                style={{
                  left: `${(i * 73 + 11) % 100}%`,
                  top: `${(i * 43 + 17) % 100}%`,
                  animationDelay: `${i % 7 * 0.3}s`,
                  opacity: 0.3 + i % 5 * 0.14,
                }}
              />
            ))}

            <div className="mult-planet">
              🪐
            </div>

            {[0, 1, 2, 3].map(i => (
              <div
                key={i}
                className="mult-asteroid"
                style={{
                  left: `${12 + i * 24}%`,
                  top: `${20 + i % 2 * 12}%`,
                  animationDelay: `${i * -1.1}s`,
                }}
              >
                🪨
              </div>
            ))}

            <div
              className="mult-rocket"
              style={{
                transform: `translateX(${position}px)`,
              }}
            >
              <svg viewBox="0 0 100 160">

                <path
                  className="mult-flame"
                  d="M38 105 L50 155 L62 105 Z"
                  fill="#f59e0b"
                />

                <path
                  d="M50 5 Q15 40 32 105
                     L68 105 Q85 40 50 5"
                  fill="#e2e8f0"
                  stroke="#a5b4fc"
                  strokeWidth="3"
                />

                <path
                  d="M32 70 L12 120 L34 103
                     M68 70 L88 120 L66 103"
                  fill="#6366f1"
                />

                <circle
                  cx="50"
                  cy="52"
                  r="15"
                  fill="#38bdf8"
                  stroke="#334155"
                  strokeWidth="4"
                />

                <rect
                  x="37"
                  y="101"
                  width="26"
                  height="13"
                  rx="3"
                  fill="#64748b"
                />

              </svg>
            </div>

            <div className="mult-distance">
              📡 {score * 100} км
            </div>

          </div>

          <div className="mult-progress">

            <div
              style={{
                width: `${score * 10}%`,
              }}
            />

          </div>

          <p className="mult-muted">
            Миссия прогресі: {score * 10}%
          </p>

        </section>

        <section className="mult-panel mult-task">

          <h2>🧠 Басқару орталығы</h2>

          {status === 'ready' && (
            <div className="mult-ready">

              <div>👨‍🚀</div>

              <h2>Капитан, дайынсың ба?</h2>

              <p>
                60 секунд ішінде 10 есепті
                дұрыс шығар. Сенде 3 өмір бар.
              </p>

              <button
                className="mult-primary"
                onClick={() => startGame()}
              >
                🚀 Миссияны бастау
              </button>

            </div>
          )}

          {status === 'playing' && (
            <>

              <p className="mult-muted">
                Астероидтан өту үшін
                дұрыс жауапты таңда!
              </p>

              <div className="mult-question">
                {question.a} × {question.b} = ?
              </div>

              <div className="mult-options">

                {question.options.map(value => (
                  <button
                    key={value}
                    onClick={() => chooseAnswer(value)}
                    disabled={time === 0}
                  >
                    {value}
                  </button>
                ))}

              </div>

              <div className="mult-accuracy">
                Жауап дәлдігі: {accuracy}%
              </div>

            </>
          )}

          {status === 'won' && (
            <div className="mult-result won">

              <div>🏅</div>

              <h2>Миссия орындалды!</h2>

              <p>
                Сен ғарыштық саяхатты
                сәтті аяқтадың!
              </p>

              <strong>
                10/10 дұрыс жауап
              </strong>

              <p>Жауап дәлдігі: {accuracy}%</p>

              <button
                className="mult-primary"
                onClick={() => startGame()}
              >
                ↻ Қайта ойнау
              </button>

            </div>
          )}

          {status === 'lost' && (
            <div className="mult-result lost">

              <div>💥</div>

              <h2>Миссия аяқталды</h2>

              <p>
                {lives === 0
                  ? 'Ғарыш кемесінің өмірі таусылды.'
                  : 'Берілген уақыт аяқталды.'}
              </p>

              <strong>
                Нәтиже: {score}/10
              </strong>

              <p>
                Қателеріңді талдап,
                қайтадан байқап көр!
              </p>

              <button
                className="mult-primary"
                onClick={() => startGame()}
              >
                ↻ Қайта бастау
              </button>

            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`mult-feedback ${
                lastCorrect && status !== 'lost'
                  ? 'correct'
                  : 'wrong'
              }`}
            >
              {feedback}
            </div>
          )}

        </section>

      </div>

      <section className="mult-panel mult-table-panel">

        <h2>📖 Көбейту кестесі</h2>

        <p className="mult-muted">
          Миссия алдында көбейту кестесін қайтала.
        </p>

        <div className="mult-table-wrap">

          <table>

            <thead>
              <tr>
                <th>×</th>

                {Array.from(
                  { length: 12 },
                  (_, i) => i + 1
                ).map(n => (
                  <th key={n}>{n}</th>
                ))}

              </tr>
            </thead>

            <tbody>

              {Array.from(
                { length: 12 },
                (_, i) => i + 1
              ).map(a => (

                <tr key={a}>

                  <th>{a}</th>

                  {Array.from(
                    { length: 12 },
                    (_, i) => i + 1
                  ).map(b => (
                    <td
                      key={b}
                      className={a === b ? 'square' : ''}
                    >
                      {a * b}
                    </td>
                  ))}

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      </section>

      <section className="mult-panel mult-achievements">

        <h2>🏆 Ғарыштық жетістіктер</h2>

        {levels.map(item => (
          <div
            key={item.id}
            className={`mult-achievement ${
              completed.includes(item.id)
                ? 'completed'
                : ''
            }`}
          >

            <span>
              {completed.includes(item.id) ? '🏅' : '🔒'}
            </span>

            <div>
              <h3>{item.name} деңгей</h3>

              <p>
                {completed.includes(item.id)
                  ? 'Миссия орындалды'
                  : '10 есепті дұрыс орында'}
              </p>
            </div>

            <strong>100 XP</strong>

          </div>
        ))}

        {completed.length === 3 && (
          <div className="mult-grand-prize">

            <div>🏆</div>

            <h2>Галактика чемпионы!</h2>

            <p>
              Барлық қиындық деңгейін
              сәтті аяқтадың!
            </p>

            <strong>300 XP</strong>

          </div>
        )}

      </section>

    </div>
  )
}
