
import { useEffect, useState } from 'react'
import './Algorithm.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

type Action = 'F' | 'L' | 'R'

interface Command {
  action: Action
  repeat: number
}

interface Robot {
  position: number
  direction: number
}

const levels = [
  {
    name: 'Алғашқы қадам',
    description: 'Сызықтық алгоритм құрастыр.',
    size: 5,
    start: 20,
    goal: 4,
    walls: [6, 7, 8, 11, 13, 16, 17, 18],
    reward: 50,
    hint: 'Алдымен жоғары, содан кейін оңға жүр.',
  },
  {
    name: 'Кедергілер әлемі',
    description: 'Бұрылу командаларын дұрыс қолдан.',
    size: 7,
    start: 42,
    goal: 6,
    walls: [
      8, 9, 10, 12, 15, 17, 19,
      22, 24, 26, 29, 31, 33, 36, 37, 38,
    ],
    reward: 75,
    hint: 'Лабиринттің сол жақ шетімен жоғары көтеріл.',
  },
  {
    name: 'Циклдер шебері',
    description: 'Қайталау циклін қолданып, мақсатқа жет.',
    size: 8,
    start: 56,
    goal: 7,
    walls: [
      1, 2, 3, 4, 5, 6,
      17, 18, 19, 20, 21, 22,
      33, 34, 35, 36, 37, 38,
      49, 50, 51, 52, 53, 54,
    ],
    reward: 100,
    hint: 'Оң жақ шетке жетіп, жоғары көтеріл. Қайталау командасын пайдалан.',
  },
]

const actionNames: Record<Action, string> = {
  F: 'Алға жүру',
  L: 'Солға бұрылу',
  R: 'Оңға бұрылу',
}

const actionIcons: Record<Action, string> = {
  F: '↑',
  L: '↶',
  R: '↷',
}

const directions = ['↑', '→', '↓', '←']

function readCompleted(): number[] {
  try {
    const data = JSON.parse(
      localStorage.getItem('algorithm-completed') || '[]'
    )

    return Array.isArray(data)
      ? [...new Set<number>(
          data.filter(
            (n: number) =>
              Number.isInteger(n) &&
              n >= 0 &&
              n < levels.length
          )
        )]
      : []
  } catch {
    return []
  }
}

function moveRobot(
  robot: Robot,
  action: Action,
  level: typeof levels[number]
): Robot | null {
  if (action === 'L') {
    return {
      ...robot,
      direction: (robot.direction + 3) % 4,
    }
  }

  if (action === 'R') {
    return {
      ...robot,
      direction: (robot.direction + 1) % 4,
    }
  }

  const x = robot.position % level.size
  const y = Math.floor(robot.position / level.size)

  const dx = [0, 1, 0, -1][robot.direction]
  const dy = [-1, 0, 1, 0][robot.direction]

  const nx = x + dx
  const ny = y + dy

  if (
    nx < 0 ||
    ny < 0 ||
    nx >= level.size ||
    ny >= level.size
  ) {
    return null
  }

  const next = ny * level.size + nx

  if (level.walls.includes(next)) {
    return null
  }

  return {
    position: next,
    direction: robot.direction,
  }
}

export default function Algorithm({
  onBack,
  onEarnXP,
}: Props) {
  const [levelIndex, setLevelIndex] = useState(0)

  const level = levels[levelIndex]

  const [robot, setRobot] = useState<Robot>({
    position: levels[0].start,
    direction: 0,
  })

  const [commands, setCommands] =
    useState<Command[]>([])

  const [repeat, setRepeat] = useState(1)
  const [speed, setSpeed] = useState(500)
  const [running, setRunning] = useState(false)
  const [cursor, setCursor] = useState(0)
  const [won, setWon] = useState(false)
  const [blocked, setBlocked] = useState(false)
  const [feedback, setFeedback] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const [trail, setTrail] = useState<number[]>([
    levels[0].start,
  ])

  const [completed, setCompleted] =
    useState<number[]>(readCompleted)

  const expanded = commands.flatMap(command =>
    Array.from(
      { length: command.repeat },
      () => command.action
    )
  )

  const totalXP = completed.reduce(
    (sum, index) => sum + levels[index].reward,
    0
  )

  function resetRobot(index = levelIndex) {
    setRunning(false)

    setRobot({
      position: levels[index].start,
      direction: 0,
    })

    setTrail([levels[index].start])
    setCursor(0)
    setWon(false)
    setBlocked(false)
    setFeedback('')
  }

  function selectLevel(index: number) {
    setLevelIndex(index)
    setCommands([])
    setRepeat(1)
    setAttempts(0)
    setShowHint(false)
    resetRobot(index)
  }

  function addCommand(action: Action) {
    if (running || commands.length >= 50) return

    setCommands(previous => [
      ...previous,
      { action, repeat },
    ])

    resetRobot()
  }

  function removeCommand(index: number) {
    if (running) return

    setCommands(previous =>
      previous.filter((_, i) => i !== index)
    )

    resetRobot()
  }

  function clearCommands() {
    setCommands([])
    resetRobot()
  }

  function finishMission() {
    setRunning(false)
    setWon(true)

    const hasLoop = commands.some(
      command => command.repeat > 1
    )

    if (levelIndex === 2 && !hasLoop) {
      setFeedback(
        'Робот мақсатқа жетті! Бірақ бұл миссияда ' +
        'қайталау циклін қолдану қажет.'
      )
      return
    }

    if (!completed.includes(levelIndex)) {
      const updated = [...completed, levelIndex]

      setCompleted(updated)

      localStorage.setItem(
        'algorithm-completed',
        JSON.stringify(updated)
      )

      onEarnXP(level.reward)

      setFeedback(
        `🎉 Миссия орындалды! +${level.reward} XP`
      )
    } else {
      setFeedback(
        '🎉 Миссия орындалды! XP бұрын алынған.'
      )
    }
  }

  function executeStep() {
    if (won || blocked) {
      setRunning(false)
      return
    }

    if (cursor >= expanded.length) {
      setRunning(false)

      setFeedback(
        'Алгоритм аяқталды. Робот мақсатқа ' +
        'жеткен жоқ. Командаларды толықтыр.'
      )

      return
    }

    const action = expanded[cursor]

    const next = moveRobot(robot, action, level)

    if (!next) {
      setRunning(false)
      setBlocked(true)

      setFeedback(
        `⚠️ ${cursor + 1}-қадамда кедергі бар! ` +
        'Алгоритмді тексеріп, қатені түзет.'
      )

      return
    }

    setRobot(next)
    setCursor(cursor + 1)

    if (action === 'F') {
      setTrail(previous => [
        ...previous,
        next.position,
      ])
    }

    if (next.position === level.goal) {
      finishMission()
      return
    }

    if (cursor + 1 === expanded.length) {
      setRunning(false)

      setFeedback(
        'Алгоритм аяқталды. Мақсатқа жету үшін ' +
        'қосымша командалар қажет.'
      )
    } else {
      setFeedback(
        `${cursor + 1}-қадам: ${actionNames[action]}`
      )
    }
  }

  useEffect(() => {
    if (!running) return

    const timer = window.setTimeout(
      executeStep,
      speed
    )

    return () => window.clearTimeout(timer)
  })

  function startAlgorithm() {
    if (expanded.length === 0 || running) return

    resetRobot()
    setAttempts(previous => previous + 1)
    setRunning(true)
  }

  function stepAlgorithm() {
    if (running || won || blocked) return

    if (cursor === 0) {
      setAttempts(previous => previous + 1)
    }

    executeStep()
  }

  let commandOffset = 0

  return (
    <div className="alg-page">

      <div className="alg-topbar">
        <button
          className="alg-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="alg-xp">
          🏆 {totalXP} XP
        </div>
      </div>

      <div className="alg-heading">
        <span>
          ИНФОРМАТИКА · ROBOTICS LAB
        </span>

        <h1>🤖 Algorithm Maze</h1>

        <h2>Алгоритмдік лабиринт</h2>

        <p>
          Командаларды құрастыр, роботты
          бағдарламала және мақсатқа жеткіз!
        </p>
      </div>

      <section className="alg-panel">

        <h2>📚 Алгоритм дегеніміз не?</h2>

        <p>
          Алгоритм — белгілі бір мақсатқа жету
          үшін орындалатын нақты әрекеттер тізбегі.
        </p>

        <div className="alg-theory-grid">

          <div>
            <strong>↑ → ↑</strong>
            <h3>Сызықтық алгоритм</h3>
            <p>
              Командалар ретімен орындалады.
            </p>
          </div>

          <div>
            <strong>🔁 × 4</strong>
            <h3>Циклдік алгоритм</h3>
            <p>
              Бір әрекет бірнеше рет қайталанады.
            </p>
          </div>

          <div>
            <strong>🐞</strong>
            <h3>Қатені түзету</h3>
            <p>
              Алгоритмдегі қатені тауып,
              командаларды өзгерту.
            </p>
          </div>

        </div>

      </section>

      <section className="alg-level-section">

        <h2>🎯 Миссияны таңда</h2>

        <div className="alg-levels">

          {levels.map((item, index) => (

            <button
              key={index}
              disabled={running}
              className={`alg-level ${
                levelIndex === index ? 'active' : ''
              }`}
              onClick={() => selectLevel(index)}
            >

              <span>МИССИЯ {index + 1}</span>

              <h3>{item.name}</h3>

              <p>{item.description}</p>

              <strong>
                {completed.includes(index)
                  ? '✓ Орындалды'
                  : `🏆 ${item.reward} XP`}
              </strong>

            </button>

          ))}

        </div>

      </section>

      <div className="alg-workspace">

        <section className="alg-panel alg-lab">

          <div className="alg-lab-header">
            <span>● ROBOT SYSTEM ONLINE</span>
            <span>{level.size} × {level.size}</span>
          </div>

          <h2>🧩 Виртуалды лабиринт</h2>

          <div
            className="alg-board"
            style={{
              gridTemplateColumns:
                `repeat(${level.size}, minmax(0, 1fr))`,
            }}
          >

            {Array.from(
              { length: level.size * level.size },
              (_, index) => {

                const isWall =
                  level.walls.includes(index)

                const isRobot =
                  robot.position === index

                const isGoal =
                  level.goal === index

                const visited =
                  trail.includes(index)

                return (
                  <div
                    key={index}
                    className={[
                      'alg-cell',
                      isWall ? 'wall' : '',
                      visited ? 'visited' : '',
                      isGoal ? 'goal' : '',
                      isRobot ? 'robot-cell' : '',
                    ].join(' ')}
                  >

                    {isWall && (
                      <span className="alg-brick">
                        ▦
                      </span>
                    )}

                    {isGoal && !isRobot && '🏁'}

                    {index === level.start &&
                      !isRobot && (
                        <small>START</small>
                      )}

                    {isRobot && (
                      <div className="alg-robot">

                        <span
                          className="alg-direction"
                        >
                          {directions[robot.direction]}
                        </span>

                        <span>🤖</span>

                      </div>
                    )}

                  </div>
                )
              }
            )}

          </div>

          <div className="alg-legend">
            <span>🤖 Робот</span>
            <span>🏁 Мақсат</span>
            <span>▦ Кедергі</span>
            <span>🟩 Жүрген жол</span>
          </div>

          <div className="alg-robot-info">

            <div>
              <span>Координата</span>
              <strong>
                ({robot.position % level.size},
                {' '}
                {Math.floor(
                  robot.position / level.size
                )})
              </strong>
            </div>

            <div>
              <span>Бағыты</span>
              <strong>
                {directions[robot.direction]}
              </strong>
            </div>

            <div>
              <span>Қадам</span>
              <strong>
                {cursor}/{expanded.length}
              </strong>
            </div>

          </div>

          {feedback && (
            <div
              role="status"
              className={`alg-feedback ${
                blocked ? 'error' : ''
              }`}
            >
              {feedback}
            </div>
          )}

        </section>

        <section className="alg-panel alg-editor">

          <h2>💻 Алгоритм редакторы</h2>

          <p>
            Командаларды қажетті ретпен қос.
          </p>

          <div className="alg-repeat">

            <label htmlFor="alg-repeat">
              🔁 Қайталау саны: {repeat}
            </label>

            <input
              id="alg-repeat"
              type="range"
              min="1"
              max="8"
              value={repeat}
              disabled={running}
              onChange={event =>
                setRepeat(Number(event.target.value))
              }
            />

            <small>
              Келесі команда {repeat} рет орындалады.
            </small>

          </div>

          <div className="alg-command-buttons">

            {(['L', 'F', 'R'] as Action[]).map(
              action => (

                <button
                  key={action}
                  disabled={
                    running || commands.length >= 50
                  }
                  onClick={() => addCommand(action)}
                >
                  <strong>
                    {actionIcons[action]}
                  </strong>

                  <span>{actionNames[action]}</span>
                </button>

              )
            )}

          </div>

          <div className="alg-code-header">

            <span>PROGRAM.MAZE</span>

            <span>
              {commands.length} блок
            </span>

          </div>

          <div className="alg-code">

            <div className="alg-code-start">
              BEGIN
            </div>

            {commands.length === 0 && (
              <p className="alg-empty">
                // Командаларды қос
              </p>
            )}

            {commands.map((command, index) => {

              const start = commandOffset

              commandOffset += command.repeat

              const active =
                cursor >= start &&
                cursor < commandOffset &&
                running

              const done =
                cursor >= commandOffset

              return (

                <div
                  key={index}
                  className={`alg-code-line ${
                    active ? 'active' : ''
                  } ${done ? 'done' : ''}`}
                >

                  <span className="alg-line-number">
                    {index + 1}
                  </span>

                  <div className="alg-code-text">

                    {command.repeat > 1 ? (
                      <>
                        <span className="alg-loop">
                          REPEAT {command.repeat}
                        </span>

                        <span>
                          {' { '}
                          {actionNames[command.action]}
                          {' }'}
                        </span>
                      </>
                    ) : (
                      actionNames[command.action]
                    )}

                  </div>

                  <button
                    disabled={running}
                    title="Команданы өшіру"
                    onClick={() => removeCommand(index)}
                  >
                    ×
                  </button>

                </div>

              )
            })}

            <div className="alg-code-start">
              END
            </div>

          </div>

          <div className="alg-speed">

            <label htmlFor="alg-speed">
              Орындау жылдамдығы
            </label>

            <select
              id="alg-speed"
              value={speed}
              onChange={event =>
                setSpeed(Number(event.target.value))
              }
            >
              <option value={1000}>Баяу</option>
              <option value={500}>Орташа</option>
              <option value={200}>Жылдам</option>
            </select>

          </div>

          <button
            className="alg-primary"
            disabled={running || !commands.length}
            onClick={startAlgorithm}
          >
            ▶ Алгоритмді орындау
          </button>

          <div className="alg-controls">

            <button
              className="alg-secondary"
              disabled={
                running ||
                won ||
                blocked ||
                cursor >= expanded.length
              }
              onClick={stepAlgorithm}
            >
              ⏭ Бір қадам
            </button>

            <button
              className="alg-secondary"
              disabled={!running}
              onClick={() => setRunning(false)}
            >
              ⏸ Кідірту
            </button>

            <button
              className="alg-secondary"
              disabled={
                running ||
                won ||
                blocked ||
                cursor >= expanded.length
              }
              onClick={() => setRunning(true)}
            >
              ▶ Жалғастыру
            </button>

            <button
              className="alg-secondary"
              onClick={() => resetRobot()}
            >
              ↻ Қайта бастау
            </button>

            <button
              className="alg-secondary"
              disabled={running}
              onClick={clearCommands}
            >
              🗑 Тазалау
            </button>

            <button
              className="alg-secondary"
              onClick={() =>
                setShowHint(previous => !previous)
              }
            >
              💡 Көмек
            </button>

          </div>

          {showHint && (
            <div className="alg-hint">
              💡 {level.hint}
            </div>
          )}

          {won &&
            completed.includes(levelIndex) &&
            levelIndex < levels.length - 1 && (

              <button
                className="alg-primary"
                onClick={() =>
                  selectLevel(levelIndex + 1)
                }
              >
                Келесі миссия →
              </button>

          )}

        </section>

      </div>

      <section className="alg-panel alg-results">

        <h2>📊 Оқу нәтижелері</h2>

        <div className="alg-result-grid">

          <div>
            <span>Орындалған миссиялар</span>
            <strong>{completed.length}/3</strong>
          </div>

          <div>
            <span>Осы деңгейдегі әрекеттер</span>
            <strong>{attempts}</strong>
          </div>

          <div>
            <span>Алгоритм блоктары</span>
            <strong>{commands.length}</strong>
          </div>

          <div>
            <span>Нақты командалар</span>
            <strong>{expanded.length}</strong>
          </div>

          <div>
            <span>Жиналған XP</span>
            <strong>{totalXP}</strong>
          </div>

        </div>

        <div className="alg-progress">
          <div
            style={{
              width:
                `${completed.length / 3 * 100}%`,
            }}
          />
        </div>

        <p>
          Жалпы прогресс:
          {' '}
          {Math.round(completed.length / 3 * 100)}%
        </p>

        {completed.length === 3 && (

          <div className="alg-victory">

            <div>🏅</div>

            <h2>Алгоритм шебері!</h2>

            <p>
              Барлық миссияларды орындап,
              роботты бағдарламалауды меңгердің!
            </p>

            <strong>225 XP</strong>

          </div>

        )}

      </section>

    </div>
  )
}
