import React, { useState } from 'react'
import logoImage from '../../logo.png'

export default function LoginSignup({ onLoginComplete, onBackToLanding, onClose, onShowTerms, onShowPrivacy, modal, showToast }) {

  const [formData, setFormData] = useState({
    identifier: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showOtp, setShowOtp] = useState(false)
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [timer, setTimer] = useState(24)

  const API_BASE = 'http://localhost:8000/api'

  const handleChange = (event) => {
    setFormData({ identifier: event.target.value })
    setError('')
  }

  const handleOtpChange = (value, index) => {
    if (isNaN(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.substring(value.length - 1)
    setOtp(newOtp)

    // Auto-focus next input
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`)
      if (nextInput) nextInput.focus()
    }
  }

  const validateForm = () => {
    if (!formData.identifier.trim()) {
      setError('Please enter a valid Phone number or Email Id')
      return false
    }
    return true
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!validateForm()) return
    
    setLoading(true)
    setTimeout(() => {
      setShowOtp(true)
      setLoading(false)
      setTimer(24)
    }, 800)
  }

  const handleOtpSubmit = async (e) => {
    e.preventDefault()
    const enteredOtp = otp.join('')
    
    if (enteredOtp !== '123456') {
      if (showToast) {
        showToast('Please Enter Valid OTP.', 'error')
      } else {
        setError('Invalid OTP. Please try 123456')
      }
      return
    }

    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.identifier,
          email: formData.identifier.includes('@') ? formData.identifier : `${formData.identifier}@example.com`
        })
      })

      if (!response.ok) throw new Error('Failed to proceed.')

      const user = await response.json()
      localStorage.setItem('userId', user.id)
      localStorage.setItem('username', user.username || formData.identifier)
      onLoginComplete(user)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  React.useEffect(() => {
    let interval = null
    if (showOtp && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [showOtp, timer])

  const handleGuestLogin = async () => {
    setLoading(true)
    try {
      const response = await fetch(`${API_BASE}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: `guest_${Date.now()}`,
          email: `guest_${Date.now()}@example.com`
        })
      })
      const user = await response.json()
      localStorage.setItem('userId', user.id)
      localStorage.setItem('username', 'Guest User')
      onLoginComplete(user.id)
    } catch (guestError) {
      setError('Failed to create guest account')
    } finally {
      setLoading(false)
    }
  }

  // Icons for the BigBasket replica
  const Icons = {
    Quality: () => (
      <svg width="44" height="44" viewBox="0 0 64 50" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="32" cy="17" r="15" fill="#fff"/><path fillRule="evenodd" clipRule="evenodd" d="M31.234 22.863c-.252.465-1.146 1.855-2.22 1.465a.15.15 0 0 0-.102 0c-1.074.39-1.969-1-2.22-1.465-.408-.756-.887-2.141-.155-3.188.809-1.157 2.007-.436 2.339-.212a.155.155 0 0 0 .174 0c.332-.224 1.53-.945 2.338.212.732 1.047.254 2.432-.154 3.188Zm.776-3.646c-.559-.8-1.26-.968-1.75-.968a2.44 2.44 0 0 0-.694.107.161.161 0 0 1-.203-.177c.04-.332.111-.741.236-1.158a.329.329 0 0 0-.194-.4l-.119-.046a.317.317 0 0 0-.416.21c-.136.451-.233 1.117-.276 1.445a.159.159 0 0 1-.203.136 2.456 2.456 0 0 0-.725-.117c-.49 0-1.191.168-1.75.968-.437.625-.605 1.41-.486 2.272.106.768.417 1.43.593 1.755.246.454 1.152 1.938 2.509 1.938.145 0 .289-.017.43-.052.143.035.287.052.432.052 1.356 0 2.263-1.483 2.509-1.938.175-.326.486-.987.593-1.755.119-.861-.05-1.647-.486-2.273Z" fill="#606060"/></svg>
    ),
    OnTime: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#606060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
    ),
    Return: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#606060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5"/><path d="M21 3L14 10"/><path d="M10 21H5v-5"/><path d="M5 21l7-7"/></svg>
    ),
    FreeDelivery: () => (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#606060" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
    ),
    Apple: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#303030"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.1 2.48-1.34.03-1.77-.79-3.31-.79-1.53 0-2.01.77-3.27.82-1.31.05-2.31-1.32-3.14-2.53C4.19 17 2.89 12.39 4.3 9.94c.7-1.22 1.96-1.99 3.33-2.01 1.04-.02 2.02.71 2.66.71.64 0 1.83-.89 3.09-.76.53.02 2.02.21 2.97 1.61-.08.05-1.78 1.04-1.76 3.12.02 2.5 2.11 3.39 2.14 3.4-.02.06-.34 1.15-1.02 2.49zM13.2 5.4c.56-.68.94-1.63.84-2.57-.81.03-1.79.54-2.37 1.22-.53.59-.99 1.56-.87 2.47.9.07 1.81-.46 2.4-1.12z"/></svg>
    ),
    PlayStore: () => (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#303030"><path d="M3 20.5V3.5C3 2.9 3.4 2.4 4 2.4c.2 0 .4.1.6.2l15.1 8.4c.5.3.7.9.4 1.4-.1.1-.2.2-.4.3L4.6 21.1c-.5.3-1.1.1-1.4-.4-.1-.1-.2-.4-.2-.7z"/></svg>
    )
  }





  if (modal) {
    return (
      <div className="bb-modal-root" style={{ fontFamily: 'ProximaNova, Helvetica, Arial, sans-serif', width: '642px', height: '393px', padding: '28px', boxSizing: 'border-box', position: 'relative' }}>
        <div style={{ flexDirection: 'row', display: 'flex', background: '#fff', borderRadius: '12px', overflow: 'visible', boxShadow: '0 24px 50px rgba(0,0,0,0.2)', width: '586px', height: '337px' }}>
          {/* Left Panel */}
          <div style={{ width: '210px', height: '337px', backgroundColor: 'rgb(238, 238, 238)', borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px', padding: '34px 0px 24px 0px', display: 'flex', flexDirection: 'column', alignItems: 'center', boxSizing: 'border-box' }}>
            <span style={{ color: 'rgb(102, 82, 0)', fontSize: '12px', fontWeight: '400', marginBottom: '16px', textAlign: 'center', width: '100%' }}>Why choose Bigbasket?</span>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 20px', borderBottom: '0.8px solid #ccc', paddingBottom: '20px', width: '150px' }}>
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '50px', height: '50px', background: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' }}>
                   <Icons.Quality />
                </div>
                <span style={{ fontSize: '10px', color: '#606060', fontWeight: '600' }}>Quality</span>
              </div>
              
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '50px', height: '50px', background: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' }}>
                  <Icons.OnTime />
                </div>
                <span style={{ fontSize: '10px', color: '#606060', fontWeight: '600' }}>On time</span>
              </div>

              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '50px', height: '50px', background: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' }}>
                  <Icons.Return />
                </div>
                <span style={{ fontSize: '10px', color: '#606060', fontWeight: '600', lineHeight: '1.1' }}>Return Policy</span>
              </div>

              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ width: '50px', height: '50px', background: '#fff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '4px' }}>
                  <Icons.FreeDelivery />
                </div>
                <span style={{ fontSize: '10px', color: '#606060', fontWeight: '600', lineHeight: '1.1' }}>Free Delivery</span>
              </div>
            </div>

            <div style={{ marginTop: '16px', width: '150px' }}>
              <p style={{ fontSize: '9px', color: 'rgb(48, 48, 48)', marginBottom: '8px', textAlign: 'center' }}>Find us on</p>
              <div style={{ display: 'flex', gap: '8px', justifyContent: 'center' }}>
                <div style={{ background: '#fff', padding: '6px', borderRadius: '6px', border: '0.5px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px' }}><Icons.PlayStore /></div>
                <div style={{ background: '#fff', padding: '6px', borderRadius: '6px', border: '0.5px solid #000', display: 'flex', alignItems: 'center', justifyContent: 'center', width: '32px', height: '32px' }}><Icons.Apple /></div>
              </div>
            </div>
          </div>

          {/* Right Panel */}
          <div style={{ width: '376px', height: '337px', backgroundColor: 'rgb(0, 0, 0)', borderTopRightRadius: '12px', borderBottomRightRadius: '12px', padding: '24px 48px', position: 'relative', color: '#fff', boxSizing: 'border-box' }}>
            {!showOtp ? (
              <>
                <div style={{ marginBottom: '32px' }}>
                  <h1 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '2px' }}>Login/ Sign up</h1>
                  <div style={{ display: 'inline-block' }}>
                    <p style={{ fontSize: '12px', color: '#e6e6e6', marginBottom: '4px' }}>Using OTP</p>
                    <div style={{ height: '1.6px', background: '#ff8800', width: '100%', borderRadius: '24px' }}></div>
                  </div>
                </div>

                <form onSubmit={handleSubmit}>
                  <div style={{ marginBottom: '20px', position: 'relative' }}>
                    <input
                      type="text"
                      placeholder="Enter Phone number/ Email Id"
                      value={formData.identifier}
                      onChange={handleChange}
                      autoFocus
                      style={{
                        width: '100%',
                        padding: '10px',
                        fontSize: '14px',
                        borderRadius: '4px',
                        border: '0.8px solid rgb(96, 96, 96)',
                        background: '#fff',
                        color: '#303030',
                        outline: 'none',
                        boxShadow: 'none',
                        fontFamily: 'ProximaNova, Helvetica, Arial, sans-serif'
                      }}
                    />
                  </div>
                  {error && <p style={{ color: '#ff4444', fontSize: '11px', marginTop: '-15px', marginBottom: '10px' }}>{error}</p>}
                  <button
                    type="submit"
                    disabled={loading || !formData.identifier}
                    style={{
                      width: '100%',
                      height: '38px',
                      backgroundColor: 'rgb(204, 0, 0)',
                      color: '#fff',
                      border: '0.8px solid rgb(250, 230, 230)',
                      borderRadius: '4px',
                      fontWeight: '600',
                      fontSize: '15px',
                      cursor: 'pointer',
                      opacity: loading || !formData.identifier ? 0.3 : 1,
                      transition: '0.2s all',
                      fontFamily: 'ProximaNova, Helvetica, Arial, sans-serif'
                    }}
                  >
                    {loading ? 'Please wait...' : 'Continue'}
                  </button>
                </form>
              </>
            ) : (
              <>
                <div style={{ marginBottom: '24px' }}>
                  <h1 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px' }}>
                    Verify {formData.identifier.includes('@') ? 'Email Address' : 'Phone Number'}
                  </h1>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', borderBottom: '1.2px solid #ff8800', paddingBottom: '4px', width: 'fit-content' }}>
                    <span style={{ fontSize: '14px' }}>{formData.identifier}</span>
                    <button 
                      onClick={() => { setShowOtp(false); setError('') }} 
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                    </button>
                  </div>
                </div>


                <form onSubmit={handleOtpSubmit}>
                  <p style={{ fontSize: '12px', color: '#ccc', marginBottom: '8px' }}>Enter OTP</p>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        id={`otp-${idx}`}
                        type="text"
                        maxLength="1"
                        value={digit}
                        onChange={(e) => handleOtpChange(e.target.value, idx)}
                        onKeyDown={(e) => {
                          if (e.key === 'Backspace' && !digit && idx > 0) {
                            document.getElementById(`otp-${idx - 1}`).focus()
                          }
                        }}
                        style={{
                          width: '32px',
                          height: '38px',
                          textAlign: 'center',
                          fontSize: '18px',
                          fontWeight: '700',
                          borderRadius: '6px',
                          border: 'none',
                          background: '#fff',
                          color: '#000',
                          outline: 'none'
                        }}
                      />
                    ))}
                  </div>
                  {error && <p style={{ color: '#ff4444', fontSize: '11px', marginTop: '-10px', marginBottom: '10px' }}>{error}</p>}
                  <button
                    type="submit"
                    disabled={loading || otp.join('').length < 6}
                    style={{
                      width: '100%',
                      height: '38px',
                      backgroundColor: otp.join('').length === 6 ? 'rgb(120, 0, 0)' : 'rgba(204, 0, 0, 0.2)',
                      color: otp.join('').length === 6 ? '#fff' : 'rgba(255, 255, 255, 0.3)',
                      border: 'none',
                      borderRadius: '4px',
                      fontWeight: '700',
                      fontSize: '15px',
                      cursor: otp.join('').length === 6 ? 'pointer' : 'not-allowed',
                      transition: '0.3s all'
                    }}
                  >
                    {loading ? 'Verifying...' : 'Verify & Continue'}
                  </button>
                  <p style={{ textAlign: 'center', marginTop: '12px', fontSize: '13px', color: 'rgb(255, 68, 68)' }}>
                    Resend OTP in 00:{timer < 10 ? `0${timer}` : timer}
                  </p>
                </form>
              </>
            )}

            <div style={{ fontSize: '11px', color: 'rgb(112, 112, 112)', lineHeight: '1.4', textAlign: 'center', marginTop: '16px' }}>
              <p style={{ marginBottom: '6px' }}>
                By continuing, I accept TCP - <a href="#" style={{ color: 'rgb(112, 112, 112)', textDecoration: 'underline' }}>bigbasket's Terms and Conditions</a> & <a href="#" style={{ color: 'rgb(112, 112, 112)', textDecoration: 'underline' }}>Privacy Policy</a>
              </p>
              <p>
                This site is protected by reCAPTCHA and the Google <a href="#" style={{ color: 'rgb(112, 112, 112)', textDecoration: 'underline' }}>Privacy Policy</a> and <a href="#" style={{ color: 'rgb(112, 112, 112)', textDecoration: 'underline' }}>Terms of Service</a> apply.
              </p>
            </div>

            {/* Floating Close Button */}
            <div style={{ position: 'absolute', top: '0px', right: '0px' }}>
              <button
                onClick={onClose}
                type="button"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'none',
                  color: '#222',
                  border: '0',
                  cursor: 'pointer',
                  padding: '0'
                }}
              >
                <svg width="30" height="30" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path fillRule="evenodd" clipRule="evenodd" d="m16.768 15 5.366-5.366a1.249 1.249 0 1 0-1.768-1.768L15 13.233 9.634 7.865a1.249 1.249 0 1 0-1.768 1.768L13.233 15l-5.367 5.366a1.249 1.249 0 1 0 1.768 1.768L15 16.767l5.366 5.367a1.247 1.247 0 0 0 1.768 0 1.249 1.249 0 0 0 0-1.768L16.768 15Z" fill="#fff"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Page version (non-modal)
  return (
    <div className="login-signup-page" style={{ fontFamily: 'ProximaNova, Helvetica, Arial, sans-serif' }}>
      <div className="login-container" style={{ maxWidth: '500px' }}>
        <button className="back-button" onClick={onBackToLanding} type="button">Back to shop</button>
        <div className="login-card" style={{ background: '#000', color: '#fff', borderRadius: '12px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}>
          <div style={{ padding: '40px' }}>
             <div style={{ marginBottom: '24px', textAlign: 'center' }}>
              <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '8px', color: '#fff' }}>Login/ Sign up</h1>
              <div style={{ display: 'inline-block' }}>
                <p style={{ fontSize: '14px', color: '#ccc', marginBottom: '4px' }}>Quick login using OTP</p>
                <div style={{ height: '2px', background: '#ff8800', width: '100%' }}></div>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              {error && <div className="error-message">{error}</div>}
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Enter Phone number/ Email Id"
                  value={formData.identifier}
                  onChange={handleChange}
                  className="style-87"
                  style={{ background: '#fff', color: '#000', borderRadius: '8px', padding: '14px' }}
                />
              </div>
              <button
                type="submit"
                className="style-89"
                disabled={loading}
                style={{ borderRadius: '8px', height: '50px', marginTop: '10px' }}
              >
                {loading ? 'Loading...' : 'Continue'}
              </button>
            </form>

            <div className="divider" style={{ color: '#666' }}>or</div>
            <button
              type="button"
              className="guest-button"
              onClick={handleGuestLogin}
              disabled={loading}
              style={{ color: '#fff', borderColor: '#444', borderRadius: '8px', padding: '12px' }}
            >
              Continue as Guest
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
