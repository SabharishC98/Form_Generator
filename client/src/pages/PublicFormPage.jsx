import {useEffect, useMemo, useState} from 'react'
import {useParams} from 'react-router-dom'
import {api} from '../lib/api'

const isEmpty = (value) => value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0)

export default function PublicFormPage() {
  const {slug} = useParams()
  const [form, setForm] = useState(null)
  const [answers, setAnswers] = useState({})
  const [step, setStep] = useState(0)
  const [status, setStatus] = useState('loading')
  const [error, setError] = useState('')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    const fetchForm = async () => {
      try {
        const data = await api.getPublicForm(slug)
        setForm(data.form)
        setStatus('ready')
      } catch (err) {
        setError(err.message || 'Form not found.')
        setStatus('error')
      }
    }
    fetchForm()
  }, [slug])

  const progress = useMemo(() => {
    if (!form) return 0
    return Math.round(((step + 1) / form.questions.length) * 100)
  }, [form, step])

  if (status === 'loading') {
    return (
      <main className="page public-page">
        <div className="public-stage"><div className="spinner" /></div>
      </main>
    )
  }

  if (status === 'error') {
    return (
      <main className="page public-page">
        <div className="public-stage">
          <div className="public-error">
            <h2>😔 Oops</h2>
            <p>{error}</p>
          </div>
        </div>
      </main>
    )
  }

  if (status === 'submitted') {
    return (
      <main className="page public-page" style={form?.theme ? {'--form-accent': form.theme.accent, '--form-bg': form.theme.background, '--form-surface': form.theme.surface, '--form-text': form.theme.text} : {}}>
        <div className="public-stage">
          <div className="public-success">
            <div className="success-icon">✅</div>
            <h2>Thank you!</h2>
            <p>Your response has been submitted successfully.</p>
          </div>
        </div>
      </main>
    )
  }

  const question = form.questions[step]
  const isLast = step === form.questions.length - 1

  const validateCurrent = () => {
    if (question.required && isEmpty(answers[question.id])) {
      setValidationError('This field is required.')
      return false
    }
    setValidationError('')
    return true
  }

  const handleNext = () => {
    if (!validateCurrent()) return
    if (isLast) {
      handleSubmit()
    } else {
      setStep((prev) => prev + 1)
    }
  }

  const handleBack = () => {
    if (step > 0) {
      setValidationError('')
      setStep((prev) => prev - 1)
    }
  }

  const handleSubmit = async () => {
    if (!validateCurrent()) return
    setStatus('submitting')
    setError('')
    try {
      const payload = Object.entries(answers).map(([questionId, value]) => ({questionId, value}))
      await api.submitResponse(slug, payload)
      setStatus('submitted')
    } catch (err) {
      setError(err.message || 'Submission failed.')
      setStatus('ready')
    }
  }

  const updateAnswer = (value) => {
    setAnswers((prev) => ({...prev, [question.id]: value}))
    if (validationError) setValidationError('')
  }

  const handleCheckboxToggle = (optionValue) => {
    const current = Array.isArray(answers[question.id]) ? answers[question.id] : []
    const next = current.includes(optionValue)
      ? current.filter((v) => v !== optionValue)
      : [...current, optionValue]
    updateAnswer(next)
  }

  const renderInput = () => {
    const value = answers[question.id] ?? ''

    switch (question.type) {
      case 'short_text':
        return <input type="text" className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} placeholder={question.placeholder} autoFocus />
      case 'long_text':
        return <textarea className="public-input public-textarea" value={value} onChange={(e) => updateAnswer(e.target.value)} placeholder={question.placeholder} rows={4} autoFocus />
      case 'number':
        return <input type="number" className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} placeholder={question.placeholder} autoFocus />
      case 'email':
        return <input type="email" className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} placeholder={question.placeholder} autoFocus />
      case 'phone':
        return <input type="tel" className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} placeholder={question.placeholder} autoFocus />
      case 'url':
        return <input type="url" className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} placeholder={question.placeholder} autoFocus />
      case 'date':
        return <input type="date" className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} autoFocus />
      case 'select':
        return (
          <select className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} autoFocus>
            <option value="">{question.placeholder || 'Select an option…'}</option>
            {(question.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        )
      case 'radio':
        return (
          <div className="public-choices">
            {(question.options || []).map((o) => (
              <label key={o.value} className={`public-choice ${value === o.value ? 'selected' : ''}`}>
                <input type="radio" name={question.id} value={o.value} checked={value === o.value} onChange={(e) => updateAnswer(e.target.value)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        )
      case 'checkbox':
        return (
          <div className="public-choices">
            {(question.options || []).map((o) => (
              <label key={o.value} className={`public-choice ${(Array.isArray(value) ? value : []).includes(o.value) ? 'selected' : ''}`}>
                <input type="checkbox" checked={(Array.isArray(value) ? value : []).includes(o.value)} onChange={() => handleCheckboxToggle(o.value)} />
                <span>{o.label}</span>
              </label>
            ))}
          </div>
        )
      default:
        return <input type="text" className="public-input" value={value} onChange={(e) => updateAnswer(e.target.value)} placeholder={question.placeholder} autoFocus />
    }
  }

  const themeVars = form.theme ? {
    '--form-accent': form.theme.accent,
    '--form-bg': form.theme.background,
    '--form-surface': form.theme.surface,
    '--form-text': form.theme.text
  } : {}

  return (
    <main className="page public-page" style={themeVars}>
      <div className="public-stage">
        {/* Progress bar */}
        <div className="public-progress-bar">
          <div className="public-progress-fill" style={{width: `${progress}%`}} />
        </div>

        {/* Header */}
        <div className="public-form-header">
          <h1 className="public-form-title">{form.title}</h1>
          {form.description && <p className="public-form-desc">{form.description}</p>}
        </div>

        {/* Question */}
        <div className="public-question-stage">
          <div className="public-step-counter">
            {step + 1} of {form.questions.length}
          </div>
          <h2 className="public-question-title">
            {question.title}
            {question.required && <span className="required-star">*</span>}
          </h2>
          {question.description && <p className="public-question-desc">{question.description}</p>}

          {renderInput()}

          {validationError && <p className="public-validation-error">{validationError}</p>}

          <div className="public-nav">
            {step > 0 && (
              <button className="btn btn-ghost" onClick={handleBack}>← Back</button>
            )}
            <button
              className="btn btn-primary"
              onClick={handleNext}
              disabled={status === 'submitting'}
            >
              {status === 'submitting' ? 'Submitting…' : isLast ? 'Submit ✓' : 'Next →'}
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
