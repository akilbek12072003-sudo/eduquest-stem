
import { useState } from 'react'
import './Percentage.css'

interface Props {
  onBack: () => void
  onEarnXP: (amount: number) => void
}

const products = [
  {
    id: 1,
    name: 'Құлаққап',
    icon: '🎧',
    price: 12000,
    discount: 25,
  },
  {
    id: 2,
    name: 'Рюкзак',
    icon: '🎒',
    price: 16000,
    discount: 30,
  },
  {
    id: 3,
    name: 'Калькулятор',
    icon: '🧮',
    price: 5000,
    discount: 20,
  },
  {
    id: 4,
    name: 'Кітап',
    icon: '📚',
    price: 4000,
    discount: 15,
  },
  {
    id: 5,
    name: 'Пернетақта',
    icon: '⌨️',
    price: 10000,
    discount: 40,
  },
  {
    id: 6,
    name: 'Ақылды сағат',
    icon: '⌚',
    price: 20000,
    discount: 35,
  },
]

const INITIAL_BUDGET = 50000

function money(value: number) {
  return value.toLocaleString('kk-KZ') + ' ₸'
}

function finalPrice(product: typeof products[number]) {
  return product.price * (100 - product.discount) / 100
}

function readSaved(key: string): number[] {
  try {
    const data = JSON.parse(
      localStorage.getItem(key) || '[]'
    )

    return Array.isArray(data)
      ? [...new Set<number>(
          data.filter((id: number) =>
            products.some(product => product.id === id)
          )
        )]
      : []
  } catch {
    return []
  }
}

export default function Percentage({
  onBack,
  onEarnXP,
}: Props) {
  const [cart, setCart] = useState<number[]>(
    () => readSaved('percentage-cart')
  )

  const [rewarded, setRewarded] = useState<number[]>(
    () => readSaved('percentage-rewarded')
  )

  const [selected, setSelected] = useState<number | null>(
    null
  )

  const [answer, setAnswer] = useState('')
  const [message, setMessage] = useState('')
  const [success, setSuccess] = useState(false)
  const [showHint, setShowHint] = useState(false)
  const [attempts, setAttempts] = useState(0)

  const purchasedProducts = products.filter(
    product => cart.includes(product.id)
  )

  const spent = purchasedProducts.reduce(
    (sum, product) => sum + finalPrice(product),
    0
  )

  const savedMoney = purchasedProducts.reduce(
    (sum, product) =>
      sum + product.price - finalPrice(product),
    0
  )

  const balance = INITIAL_BUDGET - spent

  const currentProduct = products.find(
    product => product.id === selected
  )

  const progress = cart.length / products.length * 100

  function selectProduct(id: number) {
    setSelected(id)
    setAnswer('')
    setMessage('')
    setShowHint(false)
    setAttempts(0)
  }

  function checkAnswer() {
    if (!currentProduct) return
    if (cart.includes(currentProduct.id)) return

    if (answer.trim() === '') {
      setSuccess(false)
      setMessage('Алдымен жауабыңды енгіз.')
      return
    }

    const correctAnswer = finalPrice(currentProduct)

    if (Number(answer) !== correctAnswer) {
      setSuccess(false)
      setAttempts(previous => previous + 1)

      setMessage(
        'Жауап дұрыс емес. Жеңілдік сомасын есептеп, бастапқы бағадан азайт.'
      )

      return
    }

    if (correctAnswer > balance) {
      setSuccess(false)
      setMessage('Бюджетің жеткіліксіз!')
      return
    }

    const updatedCart = [...cart, currentProduct.id]

    setCart(updatedCart)

    localStorage.setItem(
      'percentage-cart',
      JSON.stringify(updatedCart)
    )

    if (!rewarded.includes(currentProduct.id)) {
      const updatedRewards = [
        ...rewarded,
        currentProduct.id,
      ]

      setRewarded(updatedRewards)

      localStorage.setItem(
        'percentage-rewarded',
        JSON.stringify(updatedRewards)
      )

      onEarnXP(50)

      setMessage(
        '🎉 Дұрыс! Тауар сатып алынды. +50 XP'
      )
    } else {
      setMessage(
        '🎉 Дұрыс! Тауар сатып алынды.'
      )
    }

    setSuccess(true)
  }

  function resetGame() {
    setCart([])
    setSelected(null)
    setAnswer('')
    setMessage('')
    setShowHint(false)
    setAttempts(0)

    localStorage.setItem('percentage-cart', '[]')
  }

  return (
    <div className="percent-page">

      <div className="percent-topbar">
        <button
          className="percent-back"
          onClick={onBack}
        >
          ← Пәндерге оралу
        </button>

        <div className="percent-xp">
          🏆 {rewarded.length * 50} XP
        </div>
      </div>

      <div className="percent-heading">
        <span className="percent-label">
          МАТЕМАТИКА · 5–6 СЫНЫП
        </span>

        <h1>🛒 Пайыздар дүкені</h1>

        <p>
          Жеңілдіктерді дұрыс есепте, тауарларды
          сатып ал және бюджетіңді басқар!
        </p>
      </div>

      <div className="percent-theory">
        <h2>📚 Пайызды қалай есептейміз?</h2>

        <p>
          Пайыз — санның жүзден бір бөлігі.
          1% = 1/100.
        </p>

        <div className="percent-formula">
          Жеңілдік = Баға × Пайыз / 100
        </div>

        <div className="percent-formula">
          Жаңа баға = Бастапқы баға − Жеңілдік
        </div>

        <p>
          Мысал: 10 000 ₸ тұратын тауарға
          20% жеңілдік берілсе:
        </p>

        <strong>
          10 000 − 10 000 × 20 / 100 = 8 000 ₸
        </strong>
      </div>

      <div className="percent-mission">
        <span>🎯 НЕГІЗГІ МИССИЯ</span>

        <h2>Тиімді сатып алушы бол!</h2>

        <p>
          50 000 теңге бюджетпен барлық 6 тауардың
          жеңілдік бағасын дұрыс есептеп, сатып ал.
        </p>
      </div>

      <div className="percent-stats">
        <div>
          <span>💰 Қалған бюджет</span>
          <strong>{money(balance)}</strong>
        </div>

        <div>
          <span>🛍️ Жұмсалған қаражат</span>
          <strong>{money(spent)}</strong>
        </div>

        <div>
          <span>💎 Үнемделген ақша</span>
          <strong>{money(savedMoney)}</strong>
        </div>

        <div>
          <span>📦 Сатып алынған тауар</span>
          <strong>{cart.length} / 6</strong>
        </div>
      </div>

      <div className="percent-layout">

        <section>
          <h2>Дүкен сөресі</h2>

          <div className="percent-products">

            {products.map(product => {
              const purchased = cart.includes(product.id)

              return (
                <button
                  key={product.id}
                  className={
                    `percent-product
                    ${selected === product.id
                      ? 'percent-selected'
                      : ''}
                    ${purchased
                      ? 'percent-purchased'
                      : ''}`
                  }
                  onClick={() =>
                    selectProduct(product.id)
                  }
                >
                  <div className="percent-product-top">
                    <span className="percent-product-icon">
                      {product.icon}
                    </span>

                    <span className="percent-discount">
                      −{product.discount}%
                    </span>
                  </div>

                  <h3>{product.name}</h3>

                  <div className="percent-old-price">
                    {money(product.price)}
                  </div>

                  <div className="percent-new-price">
                    {purchased
                      ? money(finalPrice(product))
                      : '? ₸'}
                  </div>

                  <div className="percent-product-action">
                    {purchased
                      ? '✓ Сатып алынды'
                      : 'Бағасын есептеу →'}
                  </div>
                </button>
              )
            })}

          </div>
        </section>

        <aside className="percent-sidebar">

          <div className="percent-task">

            <h2>🧠 Есептеу панелі</h2>

            {!currentProduct ? (
              <p>
                Дүкен сөресінен кез келген
                тауарды таңда.
              </p>
            ) : (
              <>
                <div className="percent-chosen-icon">
                  {currentProduct.icon}
                </div>

                <h3>{currentProduct.name}</h3>

                <p>
                  Бастапқы баға:
                  {' '}{money(currentProduct.price)}
                </p>

                <p>
                  Жеңілдік:
                  {' '}{currentProduct.discount}%
                </p>

                {cart.includes(currentProduct.id) ? (
                  <div className="percent-feedback correct">
                    ✓ Тауар сатып алынған.
                    <p>
                      Жаңа бағасы:
                      {' '}{money(finalPrice(currentProduct))}
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={event => {
                      event.preventDefault()
                      checkAnswer()
                    }}
                  >
                    <label htmlFor="percent-answer">
                      Жеңілдіктен кейінгі бағасы қанша?
                    </label>

                    <input
                      id="percent-answer"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Жауабыңды енгіз"
                      value={answer}
                      onChange={event => {
                        setAnswer(event.target.value)
                        setMessage('')
                      }}
                    />

                    <button
                      type="submit"
                      className="percent-buy"
                    >
                      🛒 Сатып алу
                    </button>

                    <button
                      type="button"
                      className="percent-hint-button"
                      onClick={() =>
                        setShowHint(previous => !previous)
                      }
                    >
                      💡 {showHint
                        ? 'Көмекті жасыру'
                        : 'Көмек алу'}
                    </button>

                    {showHint && (
                      <div className="percent-hint">
                        <p>Мына өрнекті есепте:</p>

                        {currentProduct.price} −
                        ({currentProduct.price} ×
                        {' '}{currentProduct.discount} / 100)
                      </div>
                    )}

                    <p className="percent-attempts">
                      Қате әрекеттер: {attempts}
                    </p>
                  </form>
                )}

                {message && (
                  <div
                    role="status"
                    className={
                      `percent-feedback
                      ${success ? 'correct' : 'wrong'}`
                    }
                  >
                    {message}
                  </div>
                )}
              </>
            )}

          </div>

          <div className="percent-cart">
            <h2>🛍️ Сауда себеті</h2>

            {purchasedProducts.length === 0 ? (
              <p>Себет әзірге бос.</p>
            ) : (
              purchasedProducts.map(product => (
                <div
                  className="percent-cart-item"
                  key={product.id}
                >
                  <span>
                    {product.icon} {product.name}
                  </span>

                  <strong>
                    {money(finalPrice(product))}
                  </strong>
                </div>
              ))
            )}

            <div className="percent-cart-total">
              <span>Барлығы:</span>
              <strong>{money(spent)}</strong>
            </div>
          </div>

        </aside>

      </div>

      <div className="percent-progress">

        <h2>🏆 Миссия нәтижесі</h2>

        <p>
          Орындалған тапсырмалар:
          {' '}{cart.length} / 6
        </p>

        <div className="percent-progress-track">
          <div style={{ width: `${progress}%` }} />
        </div>

        {cart.length === products.length && (
          <div className="percent-victory">
            <div>🏅</div>

            <h2>Пайыздар шебері!</h2>

            <p>
              Барлық тапсырманы сәтті орындадың!
            </p>

            <p>
              Сен {money(savedMoney)} үнемдедің.
            </p>

            <strong>
              Жинаған марапатың: {rewarded.length * 50} XP
            </strong>
          </div>
        )}

        <button
          className="percent-reset"
          onClick={resetGame}
        >
          ↻ Ойынды қайта бастау
        </button>

      </div>

    </div>
  )
}
