
import { useState, useEffect, useRef } from 'react'
import './Probability.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

type Mode = 'dice' | 'coin'

interface Experiment {
  counts: number[]
  last: number
}

const diceFaces = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅']

const missions = [
  {
    id: 1,
    title: 'Алғашқы зерттеу',
    description: 'Кубикті кемінде 10 рет лақтыр.',
    xp: 50,
  },
  {
    id: 2,
    title: 'Үлкен тәжірибе',
    description: 'Тиынды кемінде 100 рет лақтыр.',
    xp: 50,
  },
  {
    id: 3,
    title: 'Ықтималдық зерттеушісі',
    description: '1000 тәжірибе жүргізіп, дұрыс қорытынды жаса.',
    xp: 50,
  },
]

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

function totalOf(experiment: Experiment) {
  return experiment.counts.reduce((sum, n) => sum + n, 0)
}

export default function Probability({
  onBack,
  onEarnXP,
}: Props) {
  const [mode, setMode] = useState<Mode>('dice')

  const [dice, setDice] = useState<Experiment>(() =>
    readStorage('probability-dice', {
      counts: [0, 0, 0, 0, 0, 0],
      last: 0,
    })
  )

  const [coin, setCoin] = useState<Experiment>(() =>
    readStorage('probability-coin', {
      counts: [0, 0],
      last: 0,
    })
  )

  const [completed, setCompleted] = useState<number[]>(() =>
    readStorage('probability-completed', [])
  )

  const [rolling, setRolling] = useState(false)
  const [prediction, setPrediction] = useState('')
  const [predictionResult, setPredictionResult] = useState('')
  const [conclusion, setConclusion] = useState('')
  const [feedback, setFeedback] = useState('')
  const [missionMessage, setMissionMessage] = useState('')

  const timer = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current)
      }
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(
      'probability-dice',
      JSON.stringify(dice)
    )
  }, [dice])

  useEffect(() => {
    localStorage.setItem(
      'probability-coin',
      JSON.stringify(coin)
    )
  }, [coin])

  const experiment = mode === 'dice' ? dice : coin
  const outcomes = mode === 'dice' ? 6 : 2
  const total = totalOf(experiment)
  const theoretical = 100 / outcomes

  const labels = mode === 'dice'
    ? ['1', '2', '3', '4', '5', '6']
    : ['Сан', 'Елтаңба']

  const allExperiments = totalOf(dice) + totalOf(coin)

  const maxDeviation = total > 0
    ? Math.max(
        ...experiment.counts.map(count =>
          Math.abs(count / total * 100 - theoretical)
        )
      )
    : 0

  function switchMode(nextMode: Mode) {
    if (rolling) return

    setMode(nextMode)
    setPrediction('')
    setPredictionResult('')
  }

  function roll(times: number) {
    if (rolling) return

    setRolling(true)
    setPredictionResult('')

    timer.current = window.setTimeout(() => {
      const counts = [...experiment.counts]
      let last = 0

      for (let i = 0; i < times; i++) {
        last = Math.floor(Math.random() * outcomes)
        counts[last]++
      }

      const updated = { counts, last }

      if (mode === 'dice') {
        setDice(updated)
      } else {
        setCoin(updated)
      }

      if (times === 1 && prediction !== '') {
        setPredictionResult(
          Number(prediction) === last
            ? '🎉 Болжамың сәйкес келді!'
            : 'Нәтиже болжамыңа сәйкес келмеді. Бұл — кездейсоқ оқиға!'
        )
      }

      setRolling(false)
      timer.current = null
    }, times === 1 ? 650 : 350)
  }

  function checkMission(id: number) {
    if (completed.includes(id)) return

    let valid = false

    if (id === 1) {
      valid = totalOf(dice) >= 10
    }

    if (id === 2) {
      valid = totalOf(coin) >= 100
    }

    if (id === 3) {
      valid =
        Math.max(totalOf(dice), totalOf(coin)) >= 1000 &&
        conclusion === 'correct'
    }

    if (!valid) {
      setMissionMessage(
        'Миссияның барлық шарттарын орындап көр.'
      )
      return
    }

    const updated = [...completed, id]

    setCompleted(updated)

    localStorage.setItem(
      'probability-completed',
      JSON.stringify(updated)
    )

    onEarnXP(50)

    setMissionMessage(
      '🎉 Миссия орындалды! +50 XP'
    )
  }

  function checkConclusion() {
    if (conclusion === '') {
      setFeedback('Алдымен жауапты таңда.')
      return
    }

    if (conclusion === 'correct') {
      setFeedback(
        '✓ Дұрыс! Тәжірибе саны артқан сайын салыстырмалы жиілік теориялық ықтималдыққа жақындау үрдісін көрсетеді.'
      )
    } else {
      setFeedback(
        'Қайта ойланып көр. Көп тәжірибе жүргізіп, диаграмманы бақыла.'
      )
    }
  }

  function resetExperiment() {
    if (rolling) return

    if (mode === 'dice') {
      setDice({
        counts: [0, 0, 0, 0, 0, 0],
        last: 0,
      })
    } else {
      setCoin({
        counts: [0, 0],
        last: 0,
      })
    }

    setPrediction('')
    setPredictionResult('')
    setConclusion('')
    setFeedback('')
    setMissionMessage('')
  }

  return (
    <div className="prob-page">

      <div className="prob-topbar">
        <button
          className="prob-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="prob-xp">
          🏆 {completed.length * 50} XP
        </div>
      </div>

      <div className="prob-heading">
        <span>МАТЕМАТИКА · ВИРТУАЛДЫ ЗЕРТХАНА</span>

        <h1>🎲 Ықтималдық әлемі</h1>

        <p>
          Кездейсоқ оқиғаларды зертте, болжам жаса
          және ықтималдық заңдылықтарын аш!
        </p>
      </div>

      <section className="prob-panel prob-theory">

        <h2>📚 Ықтималдық дегеніміз не?</h2>

        <p>
          Ықтималдық — белгілі бір оқиғаның
          орын алу мүмкіндігін сипаттайтын шама.
        </p>

        <div className="prob-formulas">

          <div>
            <span>Теориялық ықтималдық</span>
            <strong>P(A) = m / n</strong>
            <p>
              m — қолайлы нәтижелер саны,
              n — тең мүмкіндікті нәтижелер саны.
            </p>
          </div>

          <div>
            <span>Тәжірибелік ықтималдық</span>
            <strong>P(A) ≈ k / N</strong>
            <p>
              k — оқиғаның орындалу саны,
              N — барлық тәжірибе саны.
            </p>
          </div>

        </div>

      </section>

      <div className="prob-tabs">

        <button
          disabled={rolling}
          className={mode === 'dice' ? 'active' : ''}
          onClick={() => switchMode('dice')}
        >
          🎲 Кубик зертханасы
        </button>

        <button
          disabled={rolling}
          className={mode === 'coin' ? 'active' : ''}
          onClick={() => switchMode('coin')}
        >
          🪙 Тиын зертханасы
        </button>

      </div>

      <div className="prob-stats">

        <div>
          <span>Тәжірибе саны</span>
          <strong>{total.toLocaleString()}</strong>
        </div>

        <div>
          <span>Мүмкін нәтижелер</span>
          <strong>{outcomes}</strong>
        </div>

        <div>
          <span>Теориялық ықтималдық</span>
          <strong>{theoretical.toFixed(2)}%</strong>
        </div>

        <div>
          <span>Барлық тәжірибе</span>
          <strong>{allExperiments.toLocaleString()}</strong>
        </div>

      </div>

      <div className="prob-layout">

        <section className="prob-panel">

          <h2>🔬 Тәжірибе алаңы</h2>

          <div className="prob-prediction">

            <label htmlFor="prob-prediction">
              Келесі нәтиже қандай болады деп ойлайсың?
            </label>

            <select
              id="prob-prediction"
              value={prediction}
              disabled={rolling}
              onChange={e => setPrediction(e.target.value)}
            >
              <option value="">Болжам жаса</option>

              {labels.map((label, index) => (
                <option key={index} value={index}>
                  {label}
                </option>
              ))}
            </select>

          </div>

          <div className="prob-stage">

            {mode === 'dice' ? (
              <div
                className={`prob-dice ${rolling ? 'rolling' : ''}`}
              >
                {diceFaces[experiment.last]}
              </div>
            ) : (
              <div
                className={`prob-coin ${rolling ? 'flipping' : ''}`}
              >
                {experiment.last === 0 ? '100 ₸' : 'ҚР'}
              </div>
            )}

            <h3>
              {rolling
                ? 'Тәжірибе жүргізілуде...'
                : total === 0
                  ? 'Тәжірибені баста!'
                  : `Нәтиже: ${labels[experiment.last]}`}
            </h3>

          </div>

          <button
            className="prob-primary"
            disabled={rolling}
            onClick={() => roll(1)}
          >
            {mode === 'dice'
              ? '🎲 Кубикті лақтыру'
              : '🪙 Тиынды лақтыру'}
          </button>

          <div className="prob-batch">

            {[10, 100, 1000].map(times => (
              <button
                key={times}
                disabled={rolling}
                className="prob-secondary"
                onClick={() => roll(times)}
              >
                {times} рет
              </button>
            ))}

          </div>

          {predictionResult && (
            <div className="prob-feedback" role="status">
              {predictionResult}
            </div>
          )}

          <button
            className="prob-reset"
            disabled={rolling}
            onClick={resetExperiment}
          >
            ↻ Тәжірибені қайта бастау
          </button>

        </section>

        <section className="prob-panel">

          <h2>📊 Ықтималдық диаграммасы</h2>

          <p className="prob-muted">
            Тәжірибелік және теориялық нәтижелерді салыстыр.
          </p>

          <div className="prob-chart">

            <svg viewBox="0 0 600 330" role="img"
              aria-label="Ықтималдық диаграммасы">

              {[0, 25, 50, 75, 100].map(value => {
                const y = 280 - value * 2.4

                return (
                  <g key={value}>
                    <line
                      x1="55"
                      y1={y}
                      x2="580"
                      y2={y}
                      stroke="#334155"
                    />

                    <text
                      x="45"
                      y={y + 5}
                      textAnchor="end"
                      fill="#94a3b8"
                      fontSize="13"
                    >
                      {value}%
                    </text>
                  </g>
                )
              })}

              {experiment.counts.map((count, index) => {
                const percent =
                  total > 0 ? count / total * 100 : 0

                const slot = 525 / outcomes
                const width = slot * 0.58
                const x = 55 + index * slot + (slot - width) / 2

                return (
                  <g key={index}>

                    <rect
                      x={x}
                      y={280 - percent * 2.4}
                      width={width}
                      height={percent * 2.4}
                      rx="5"
                      fill="#818cf8"
                      className="prob-bar"
                    />

                    <text
                      x={x + width / 2}
                      y={270 - percent * 2.4}
                      fill="#c7d2fe"
                      fontSize="12"
                      textAnchor="middle"
                    >
                      {percent.toFixed(1)}%
                    </text>

                    <text
                      x={x + width / 2}
                      y="305"
                      textAnchor="middle"
                      fill="#cbd5e1"
                      fontSize="15"
                    >
                      {labels[index]}
                    </text>

                  </g>
                )
              })}

              <line
                x1="55"
                x2="580"
                y1={280 - theoretical * 2.4}
                y2={280 - theoretical * 2.4}
                stroke="#34d399"
                strokeWidth="3"
                strokeDasharray="8 6"
              />

            </svg>

          </div>

          <div className="prob-legend">
            <span>
              <i className="prob-purple" />
              Тәжірибелік
            </span>

            <span>
              <i className="prob-green" />
              Теориялық
            </span>
          </div>

          <div className="prob-deviation">

            <span>Ең үлкен ауытқу</span>

            <strong>
              {total > 0
                ? `${maxDeviation.toFixed(2)} п.т.`
                : '—'}
            </strong>

            <p>
              Тәжірибелік және теориялық ықтималдықтың
              пайыздық тармақпен өлшенген айырмасы.
            </p>

          </div>

        </section>

      </div>

      <section className="prob-panel prob-results">

        <h2>📋 Тәжірибе нәтижелері</h2>

        <div className="prob-table-wrap">

          <table>

            <thead>
              <tr>
                <th>Нәтиже</th>
                <th>Жиілік</th>
                <th>Тәжірибелік</th>
                <th>Теориялық</th>
              </tr>
            </thead>

            <tbody>

              {experiment.counts.map((count, index) => (
                <tr key={index}>

                  <td>
                    {mode === 'dice'
                      ? `${diceFaces[index]} ${index + 1}`
                      : labels[index]}
                  </td>

                  <td>{count}</td>

                  <td>
                    {total > 0
                      ? `${(count / total * 100).toFixed(2)}%`
                      : '—'}
                  </td>

                  <td>{theoretical.toFixed(2)}%</td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </section>

      <section className="prob-panel prob-conclusion">

        <h2>🧠 Зерттеу қорытындысы</h2>

        <p>
          Тәжірибе саны көбейген сайын тәжірибелік
          ықтималдық қалай өзгереді?
        </p>

        {[
          {
            id: 'wrong1',
            text: 'Әрқашан нөлге тең болады.',
          },
          {
            id: 'correct',
            text: 'Теориялық ықтималдыққа жақындау үрдісін көрсетеді.',
          },
          {
            id: 'wrong2',
            text: 'Әрқашан 100%-ға тең болады.',
          },
        ].map(option => (
          <label
            key={option.id}
            className={`prob-option ${
              conclusion === option.id ? 'selected' : ''
            }`}
          >
            <input
              type="radio"
              name="prob-conclusion"
              value={option.id}
              checked={conclusion === option.id}
              onChange={() => {
                setConclusion(option.id)
                setFeedback('')
              }}
            />

            {option.text}

          </label>
        ))}

        <button
          className="prob-primary"
          onClick={checkConclusion}
        >
          Жауапты тексеру
        </button>

        {feedback && (
          <div className={`prob-feedback ${
            conclusion === 'correct' ? 'correct' : 'wrong'
          }`} role="status">
            {feedback}
          </div>
        )}

      </section>

      <section className="prob-panel prob-missions">

        <h2>🎯 Зерттеу миссиялары</h2>

        <div className="prob-progress">
          <div
            style={{
              width: `${completed.length / 3 * 100}%`,
            }}
          />
        </div>

        <p className="prob-muted">
          {completed.length}/3 миссия орындалды
        </p>

        {missions.map(mission => (
          <div
            key={mission.id}
            className={`prob-mission ${
              completed.includes(mission.id)
                ? 'completed'
                : ''
            }`}
          >

            <div className="prob-mission-icon">
              {completed.includes(mission.id) ? '✓' : mission.id}
            </div>

            <div className="prob-mission-info">
              <h3>{mission.title}</h3>
              <p>{mission.description}</p>
              <span>🏆 {mission.xp} XP</span>
            </div>

            <button
              className="prob-secondary"
              disabled={completed.includes(mission.id)}
              onClick={() => checkMission(mission.id)}
            >
              {completed.includes(mission.id)
                ? 'Орындалды'
                : 'Тексеру'}
            </button>

          </div>
        ))}

        {missionMessage && (
          <div className="prob-feedback" role="status">
            {missionMessage}
          </div>
        )}

        {completed.length === 3 && (
          <div className="prob-victory">
            <div>🏅</div>
            <h2>Ықтималдық шебері!</h2>
            <p>Барлық зерттеу миссияларын орындадың!</p>
            <strong>150 XP</strong>
          </div>
        )}

      </section>

    </div>
  )
}
