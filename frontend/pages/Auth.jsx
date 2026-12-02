import { useEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import axios from 'axios'
import { setAccessToken } from '../src/features/authSlice.js'
import userIcon from '../public/auth-user.svg'
import genderIcon from '../public/auth-gender.svg'
import dateOfBirthIcon from '../public/auth-date-of-birth.svg'
import emailIcon from '../public/auth-email.svg'
import lockIcon from '../public/auth-lock.svg'
import eyeIcon from '../public/auth-eye.svg'
import eyeOffIcon from '../public/auth-eye-off.svg'
import './Auth.css'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'


function Auth() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const mode = searchParams.get('mode') === 'signup' ? 'signup' : 'login'
  const [showPassword, setShowPassword] = useState(false)
  const [dateInputType, setDateInputType] = useState('text')
  const [signup, setSignup] = useState({ data: null, role: '', subRole: '', error: '', submitting: false })
  const [showSuccess, setShowSuccess] = useState(false)
  const formRef = useRef(null)
  const isLogin = mode === 'login'
  const signupStage = Boolean(signup.data)

  function updateSignup(changes) {
    setSignup((current) => ({ ...current, ...changes }))
  }

  async function handleLoginSubmit(event) {
    event.preventDefault()
    const { email, password } = Object.fromEntries(new FormData(event.currentTarget))
    updateSignup({ error: '', submitting: true })

    try {
      const { data } = await axios.post(
        `${API_URL}/api/auth/login`,
        { email, password },
        { withCredentials: true },
      )
      dispatch(setAccessToken(data.accessToken))
      navigate('/dashboard')
    } catch (error) {
      updateSignup({ error: error.response?.data?.message || 'Unable to log in.' })
    } finally {
      updateSignup({ submitting: false })
    }
  }

  useEffect(() => {
    const animation = formRef.current?.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: 580, easing: 'ease-out' },
    )
    return () => animation?.cancel()
  }, [mode])

  async function handleSignupSubmit(event) {
    event.preventDefault()
    if (isLogin) return
    if (signupStage) {
      await createAccount(signup.role, signup.role === 'team_member' ? signup.subRole : null)
      return
    }

    const fields = Object.fromEntries(new FormData(event.currentTarget))
    updateSignup({ error: '', submitting: true })

    try {
      await axios.post(`${API_URL}/api/auth/signup/verify-email`, fields)
      updateSignup({ data: fields })
    } catch (error) {
      updateSignup({ error: error.response?.data?.message || 'Unable to verify your sign-up details.' })
    } finally {
      updateSignup({ submitting: false })
    }
  }

  async function createAccount(role, subRole = null) {
    if (!signup.data || signup.submitting) 
      return

    updateSignup({ error: '', submitting: true })

    try {
      await axios.post(`${API_URL}/api/auth/signup`, {
        ...signup.data,
        role,
        sub_role: subRole,
      })  
      setShowSuccess(true)
      setSignup({ data: null, role: '', subRole: '', error: '', submitting: false })
      setSearchParams({ mode: 'login' })
    } catch (error) {
      updateSignup({ error: error.response?.data?.message || 'Unable to create your account.' })
    } finally {
      updateSignup({ submitting: false })
    }
  }

  function handleRoleChange(event) {
    const role = event.target.value
    updateSignup({ role, subRole: '', error: '' })
  }

  function changeMode(nextMode) {
    setSignup({ data: null, role: '', subRole: '', error: '', submitting: false })
    if (nextMode !== 'login') 
      setShowSuccess(false)
    setSearchParams({ mode: nextMode })
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-label="Proj.io account access">
        <aside className="auth-brand-panel">
          <a className="auth-brand" href="/" aria-label="Proj.io home">
            proj.io
          </a>
          <div className="auth-brand-copy">
            <h1>Plan. Collaborate.<br />Achieve More.</h1>
            <p>Your modern project management platform for seamless teamwork.</p>
          </div>
        </aside>

        <section className="auth-form-panel">
          <div className="auth-form-content">
            <div className="auth-tabs" role="tablist" aria-label="Account access">
              <button
                type="button"
                role="tab"
                aria-selected={isLogin}
                className={isLogin ? 'is-active' : ''}
                onClick={() => changeMode('login')}
              >
                Login
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={!isLogin}
                className={!isLogin ? 'is-active' : ''}
                onClick={() => changeMode('signup')}
              >
                Sign Up
              </button>
            </div>

            <div className="auth-form-heading">
              <h2>{isLogin ? 'Welcome Back' : 'Create Your Account'}</h2>
              <p>{isLogin ? 'Sign in to continue' : 'Sign up to get started'}</p>
            </div>

            <form
              ref={formRef}
              className={`auth-form${isLogin || signupStage ? ' auth-form-spaced' : ''}${signupStage ? ' auth-form-signup-role' : ''}`}
              onSubmit={isLogin ? handleLoginSubmit : handleSignupSubmit}
            >
              {isLogin && showSuccess && (
                <div
                  className="auth-alert"
                  role="status"
                  aria-live="polite"
                >
                  Sign-up successful. Please log in.
                </div>
              )}

              {!isLogin && !signupStage && (
                <label className="auth-input">
                  <span className="auth-input-icon" aria-hidden="true">
                    <img src={userIcon} alt="" />
                  </span>
                  <input type="text" name="name" placeholder="Full Name" autoComplete="name" required />
                </label>
              )}

              {!isLogin && !signupStage && (
                <label className="auth-input">
                  <span className="auth-input-icon" aria-hidden="true">
                    <img src={genderIcon} alt="" />
                  </span>
                  <select name="gender" defaultValue="" required aria-label="Gender">
                    <option value="" disabled>Gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                  </select>
                </label>
              )}

              {!isLogin && !signupStage && (
                <label className="auth-input">
                  <span className="auth-input-icon" aria-hidden="true">
                    <img src={dateOfBirthIcon} alt="" />
                  </span>
                  <input
                    type={dateInputType}
                    name="date_of_birth"
                    placeholder="Date of Birth"
                    autoComplete="bday"
                    aria-label="Date of birth"
                    onFocus={() => setDateInputType('date')}
                    onBlur={(event) => {
                      if (!event.target.value) setDateInputType('text')
                    }}
                    required
                  />
                </label>
              )}

              {(isLogin || !signupStage) && (
                <label className="auth-input">
                  <span className="auth-input-icon" aria-hidden="true">
                    <img src={emailIcon} alt="" />
                  </span>
                  <input type="email" name="email" placeholder="Email Address" autoComplete="email" required />
                </label>
              )}

              {(isLogin || !signupStage) && (
                <label className="auth-input">
                  <span className="auth-input-icon" aria-hidden="true">
                    <img src={lockIcon} alt="" />
                  </span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Password"
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <img src={showPassword ? eyeIcon : eyeOffIcon} alt="" />
                  </button>
                </label>
              )}

              {!isLogin && signupStage && (
                <>
                  <label className="auth-input auth-role-field">
                    <span className="auth-input-icon" aria-hidden="true">
                      <img src={userIcon} alt="" />
                    </span>
                    <select
                      name="role"
                      value={signup.role}
                      onChange={handleRoleChange}
                      disabled={signup.submitting}
                      required
                      aria-label="Role"
                    >
                      <option value="" disabled>Select role</option>
                      <option value="team_lead">Team Lead</option>
                      <option value="team_member">Team Member</option>
                    </select>
                  </label>

                  <label className="auth-input auth-role-field">
                    <span className="auth-input-icon" aria-hidden="true">
                      <img src={userIcon} alt="" />
                    </span>
                    <select
                      name="sub_role"
                      value={signup.subRole}
                      onChange={(event) => updateSignup({ subRole: event.target.value, error: '' })}
                      disabled={signup.role !== 'team_member' || signup.submitting}
                      required
                      aria-label="Sub-role"
                    >
                      <option value="" disabled>Select sub-role</option>
                      <option value="software_engineer">Software Engineer</option>
                      <option value="qa_tester">QA Engineer</option>
                    </select>
                  </label>
                </>
              )}

              {signup.error && (
                <p className="auth-error" role="alert">{signup.error}</p>
              )}

              {isLogin && (
                <div className="auth-form-options">
                </div>
              )}

              {(isLogin || !signupStage) && (
                <button type="submit" className="auth-submit" disabled={signup.submitting}>
                  {signup.submitting ? 'Please wait...' : isLogin ? 'Login' : 'Continue'}
                </button>
              )}
              {!isLogin && signupStage && (
                <button
                  type="submit"
                  className="auth-submit"
                  disabled={
                    signup.submitting
                    || !signup.role
                    || (signup.role === 'team_member' && !signup.subRole)
                  }
                >
                  {signup.submitting ? 'Please wait...' : 'Sign Up'}
                </button>
              )}
            </form>

            <p className="auth-switch">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              {' '}
              <button type="button" onClick={() => changeMode(isLogin ? 'signup' : 'login')}>
                {isLogin ? 'Sign up' : 'Login'}
              </button>
            </p>
          </div>
        </section>
      </section>
    </main>
  )
}

export default Auth
