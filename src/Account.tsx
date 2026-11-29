
import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'
import './Account.css'

interface Props {
  xp: number
  onBack: () => void
}

interface Profile {
  id: string
  full_name: string
  grade: string
  role: 'student' | 'teacher'
  xp: number
}

export default function Account({ xp, onBack }: Props) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [students, setStudents] = useState<Profile[]>([])
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [grade, setGrade] = useState('7')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const client = supabase

    if (!client) {
      setLoading(false)
      return
    }

    let active = true

    client.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        setLoading(false)
      }
    })

    const { data } = client.auth.onAuthStateChange(
      (_, currentSession) => {
        if (active) {
          setSession(currentSession)
          setProfile(null)
          setStudents([])
        }
      }
    )

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    const client = supabase
    if (!client || !session) return

    let active = true

    async function load() {
      if (!client || !session) return

      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .single()

      if (!active) return

      if (error) {
        setMessage(error.message)
        return
      }

      const userProfile = data as Profile
      setProfile(userProfile)

      if (userProfile.role === 'teacher') {
        const result = await client
          .from('profiles')
          .select('*')
          .eq('role', 'student')
          .order('xp', { ascending: false })

        if (!active) return

        if (result.error) {
          setMessage(result.error.message)
        } else {
          setStudents((result.data || []) as Profile[])
        }
      }
    }

    void load()

    return () => {
      active = false
    }
  }, [session])

  async function authenticate() {
    if (!supabase) return

    if (!email.trim() || password.length < 8) {
      setMessage('Email және кемінде 8 таңбалы құпиясөз енгіз.')
      return
    }

    if (mode === 'register' && !name.trim()) {
      setMessage('Аты-жөніңді енгіз.')
      return
    }

    setBusy(true)
    setMessage('')

    try {
      if (mode === 'register') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name,
              grade,
            },
            emailRedirectTo: window.location.origin,
          },
        })

        if (error) throw error

        setMessage('Тіркелу сұранысы қабылданды. Поштаңды тексер.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        setMessage('')
      }
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Қате орын алды.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function saveXP() {
    if (!supabase || !session || !profile) return

    setBusy(true)

    const value = Math.max(profile.xp, xp)

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          xp: value,
          updated_at: new Date().toISOString(),
        })
        .eq('id', session.user.id)

      if (error) throw error

      setProfile({ ...profile, xp: value })
      setMessage('Нәтиже деректер базасына сақталды!')
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : 'Сақтау қатесі.'
      )
    } finally {
      setBusy(false)
    }
  }

  async function logout() {
    if (!supabase) return

    const { error } = await supabase.auth.signOut()

    if (error) {
      setMessage(error.message)
      return
    }

    setSession(null)
    setProfile(null)
    setStudents([])
    setMessage('')
  }

  const totalXP = students.reduce((sum, s) => sum + s.xp, 0)

  return (
    <div className="ac-page">
      <div className="ac-top">
        <button onClick={onBack}>← Басты бет</button>
        <strong>⚡ EduQuest STEM</strong>
      </div>

      <h1>👤 Жеке кабинет</h1>

      {!supabase && (
        <div className="ac-panel">
          <h2>Жергілікті режим</h2>
          <p>Supabase әлі қосылмаған.</p>
          <p>Жиналған XP: {xp}</p>
          <p>Деңгей: {Math.floor(xp / 200) + 1}</p>
        </div>
      )}

      {supabase && loading && <p>Жүктелуде...</p>}

      {supabase && !loading && !session && (
        <section className="ac-panel ac-auth">
          <div className="ac-tabs">
            <button
              className={mode === 'login' ? 'active' : ''}
              onClick={() => {
                setMode('login')
                setMessage('')
              }}>
              Кіру
            </button>

            <button
              className={mode === 'register' ? 'active' : ''}
              onClick={() => {
                setMode('register')
                setMessage('')
              }}>
              Тіркелу
            </button>
          </div>

          <form onSubmit={e => {
            e.preventDefault()
            void authenticate()
          }}>

            {mode === 'register' && (
              <>
                <label>Аты-жөні</label>
                <input value={name}
                  required
                  onChange={e => setName(e.target.value)}
                  placeholder="Аты-жөніңіз" />

                <label>Сынып</label>
                <select value={grade}
                  onChange={e => setGrade(e.target.value)}>
                  {[5, 6, 7, 8, 9, 10, 11].map(n => (
                    <option key={n} value={n}>{n}-сынып</option>
                  ))}
                </select>
              </>
            )}

            <label>Электрондық пошта</label>
            <input type="email"
              required
              value={email}
              autoComplete="email"
              onChange={e => setEmail(e.target.value)}
              placeholder="Email" />

            <label>Құпиясөз</label>
            <input type="password"
              required
              minLength={8}
              value={password}
              autoComplete={mode === 'login'
                ? 'current-password' : 'new-password'}
              onChange={e => setPassword(e.target.value)}
              placeholder="Кемінде 8 таңба" />

            <button className="ac-primary"
              type="submit" disabled={busy}>
              {busy ? 'Күте тұрыңыз...' :
                mode === 'login' ? 'Кіру' : 'Аккаунт ашу'}
            </button>
          </form>
        </section>
      )}

      {session && !profile && (
        <section className="ac-panel">
          <p>Профиль жүктелуде...</p>
          <button onClick={logout}>Шығу</button>
        </section>
      )}

      {session && profile && (
        <>
          <section className="ac-panel">
            <div className="ac-top">
              <div>
                <h2>{profile.full_name || session.user.email}</h2>
                <p>
                  {profile.role === 'teacher'
                    ? 'Мұғалім' : `${profile.grade}-сынып оқушысы`}
                </p>
              </div>
              <button onClick={logout}>Шығу</button>
            </div>
          </section>

          {profile.role === 'student' && (
            <>
              <div className="ac-stats">
                <div>
                  <span>Жергілікті XP</span>
                  <strong>{xp}</strong>
                </div>
                <div>
                  <span>Сақталған XP</span>
                  <strong>{profile.xp}</strong>
                </div>
                <div>
                  <span>Деңгей</span>
                  <strong>
                    {Math.floor(Math.max(xp, profile.xp) / 200) + 1}
                  </strong>
                </div>
              </div>

              <section className="ac-panel">
                <h2>🏆 Менің жетістіктерім</h2>
                <p>Келесі деңгейге дейінгі прогресс</p>

                <progress
                  value={Math.max(xp, profile.xp) % 200}
                  max="200" />

                <p>
                  {Math.max(xp, profile.xp) % 200}/200 XP
                </p>

                <button className="ac-primary"
                  disabled={busy}
                  onClick={saveXP}>
                  ☁ Нәтижені сақтау
                </button>

                <button onClick={onBack}>
                  Ойындарға оралу →
                </button>
              </section>
            </>
          )}

          {profile.role === 'teacher' && (
            <>
              <h2>📊 Мұғалімнің бақылау панелі</h2>

              <div className="ac-stats">
                <div>
                  <span>Оқушылар</span>
                  <strong>{students.length}</strong>
                </div>
                <div>
                  <span>Жалпы XP</span>
                  <strong>{totalXP}</strong>
                </div>
                <div>
                  <span>Орташа XP</span>
                  <strong>
                    {students.length
                      ? Math.round(totalXP / students.length) : 0}
                  </strong>
                </div>
              </div>

              <section className="ac-panel">
                <h2>Оқушылар нәтижелері</h2>

                <div className="ac-table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>№</th>
                        <th>Оқушы</th>
                        <th>Сынып</th>
                        <th>XP</th>
                        <th>Деңгей</th>
                      </tr>
                    </thead>

                    <tbody>
                      {students.map((s, i) => (
                        <tr key={s.id}>
                          <td>{i + 1}</td>
                          <td>{s.full_name}</td>
                          <td>{s.grade}</td>
                          <td>{s.xp}</td>
                          <td>{Math.floor(s.xp / 200) + 1}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {students.length === 0 && (
                  <p>Әзірге оқушылар тіркелмеген.</p>
                )}
              </section>
            </>
          )}
        </>
      )}

      {message && (
        <div className="ac-message" role="status">{message}</div>
      )}
    </div>
  )
}
