
import { useState } from 'react'
import './CodeDetective.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

interface Mission {
  title: string
  level: number
  type: string
  description: string
  code: string[]
  errorLine: number
  answer: string
  hint: string
  explanation: string
  output: string
}

const missions: Mission[] = [
  {
    title: 'Жоғалған жақша',
    level: 1,
    type: 'Синтаксистік қате',
    description: 'Экранға Hello сөзін шығару керек.',
    code: [
      'message = "Hello"',
      'print(message',
    ],
    errorLine: 1,
    answer: 'print(message)',
    hint: 'Ашылған жақша міндетті түрде жабылады.',
    explanation: 'print() функциясының жабылатын жақшасы жоқ.',
    output: 'Hello',
  },
  {
    title: 'Құпия қос нүкте',
    level: 1,
    type: 'Синтаксистік қате',
    description: 'Екі санның үлкенін экранға шығар.',
    code: [
      'a = 10',
      'b = 5',
      'if a > b',
      '    print(a)',
      'else:',
      '    print(b)',
    ],
    errorLine: 2,
    answer: 'if a > b:',
    hint: 'if шартынан кейін қос нүкте қажет.',
    explanation: 'Python тілінде шартты оператор қос нүктемен аяқталады.',
    output: '10',
  },
  {
    title: 'Қате айнымалы',
    level: 1,
    type: 'Орындалу кезіндегі қате',
    description: 'Оқушының есімін экранға шығар.',
    code: [
      'name = "Aruzhan"',
      'print(nam)',
    ],
    errorLine: 1,
    answer: 'print(name)',
    hint: 'Айнымалының атауын салыстыр.',
    explanation: 'nam айнымалысы анықталмаған. Дұрыс атауы — name.',
    output: 'Aruzhan',
  },
  {
    title: 'Жоғалған тырнақша',
    level: 1,
    type: 'Синтаксистік қате',
    description: 'STEM мәтінін экранға шығар.',
    code: [
      'subject = "STEM',
      'print(subject)',
    ],
    errorLine: 0,
    answer: 'subject = "STEM"',
    hint: 'Мәтін екі жағынан тырнақшаға алынады.',
    explanation: 'Мәтіннің жабылатын тырнақшасы жоқ.',
    output: 'STEM',
  },
  {
    title: 'Математикалық жұмбақ',
    level: 1,
    type: 'Логикалық қате',
    description: 'Екі санның қосындысын есепте.',
    code: [
      'a = 12',
      'b = 8',
      'result = a - b',
      'print(result)',
    ],
    errorLine: 2,
    answer: 'result = a + b',
    hint: 'Қосынды үшін + операторы қолданылады.',
    explanation: 'Азайту операторының орнына қосу операторын қолдану керек.',
    output: '20',
  },
  {
    title: 'Цикл құпиясы',
    level: 2,
    type: 'Логикалық қате',
    description: '1-ден 5-ке дейінгі сандарды шығар.',
    code: [
      'for i in range(1, 5):',
      '    print(i)',
    ],
    errorLine: 0,
    answer: 'for i in range(1, 6):',
    hint: 'range() соңғы шекарадағы санды қамтымайды.',
    explanation: '5 санын шығару үшін соңғы шекара 6 болуы керек.',
    output: '1\n2\n3\n4\n5',
  },
  {
    title: 'Тізім детективі',
    level: 2,
    type: 'Орындалу кезіндегі қате',
    description: 'Тізімнің соңғы элементін шығар.',
    code: [
      'numbers = [10, 20, 30]',
      'print(numbers[3])',
    ],
    errorLine: 1,
    answer: 'print(numbers[2])',
    hint: 'Тізімнің индексі 0-ден басталады.',
    explanation: 'Үш элементтің индекстері 0, 1 және 2 болады.',
    output: '30',
  },
  {
    title: 'Деректер типі',
    level: 2,
    type: 'Орындалу кезіндегі қате',
    description: 'Мәтін түріндегі санға 5 санын қос.',
    code: [
      'age = "15"',
      'result = age + 5',
      'print(result)',
    ],
    errorLine: 1,
    answer: 'result = int(age) + 5',
    hint: 'Мәтінді бүтін санға int() арқылы айналдыр.',
    explanation: 'str және int типтерін тікелей қосуға болмайды.',
    output: '20',
  },
  {
    title: 'Салыстыру операторы',
    level: 2,
    type: 'Синтаксистік қате',
    description: 'Санның 10-ға тең екенін тексер.',
    code: [
      'x = 10',
      'if x = 10:',
      '    print("Yes")',
    ],
    errorLine: 1,
    answer: 'if x == 10:',
    hint: 'Теңдікті тексеру үшін екі теңдік белгісі қолданылады.',
    explanation: '= меншіктейді, ал == салыстырады.',
    output: 'Yes',
  },
  {
    title: 'Жұп сан',
    level: 2,
    type: 'Логикалық қате',
    description: '8 санының жұп екенін анықта.',
    code: [
      'n = 8',
      'if n % 2 == 1:',
      '    print("Even")',
      'else:',
      '    print("Odd")',
    ],
    errorLine: 1,
    answer: 'if n % 2 == 0:',
    hint: 'Жұп санды 2-ге бөлгендегі қалдық 0 болады.',
    explanation: 'Жұптықты тексеру үшін қалдық нөлге тең болуы керек.',
    output: 'Even',
  },
  {
    title: 'Функция құпиясы',
    level: 3,
    type: 'Логикалық қате',
    description: 'Функция санның квадратын қайтаруы керек.',
    code: [
      'def square(x):',
      '    return x * 2',
      '',
      'print(square(5))',
    ],
    errorLine: 1,
    answer: 'return x ** 2',
    hint: 'Дәрежеге шығару операторы — **.',
    explanation: 'Санды екіге көбейту оның квадратын есептемейді.',
    output: '25',
  },
  {
    title: 'Орташа арифметикалық',
    level: 3,
    type: 'Логикалық қате',
    description: 'Үш санның орташа мәнін есепте.',
    code: [
      'a = 10',
      'b = 20',
      'c = 30',
      'average = a + b + c / 3',
      'print(average)',
    ],
    errorLine: 3,
    answer: 'average = (a + b + c) / 3',
    hint: 'Алдымен үш санның қосындысын есептеу керек.',
    explanation: 'Амалдардың орындалу ретін жақша арқылы өзгертеміз.',
    output: '20.0',
  },
  {
    title: 'Сөздік зертханасы',
    level: 3,
    type: 'Орындалу кезіндегі қате',
    description: 'Оқушының жасын сөздіктен шығар.',
    code: [
      'student = {"name": "Ali", "age": 15}',
      'print(student["year"])',
    ],
    errorLine: 1,
    answer: 'print(student["age"])',
    hint: 'Сөздіктегі кілттердің атауын тексер.',
    explanation: 'year кілті жоқ. Жас age кілтінде сақталған.',
    output: '15',
  },
  {
    title: 'Шексіз цикл',
    level: 3,
    type: 'Логикалық қате',
    description: '1, 2, 3 сандарын шығарып, циклді аяқта.',
    code: [
      'i = 1',
      'while i <= 3:',
      '    print(i)',
      '    i = i - 1',
    ],
    errorLine: 3,
    answer: 'i = i + 1',
    hint: 'Цикл айнымалысы әр айналымда өсуі керек.',
    explanation: 'i азайса, циклдің шарты үнемі ақиқат болып қалады.',
    output: '1\n2\n3',
  },
  {
    title: 'Соңғы тергеу',
    level: 3,
    type: 'Логикалық қате',
    description: 'Тізімдегі сандардың қосындысын есепте.',
    code: [
      'numbers = [2, 4, 6, 8]',
      'total = 0',
      'for n in numbers:',
      '    total = n',
      'print(total)',
    ],
    errorLine: 3,
    answer: 'total += n',
    hint: 'Әр санды алдыңғы қосындыға қос.',
    explanation: 'total = n бұрынғы мәнді өшіреді. += қосындыны жинақтайды.',
    output: '20',
  },
]

const alternatives: Record<number, string[]> = {
  6: ['print(numbers[-1])'],
  10: ['return x * x', 'return pow(x, 2)'],
  13: ['i += 1'],
  14: ['total = total + n', 'total = n + total'],
}

const levels = [
  'Бастапқы деңгей',
  'Орта деңгей',
  'Күрделі деңгей',
]

function normalize(code: string) {
  return code
    .trim()
    .replace(/'/g, '"')
    .replace(/\s+/g, '')
}

function readCompleted(): number[] {
  try {
    const data = JSON.parse(
      localStorage.getItem('detective-completed') || '[]'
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

function highlightCode(line: string) {
  const tokens = line.split(
    /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|#[^\n]*|\b(?:if|else|elif|for|while|in|def|return|print|range|int|True|False)\b|\b\d+\b)/g
  )

  return tokens.map((token, index) => {
    let className = 'cd-token'

    if (token.startsWith('#')) {
      className = 'cd-comment'
    } else if (
      token.startsWith('"') ||
      token.startsWith("'")
    ) {
      className = 'cd-string'
    } else if (/^\d+$/.test(token)) {
      className = 'cd-number'
    } else if (
      /^(if|else|elif|for|while|in|def|return|True|False)$/.test(token)
    ) {
      className = 'cd-keyword'
    } else if (/^(print|range|int)$/.test(token)) {
      className = 'cd-function'
    }

    return (
      <span key={index} className={className}>
        {token}
      </span>
    )
  })
}

export default function CodeDetective({
  onBack,
  onEarnXP,
}: Props) {
  const [current, setCurrent] = useState(0)

  const [completed, setCompleted] =
    useState<number[]>(readCompleted)

  const [selectedLine, setSelectedLine] = useState(-1)
  const [answer, setAnswer] = useState('')
  const [feedback, setFeedback] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [solved, setSolved] = useState(false)
  const [attempts, setAttempts] = useState(0)
  const [correct, setCorrect] = useState(0)

  const mission = missions[current]

  const progress =
    completed.length / missions.length * 100

  const accuracy = attempts
    ? Math.round(correct / attempts * 100)
    : 0

  function selectMission(index: number) {
    setCurrent(index)
    setSelectedLine(-1)
    setAnswer('')
    setFeedback('')
    setShowHint(false)
    setSolved(false)
  }

  function selectLine(index: number) {
    if (solved) return

    setSelectedLine(index)
    setAnswer('')

    if (index === mission.errorLine) {
      setFeedback(
        'Қате дұрыс анықталды! Енді кодты түзет.'
      )
    } else {
      setFeedback(
        'Бұл жолда қате жоқ. Кодты қайта зертте.'
      )
    }
  }

  function checkAnswer() {
    if (solved) return

    if (selectedLine !== mission.errorLine) {
      setFeedback('Алдымен қате орналасқан жолды тап.')
      return
    }

    if (!answer.trim()) {
      setFeedback('Түзетілген кодты енгіз.')
      return
    }

    setAttempts(previous => previous + 1)

    const accepted = [
      mission.answer,
      ...(alternatives[current] || []),
    ]

    const isCorrect = accepted.some(
      item => normalize(item) === normalize(answer)
    )

    if (!isCorrect) {
      setFeedback(
        'Код әлі дұрыс емес. Көмекті пайдаланып көр.'
      )
      return
    }

    setSolved(true)
    setCorrect(previous => previous + 1)

    if (!completed.includes(current)) {
      const updated = [...completed, current]

      setCompleted(updated)

      localStorage.setItem(
        'detective-completed',
        JSON.stringify(updated)
      )

      onEarnXP(30)

      setFeedback(
        'Тамаша! Қате түзетілді. +30 XP'
      )
    } else {
      setFeedback(
        'Дұрыс! Бұл миссияның XP марапаты бұрын алынған.'
      )
    }
  }

  return (
    <div className="cd-page">

      <div className="cd-topbar">

        <button
          className="cd-secondary"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="cd-xp">
          🏆 {completed.length * 30} XP
        </div>

      </div>

      <header className="cd-heading">

        <span>
          ИНФОРМАТИКА · DEBUGGING LAB
        </span>

        <h1>🕵️ Code Detective</h1>

        <h2>Бағдарламалау детективі</h2>

        <p>
          Кодты зертте, жасырын қателерді анықта
          және нағыз бағдарламашы бол!
        </p>

      </header>

      <section className="cd-panel">

        <h2>📚 Теориялық анықтама</h2>

        <p>
          Debugging — бағдарламалық кодтағы
          қателерді анықтау және түзету процесі.
          Бағдарламашылар қателерді зерттеу арқылы
          бағдарламаның дұрыс жұмыс істеуін қамтамасыз етеді.
        </p>

        <div className="cd-theory-grid">

          <article className="cd-theory syntax">

            <div>⚠️</div>

            <h3>Syntax Error</h3>

            <strong>Синтаксистік қате</strong>

            <p>
              Бағдарламалау тілінің жазылу
              ережелері бұзылғанда пайда болады.
            </p>

            <pre>print("Hello"</pre>

          </article>

          <article className="cd-theory runtime">

            <div>💥</div>

            <h3>Runtime Error</h3>

            <strong>Орындалу кезіндегі қате</strong>

            <p>
              Бағдарламаның орындалуы кезінде
              пайда болатын қате.
            </p>

            <pre>result = 10 / 0</pre>

          </article>

          <article className="cd-theory logical">

            <div>🧩</div>

            <h3>Logic Error</h3>

            <strong>Логикалық қате</strong>

            <p>
              Бағдарлама орындалады, бірақ
              күтілген нәтиже шықпайды.
            </p>

            <pre>total = 5 - 3</pre>

          </article>

        </div>

      </section>

      <section className="cd-panel cd-levels">

        <h2>🎯 Тергеу миссиялары</h2>

        <div className="cd-level-grid">

          {levels.map((level, levelIndex) => {

            const start = levelIndex * 5

            const count = completed.filter(
              n => n >= start && n < start + 5
            ).length

            return (
              <div
                className={`cd-level level-${levelIndex + 1}`}
                key={level}
              >

                <span>0{levelIndex + 1}</span>

                <h3>{level}</h3>

                <p>{count}/5 миссия орындалды</p>

                <div className="cd-mission-buttons">

                  {missions
                    .slice(start, start + 5)
                    .map((item, index) => {

                      const id = start + index

                      return (
                        <button
                          key={id}
                          title={item.title}
                          className={[
                            current === id ? 'active' : '',
                            completed.includes(id)
                              ? 'completed'
                              : '',
                          ].join(' ')}
                          onClick={() => selectMission(id)}
                        >
                          {completed.includes(id)
                            ? '✓'
                            : id + 1}
                        </button>
                      )
                    })}

                </div>

              </div>
            )
          })}

        </div>

      </section>

      <section className="cd-case">

        <div className="cd-case-label">
          🔎 CASE FILE #{String(current + 1).padStart(2, '0')}
        </div>

        <div className="cd-case-top">

          <h2>{mission.title}</h2>

          <span>{mission.type}</span>

        </div>

        <p>{mission.description}</p>

        <div className="cd-case-reward">
          Миссия {current + 1}/15 · 30 XP
        </div>

      </section>

      <div className="cd-workspace">

        <section className="cd-editor">

          <div className="cd-editor-header">

            <div className="cd-window-dots">
              <i />
              <i />
              <i />
            </div>

            <span>main.py</span>

            <strong>PYTHON 3</strong>

          </div>

          <div className="cd-editor-toolbar">
            🔍 Қате орналасқан код жолын бас
          </div>

          <div className="cd-code">

            {mission.code.map((line, index) => {

              const isSelected = selectedLine === index

              const isError = index === mission.errorLine

              const className = [
                'cd-code-line',
                isSelected
                  ? isError
                    ? 'correct'
                    : 'wrong'
                  : '',
              ].join(' ')

              const displayedLine =
                solved && isError
                  ? (line.match(/^\s*/)?.[0] || '') +
                    answer.trim()
                  : line

              return (
                <button
                  key={index}
                  className={className}
                  onClick={() => selectLine(index)}
                  disabled={solved}
                >

                  <span className="cd-line-number">
                    {index + 1}
                  </span>

                  <code>
                    {highlightCode(displayedLine)}
                  </code>

                  {isSelected && (
                    <span className="cd-line-mark">
                      {isError ? '✓' : '✕'}
                    </span>
                  )}

                </button>
              )
            })}

          </div>

          <div className="cd-editor-footer">

            <span>Python</span>

            <span>UTF-8</span>

            <span>
              {mission.code.length} жол
            </span>

          </div>

        </section>

        <section className="cd-panel cd-investigation">

          <h2>🕵️ Тергеу тақтасы</h2>

          <div className="cd-step">

            <span>01</span>

            <div>
              <strong>Қатені анықта</strong>
              <p>Қате орналасқан жолды таңда.</p>
            </div>

            {selectedLine === mission.errorLine && (
              <b>✓</b>
            )}

          </div>

          <div className="cd-step">

            <span>02</span>

            <div>
              <strong>Кодты түзет</strong>
              <p>Дұрыс код жолын енгіз.</p>
            </div>

            {solved && <b>✓</b>}

          </div>

          <div className="cd-step">

            <span>03</span>

            <div>
              <strong>Нәтижені тексер</strong>
              <p>Күтілетін нәтижені зертте.</p>
            </div>

            {solved && <b>✓</b>}

          </div>

          <div className="cd-selected">

            Таңдалған жол:

            <strong>
              {selectedLine >= 0
                ? `${selectedLine + 1}-жол`
                : 'Таңдалмаған'}
            </strong>

          </div>

          <button
            className="cd-secondary cd-full"
            onClick={() =>
              setShowHint(previous => !previous)
            }
          >
            💡 {showHint
              ? 'Көмекті жасыру'
              : 'Көмек алу'}
          </button>

          {showHint && (
            <div className="cd-hint">
              {mission.hint}
            </div>
          )}

        </section>

      </div>

      <section className="cd-panel cd-correction">

        <h2>⌨️ Кодты түзету</h2>

        <p>
          Қате жолды анықтағаннан кейін
          оның дұрыс нұсқасын жаз.
        </p>

        <textarea
          className="cd-answer"
          value={answer}
          placeholder="Дұрыс код жолын енгіз..."
          spellCheck={false}
          disabled={
            selectedLine !== mission.errorLine ||
            solved
          }
          onChange={event => {
            setAnswer(event.target.value)
            setFeedback('')
          }}
        />

        <div className="cd-actions">

          <button
            className="cd-primary"
            disabled={
              selectedLine !== mission.errorLine ||
              solved
            }
            onClick={checkAnswer}
          >
            ▶ Жауапты тексеру
          </button>

          <button
            className="cd-secondary"
            onClick={() => selectMission(current)}
          >
            ↻ Қайта бастау
          </button>

        </div>

        {feedback && (
          <div
            role="status"
            className={`cd-feedback ${
              solved ||
              (
                selectedLine === mission.errorLine &&
                feedback.startsWith('Қате дұрыс')
              )
                ? 'success'
                : 'warning'
            }`}
          >
            {feedback}
          </div>
        )}

      </section>

      <section className="cd-console">

        <div className="cd-console-header">

          <span>❯_ OUTPUT TERMINAL</span>

          <strong className={solved ? 'online' : ''}>
            ● {solved ? 'VERIFIED' : 'WAITING'}
          </strong>

        </div>

        <div className="cd-console-body">

          <div className="cd-command">
            $ python main.py
          </div>

          {!solved ? (
            <p className="cd-waiting">
              Жауаптың тексерілуін күту...
            </p>
          ) : (
            <>

              <pre>{mission.output}</pre>

              <div className="cd-exit">
                ✓ Жауап дұрыс. Күтілетін нәтиже көрсетілді.
              </div>

            </>
          )}

        </div>

      </section>

      {solved && (
        <section className="cd-panel cd-explanation">

          <h2>💡 Қатенің түсіндірмесі</h2>

          <p>{mission.explanation}</p>

          <div className="cd-solution-grid">

            <div>

              <span>✕ ҚАТЕ КОД</span>

              <pre>
                {mission.code[mission.errorLine]}
              </pre>

            </div>

            <div>

              <span>✓ ДҰРЫС КОД</span>

              <pre>{answer.trim()}</pre>

            </div>

          </div>

          {current < missions.length - 1 && (
            <button
              className="cd-primary cd-full"
              onClick={() => selectMission(current + 1)}
            >
              Келесі тергеу →
            </button>
          )}

        </section>
      )}

      <section className="cd-panel cd-results">

        <h2>📊 Детективтің нәтижелері</h2>

        <div className="cd-result-grid">

          <div>
            <span>Миссиялар</span>
            <strong>{completed.length}/15</strong>
          </div>

          <div>
            <span>Тексерілген жауаптар</span>
            <strong>{attempts}</strong>
          </div>

          <div>
            <span>Жауап дәлдігі</span>
            <strong>{accuracy}%</strong>
          </div>

          <div>
            <span>Жиналған XP</span>
            <strong>{completed.length * 30}</strong>
          </div>

        </div>

        <div className="cd-progress-label">

          <span>Жалпы прогресс</span>

          <strong>{Math.round(progress)}%</strong>

        </div>

        <div className="cd-progress">

          <div style={{ width: `${progress}%` }} />

        </div>

        {completed.length === missions.length && (
          <div className="cd-victory">

            <div>🏅</div>

            <h2>Код детективі!</h2>

            <p>
              Сен барлық 15 тергеу миссиясын
              сәтті аяқтадың және Python кодындағы
              қателерді түзету дағдысын дамыттың!
            </p>

            <strong>450 XP</strong>

          </div>
        )}

      </section>

    </div>
  )
}
