import { useState, type FormEvent } from 'react'
import './AuthDemo.css'
import './AuthDemo.extra.css'

type Step = 'phone' | 'card' | 'caught'

const SAVED_LOGIN_KEY = 'max:demo-login'

function formatPhone(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 11)
  const withoutCountry = digits.startsWith('7') || digits.startsWith('8') ? digits.slice(1) : digits
  const rest = withoutCountry.slice(0, 10)

  let result = '+7'
  if (rest.length > 0) result += ' ' + rest.slice(0, 3)
  if (rest.length > 3) result += ' ' + rest.slice(3, 6)
  if (rest.length > 6) result += '-' + rest.slice(6, 8)
  if (rest.length > 8) result += '-' + rest.slice(8, 10)
  return result
}

function formatCard(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 16)
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ')
}

function formatPassport(raw: string) {
  const digits = raw.replace(/\D/g, '').slice(0, 10)
  const series = digits.slice(0, 4)
  const number = digits.slice(4)
  return number ? `${series} ${number}` : series
}

function readSavedLogin() {
  try {
    return localStorage.getItem(SAVED_LOGIN_KEY) ?? ''
  } catch {
    return ''
  }
}

function saveLogin(phone: string) {
  try {
    localStorage.setItem(SAVED_LOGIN_KEY, phone)
  } catch {
    // приватный режим — просто не запоминаем
  }
}

function isValidPassword(value: string) {
  return /^(?=.*[a-zA-Zа-яА-Я])(?=.*\d).{8,}$/.test(value)
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M3 3l18 18" />
      <path d="M10.6 5.2A11 11 0 0 1 12 5c6.4 0 10 7 10 7a18 18 0 0 1-2.7 3.6" />
      <path d="M6.7 6.7A18 18 0 0 0 2 12s3.6 7 10 7a11 11 0 0 0 4.1-.8" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  )
}

export function AuthDemo() {
  const [step, setStep] = useState<Step>('phone')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState(() => readSavedLogin())
  const [password, setPassword] = useState('')
  const [remember, setRemember] = useState(() => readSavedLogin().length > 0)
  const [card, setCard] = useState('')
  const [cvv, setCvv] = useState('')
  const [passport, setPassport] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showCvv, setShowCvv] = useState(false)

  const phoneDigits = phone.replace(/\D/g, '')
  const cardDigits = card.replace(/\D/g, '')
  const passportDigits = passport.replace(/\D/g, '')
  const cardStepFilled =
    cardDigits.length === 16 && cvv.length === 3 && passportDigits.length === 10

  // Логин подставляется в инициализаторах состояния выше, без эффекта.

  function handlePhoneSubmit(event: FormEvent) {
    event.preventDefault()
    setNotice('')
    if (name.trim().length < 1) {
      setError('Введите имя - хотя бы 1 символ')
      return
    }
    if (phoneDigits.length < 11) {
      setError('Введите номер телефона полностью')
      return
    }
    if (!isValidPassword(password)) {
      setError('Пароль: минимум 8 символов, хотя бы одна буква и одна цифра')
      return
    }
    setError('')
    if (remember) {
      saveLogin(phone)
    }
    setStep('card')
  }

  function handleCardSubmit(event: FormEvent) {
    event.preventDefault()
    if (!cardStepFilled) return
    setStep('caught')
  }

  function handleSocial(provider: string) {
    setNotice(`Вход через «${provider}» в демо не подключён — используйте телефон и пароль`)
  }

  function clearError() {
    if (error) setError('')
  }

  function goBack() {
    setError('')
    setNotice('')
    setShowCvv(false)
    setStep('phone')
  }

  function restart() {
    setName('')
    setPhone('')
    setPassword('')
    setRemember(false)
    setCard('')
    setCvv('')
    setPassport('')
    setError('')
    setNotice('')
    setShowCvv(false)
    setShowPassword(false)
    setStep('phone')
  }

  return (
    <div className="demo-page">
      <header className="demo-header">
        <div className="demo-logo">MAX</div>
      </header>

      <main className="demo-card">
        <div className="demo-steps" aria-hidden="true">
          <i className="is-done" />
          <i className={step === 'phone' ? '' : 'is-done'} />
          <i className={step === 'caught' ? 'is-done' : ''} />
        </div>

        {step === 'phone' && (
          <form onSubmit={handlePhoneSubmit} className="demo-zone" noValidate>
            <h1>Вход в мессенджер Max</h1>

            <ul className="demo-socials" aria-label="Вход через соцсети">
              <li>
                <button
                  type="button"
                  className="demo-social"
                  data-provider="Max"
                  onClick={() => handleSocial('Max')}
                >
                  <span className="demo-social__badge" aria-hidden="true">
                    M
                  </span>
                  Max
                </button>
              </li>
              <li>
                <button
                  type="button"
                  className="demo-social"
                  data-provider="Госуслуги"
                  onClick={() => handleSocial('Госуслуги')}
                >
                  <span className="demo-social__badge demo-social__badge--gos" aria-hidden="true">
                    Г
                  </span>
                  Госуслуги
                </button>
              </li>
            </ul>

            <p className="demo-divider">
              <span>или</span>
            </p>

            <div className="demo-field">
              <label htmlFor="demo-name">Имя</label>
              <input
                id="demo-name"
                className="demo-input"
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  clearError()
                }}
                placeholder="Владимир V"
                maxLength={30}
                autoComplete="given-name"
              />
            </div>

            <div className="demo-field">
              <label htmlFor="demo-phone">Телефон</label>
              <input
                id="demo-phone"
                className="demo-input"
                value={phone}
                onChange={(event) => {
                  setPhone(formatPhone(event.target.value))
                  clearError()
                }}
                placeholder="+7 800 555-35-35"
                inputMode="tel"
                autoComplete="tel"
              />
            </div>

            <div className="demo-field">
              <label htmlFor="demo-password">Пароль</label>
              <div className="demo-input-wrap">
                <input
                  id="demo-password"
                  className="demo-input demo-input-toggleable"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value)
                    clearError()
                  }}
                  placeholder="Минимум 8 символов"
                  autoComplete="current-password"
                  aria-describedby="demo-password-hint"
                />
                <button
                  type="button"
                  className="demo-eye"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
              <p className="demo-hint" id="demo-password-hint">
                8+ символов, хотя бы одна буква и одна цифра
              </p>
            </div>

            <label className="demo-check">
              <input
                type="checkbox"
                checked={remember}
                onChange={(event) => setRemember(event.target.checked)}
              />
              <span className="demo-check__box" aria-hidden="true" />
              Запомнить меня
            </label>

            <p className="demo-status" role="status" aria-live="polite">
              {notice}
            </p>
            {error && (
              <p className="demo-error" role="alert">
                {error}
              </p>
            )}

            <button className="demo-btn" type="submit">
              Продолжить
            </button>
          </form>
        )}

        {step === 'card' && (
          <form onSubmit={handleCardSubmit} className="demo-zone" noValidate>
            <h1>Цифровой рубль</h1>
            <p>
              Привет, {name.trim()}. Мы ввели цифровой рубль, это очень удобно, чтобы начать им пользоваться введите необходимые данные
            </p>
            <div className="demo-field">
              <label htmlFor="demo-card">Номер карты</label>
              <input
                id="demo-card"
                className="demo-input"
                value={card}
                onChange={(event) => setCard(formatCard(event.target.value))}
                placeholder="1337 5678 6767 1111"
                inputMode="numeric"
                autoComplete="off"
              />
            </div>

            <div className="demo-row">
              <div className="demo-field">
                <label htmlFor="demo-cvv">CVC</label>
                <div className="demo-input-wrap">
                  <input
                    id="demo-cvv"
                    className="demo-input demo-input-toggleable"
                    type={showCvv ? 'text' : 'password'}
                    value={cvv}
                    onChange={(event) => setCvv(event.target.value.replace(/\D/g, '').slice(0, 3))}
                    placeholder="•••"
                    inputMode="numeric"
                    autoComplete="off"
                  />
                  <button
                    type="button"
                    className="demo-eye"
                    onClick={() => setShowCvv((visible) => !visible)}
                    aria-label={showCvv ? 'Скрыть CVC' : 'Показать CVC'}
                    aria-pressed={showCvv}
                  >
                    {showCvv ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
              </div>
              <div className="demo-field">
                <label htmlFor="demo-passport">Паспорт: серия и номер</label>
                <input
                  id="demo-passport"
                  className="demo-input"
                  value={passport}
                  onChange={(event) => setPassport(formatPassport(event.target.value))}
                  placeholder="0000 000000"
                  inputMode="numeric"
                  autoComplete="off"
                />
              </div>
            </div>
            <div className="demo-badge">
              <span aria-hidden="true">✅</span>
              Все данные защищены государством
            </div>

            <button className="demo-btn" type="submit" disabled={!cardStepFilled}>
              Зарегестрироваться
            </button>
            <button className="demo-btn demo-btn-ghost" type="button" onClick={goBack}>
              Назад
            </button>
          </form>
        )}

        {step === 'caught' && (
          <div className="demo-zone">
            <h1>Вот вы и попались!!!</h1>
            <h2>Я украл все ваши данные</h2>
            <p className="demo-sub-ink">
              Ладно, вы человек хороший, нажмите кнопку ниже и ваши данные никуда не попадут
            </p>

            <button className="demo-btn" type="button" onClick={restart}>
              абоба
            </button>
          </div>
        )}
      </main>

      <footer className="demo-footer">
        Шуточная форма для учебной работы · данные никуда не отправляются
      </footer>
    </div>
  )
}
