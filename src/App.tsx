
import { useState } from 'react'
import './App.css'

import Discriminant from './games/mathematics/Discriminant'
import Percentage from './games/mathematics/Percentage'
import Probability from './games/mathematics/Probability'
import Integers from './games/mathematics/Integers'
import Multiplication from './games/mathematics/Multiplication'

import Binary from './games/informatics/Binary'
import Algorithm from './games/informatics/Algorithm'
import Logic from './games/informatics/Logic'
import RGB from './games/informatics/RGB'
import CodeDetective from './games/informatics/CodeDetective'

import Newton from './games/physics/Newton'
import Projectile from './games/physics/Projectile'
import Atom from './games/physics/Atom'
import Gas from './games/physics/Gas'
import Electricity from './games/physics/Electricity'
import Electrostatic from './games/physics/Electrostatic'

import Account from './Account'

const gameComponents = {
  discriminant: Discriminant,
  percentage: Percentage,
  probability: Probability,
  integers: Integers,
  multiplication: Multiplication,
  binary: Binary,
  algorithm: Algorithm,
  logic: Logic,
  rgb: RGB,
  debugging: CodeDetective,
  newton: Newton,
  projectile: Projectile,
  atom: Atom,
  gas: Gas,
  electricity: Electricity,
  electrostatic: Electrostatic,
}

type GameId = keyof typeof gameComponents

const subjects = [
  {
    id: 'math',
    icon: '📐',
    name: 'Математика',
    description: 'Сандар мен формулалар әлемін зертте',
    games: [
      { id: 'discriminant', name: 'Дискриминант зертханасы' },
      { id: 'percentage', name: 'Пайыздар дүкені' },
      { id: 'probability', name: 'Ықтималдық әлемі' },
      { id: 'integers', name: 'Оң және теріс сандар' },
      { id: 'multiplication', name: 'Көбейту кестесі' },
    ],
  },
  {
    id: 'informatics',
    icon: '💻',
    name: 'Информатика',
    description: 'Цифрлық әлемнің құпияларын аш',
    games: [
      { id: 'binary', name: 'Екілік санау жүйесі' },
      { id: 'algorithm', name: 'Алгоритмдік лабиринт' },
      { id: 'logic', name: 'Логикалық элементтер' },
      { id: 'rgb', name: 'RGB түстер зертханасы' },
      { id: 'debugging', name: 'Code Detective' },
    ],
  },
  {
    id: 'physics',
    icon: '⚛️',
    name: 'Физика',
    description: 'Табиғат заңдарын тәжірибе арқылы түсін',
    games: [
      { id: 'newton', name: 'Ньютон заңдары' },
      { id: 'projectile', name: 'Бұрыштай лақтырылған дене' },
      { id: 'atom', name: 'Атом құрастыру' },
      { id: 'gas', name: 'Менделеев–Клапейрон заңы' },
      { id: 'electricity', name: 'Электр тізбегі және Ом заңы' },
      { id: 'electrostatic', name: 'Электростатика' },
    ],
  },
]

function isAvailable(id: string): id is GameId {
  return Object.prototype.hasOwnProperty.call(gameComponents, id)
}

function App() {
  const [activeSubject, setActiveSubject] = useState('all')
  const [activeGame, setActiveGame] = useState<GameId | null>(null)
  const [accountOpen, setAccountOpen] = useState(false)

  const [xp, setXp] = useState(
    () => Number(localStorage.getItem('eduquest-xp')) || 0
  )

  const level = Math.floor(xp / 200) + 1

  function earnXP(amount: number) {
    const current = Number(localStorage.getItem('eduquest-xp')) || 0
    const updated = current + amount

    localStorage.setItem('eduquest-xp', String(updated))
    setXp(updated)

    if (activeGame) {
      const key = `eduquest-game-xp-${activeGame}`
      const gameXP = Number(localStorage.getItem(key)) || 0
      localStorage.setItem(key, String(gameXP + amount))
    }
  }

  function openSubjects(id: string) {
    setActiveSubject(id)
    document.getElementById('subjects')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  function openGame(id: string) {
    if (!isAvailable(id)) return
    setActiveGame(id)
    window.scrollTo(0, 0)
  }

  function closeGame() {
    setActiveGame(null)
    setTimeout(() => {
      document.getElementById('subjects')
        ?.scrollIntoView({ behavior: 'smooth' })
    }, 50)
  }

  if (activeGame) {
    const Game = gameComponents[activeGame]

    return <Game onBack={closeGame} onEarnXP={earnXP} />
  }

  if (accountOpen) {
    return (
      <Account
        xp={xp}
        onBack={() => setAccountOpen(false)}
      />
    )
  }

  const filteredSubjects = subjects.filter(
    subject => activeSubject === 'all' ||
      subject.id === activeSubject
  )

  return (
    <div className="app">
      <header className="header">
        <a className="logo" href="#">
          ⚡ EduQuest <span>STEM</span>
        </a>

        <nav>
          <a href="#">Басты бет</a>
          <a href="#subjects">Пәндер</a>
          <a href="#methodology">Әдістеме</a>
          <button className="account-button"
            onClick={() => {
              setAccountOpen(true)
              window.scrollTo(0, 0)
            }}>
            👤 Жеке кабинет
          </button>
        </nav>

        <div className="xp">
          🏆 {xp} XP · {level}-деңгей
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="tag">
              ЦИФРЛЫҚ ГЕЙМИФИКАЦИЯ
            </div>

            <h1>
              Ғылым әлемін
              <span> ойын арқылы зертте!</span>
            </h1>

            <p>
              Математика, информатика және физика пәндерін
              интерактивті ойындар мен виртуалды зертханалар
              арқылы меңгер.
            </p>

            <button className="primary-button"
              onClick={() => openSubjects('all')}>
              Саяхатты бастау →
            </button>
          </div>

          <div className="science">
            <div className="formula formula-one">E = mc²</div>
            <div className="formula formula-two">101101</div>
            <div className="atom">⚛</div>
            <div className="formula formula-three">F = ma</div>
            <div className="formula formula-four">D = b² − 4ac</div>
          </div>
        </section>

        <section className="stats">
          <div><strong>3</strong><span>Пән</span></div>
          <div><strong>16</strong><span>Ойын</span></div>
          <div><strong>5–11</strong><span>Сыныптар</span></div>
          <div><strong>{xp}</strong><span>Жиналған XP</span></div>
        </section>

        <section id="subjects" className="subjects">
          <div className="section-title">
            <h2>Өз пәніңді таңда</h2>
            <p>Жаңа білім. Жаңа миссия. Жаңа мүмкіндік.</p>
          </div>

          <div className="filters">
            <button
              className={activeSubject === 'all' ? 'active' : ''}
              onClick={() => setActiveSubject('all')}>
              Барлығы
            </button>

            {subjects.map(subject => (
              <button key={subject.id}
                className={activeSubject === subject.id ? 'active' : ''}
                onClick={() => setActiveSubject(subject.id)}>
                {subject.name}
              </button>
            ))}
          </div>

          <div className="subject-grid">
            {filteredSubjects.map(subject => (
              <article key={subject.id}
                className={`subject-card ${subject.id}`}>

                <div className="subject-icon">{subject.icon}</div>
                <h3>{subject.name}</h3>
                <p>{subject.description}</p>

                <div className="game-list">
                  {subject.games.map((game, index) => (
                    <button className="game-item"
                      key={game.id}
                      onClick={() => openGame(game.id)}>
                      <span>{index + 1}. {game.name}</span>
                      <span>▶️</span>
                    </button>
                  ))}
                </div>

                <div className="game-count">
                  {subject.games.length}/{subject.games.length} ойын
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="methodology" className="methodology">
          <h2>Біздің педагогикалық моделіміз</h2>
          <p>
            Цифрлық геймификация арқылы оқушының
            танымдық белсенділігін арттыру.
          </p>

          <div className="method-grid">
            {[
              ['🎯', 'Мотивация', 'Ойынға қызығушылық қалыптастыру'],
              ['📚', 'Теория', 'Ғылыми ұғымдарды түсіну'],
              ['🔬', 'Зерттеу', 'Виртуалды тәжірибе жүргізу'],
              ['🎮', 'Практика', 'Миссиялар мен тапсырмалар'],
              ['💬', 'Кері байланыс', 'Қателерді талдау'],
              ['🏆', 'Бағалау', 'XP және оқу жетістіктері'],
            ].map(([icon, name, description]) => (
              <div className="method-card" key={name}>
                <span>{icon}</span>
                <h3>{name}</h3>
                <p>{description}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <strong>⚡ EduQuest STEM</strong>
        <p>Цифрлық геймификациядағы педагогикалық модель</p>
        <p>© 2026 EduQuest STEM</p>
      </footer>
    </div>
  )
}

export default App
