import {useEffect, useMemo, useState} from 'react'
import {Link} from 'react-router-dom'
import QuestionEditor from '../components/QuestionEditor'
import FormLivePreview from '../components/FormLivePreview'
import {useAuth} from '../contexts/AuthContext'
import {api} from '../lib/api'

const starterPrompts = [
  'Full Name, Email, Phone Number, Role, Years of Experience, Portfolio Link, Motivation',
  'Name, Email, Company, Role, City, Feedback',
  'Name, Email, Phone Number, Company Name, Onboarding Feedback, Rating'
]

const THEME_PRESETS = [
  {name: 'Ocean', accent: '#4973ff', background: '#f0f4ff', surface: '#ffffff', text: '#172033'},
  {name: 'Sunset', accent: '#f97316', background: '#fff7ed', surface: '#ffffff', text: '#1c1917'},
  {name: 'Forest', accent: '#22c55e', background: '#f0fdf4', surface: '#ffffff', text: '#14532d'},
  {name: 'Berry', accent: '#a855f7', background: '#faf5ff', surface: '#ffffff', text: '#3b0764'},
  {name: 'Rose', accent: '#f43f5e', background: '#fff1f2', surface: '#ffffff', text: '#4c0519'},
  {name: 'Slate', accent: '#64748b', background: '#f8fafc', surface: '#ffffff', text: '#0f172a'},
  {name: 'Midnight', accent: '#6366f1', background: '#0f0e17', surface: '#1a1a2e', text: '#fffffe'},
  {name: 'Charcoal', accent: '#14b8a6', background: '#111827', surface: '#1f2937', text: '#f9fafb'}
]

export default function BuilderPage() {
  const {token} = useAuth()
  const [prompt, setPrompt] = useState('')
  const [forms, setForms] = useState([])
  const [selectedFormId, setSelectedFormId] = useState(null)
  const [meta, setMeta] = useState({title: '', description: ''})
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  const [previewForm, setPreviewForm] = useState(null)
  const [view, setView] = useState('generate')

  useEffect(() => {
    loadForms()
  }, [])

  const form = useMemo(() => forms.find((f) => f._id === selectedFormId) || null, [forms, selectedFormId])

  const loadForms = async () => {
    try {
      const data = await api.listForms(token)
      setForms(data.forms || [])
    } catch (err) {
      console.error('Failed to load forms:', err)
    }
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    setStatus('generating')
    setError('')
    try {
      const data = await api.generateForm(prompt.trim(), token)
      setForms((prev) => [data.form, ...prev])
      setSelectedFormId(data.form._id)
      setMeta({title: data.form.title, description: data.form.description})
      setPreviewForm(data.form)
      setView('edit')
      setPrompt('')
    } catch (err) {
      setError(err.message || 'Failed to generate form.')
    } finally {
      setStatus('idle')
    }
  }

  const handleSelectForm = (f) => {
    setSelectedFormId(f._id)
    setMeta({title: f.title, description: f.description})
    setPreviewForm(f)
    setView('edit')
  }

  const handleSave = async (publishAction) => {
    if (!form) return
    setStatus('saving')
    setError('')
    try {
      const body = {
        title: meta.title || form.title,
        description: meta.description,
        questions: form.questions,
        theme: form.theme
      }
      if (publishAction === 'publish') body.status = 'published'
      if (publishAction === 'draft') body.status = 'draft'

      const data = await api.updateForm(form._id, body, token)
      setForms((prev) => prev.map((f) => (f._id === data.form._id ? data.form : f)))
      setPreviewForm(data.form)
    } catch (err) {
      setError(err.message || 'Failed to save form.')
    } finally {
      setStatus('idle')
    }
  }

  const updateQuestion = (index, updatedQuestion) => {
    if (!form) return
    const newQuestions = [...form.questions]
    newQuestions[index] = updatedQuestion
    const updatedForm = {...form, questions: newQuestions}
    setForms((prev) => prev.map((f) => (f._id === form._id ? updatedForm : f)))
    setPreviewForm(updatedForm)
  }

  const removeQuestion = (index) => {
    if (!form) return
    const newQuestions = form.questions.filter((_, i) => i !== index)
    const updatedForm = {...form, questions: newQuestions}
    setForms((prev) => prev.map((f) => (f._id === form._id ? updatedForm : f)))
    setPreviewForm(updatedForm)
  }

  const addQuestion = () => {
    if (!form) return
    const newQ = {
      id: `q_${Date.now()}`,
      title: 'New Question',
      description: '',
      type: 'short_text',
      required: false,
      placeholder: '',
      options: [],
      validation: {}
    }
    const updatedForm = {...form, questions: [...form.questions, newQ]}
    setForms((prev) => prev.map((f) => (f._id === form._id ? updatedForm : f)))
    setPreviewForm(updatedForm)
  }

  const applyTheme = (preset) => {
    if (!form) return
    const updatedForm = {...form, theme: {accent: preset.accent, background: preset.background, surface: preset.surface, text: preset.text}}
    setForms((prev) => prev.map((f) => (f._id === form._id ? updatedForm : f)))
    setPreviewForm(updatedForm)
  }

  return (
    <main className="page workspace-page">
      <div className="workspace-layout">
        {/* Left sidebar */}
        <aside className="workspace-sidebar">
          <div className="sidebar-header">
            <h2>Your Forms</h2>
            <button className="btn btn-sm btn-ghost" onClick={() => setView('generate')}>+ New</button>
          </div>
          <div className="form-list">
            {forms.map((f) => (
              <button
                key={f._id}
                className={`form-list-item ${f._id === selectedFormId ? 'active' : ''}`}
                onClick={() => handleSelectForm(f)}
              >
                <span className="form-list-title">{f.title}</span>
                <span className={`form-list-badge ${f.status}`}>{f.status}</span>
              </button>
            ))}
            {forms.length === 0 && <p className="empty-hint">No forms yet. Generate one!</p>}
          </div>
        </aside>

        {/* Main content */}
        <div className="workspace-main">
          {/* Tab bar */}
          <div className="workspace-tabs">
            <button className={`tab ${view === 'generate' ? 'active' : ''}`} onClick={() => setView('generate')}>Generate</button>
            <button className={`tab ${view === 'edit' ? 'active' : ''}`} onClick={() => setView('edit')} disabled={!form}>Edit</button>
            <button className={`tab ${view === 'preview' ? 'active' : ''}`} onClick={() => setView('preview')} disabled={!form}>Preview</button>
          </div>

          {error && <div className="workspace-error">{error}</div>}

          {/* Generate view */}
          {view === 'generate' && (
            <div className="generate-panel">
              <h2>Generate a New Form</h2>
              <p className="generate-sub">Describe your form or enter comma-separated field names.</p>
              <textarea
                className="prompt-input"
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Name, Email, Phone, Feedback, Rating"
              />
              <div className="prompt-starters">
                {starterPrompts.map((sp, i) => (
                  <button key={i} className="starter-chip" onClick={() => setPrompt(sp)}>{sp}</button>
                ))}
              </div>
              <button
                className="btn btn-primary"
                onClick={handleGenerate}
                disabled={status === 'generating' || !prompt.trim()}
              >
                {status === 'generating' ? '⚙️ Generating…' : '⚡ Generate Form'}
              </button>
            </div>
          )}

          {/* Edit view */}
          {view === 'edit' && form && (
            <div className="edit-layout">
              <div className="editor-panel">
                <div className="editor-meta">
                  <div className="form-field">
                    <label>Form Title</label>
                    <input
                      type="text"
                      value={meta.title}
                      onChange={(e) => setMeta((prev) => ({...prev, title: e.target.value}))}
                      placeholder="Form title"
                    />
                  </div>
                  <div className="form-field">
                    <label>Description</label>
                    <textarea
                      rows={2}
                      value={meta.description}
                      onChange={(e) => setMeta((prev) => ({...prev, description: e.target.value}))}
                      placeholder="Optional description"
                    />
                  </div>
                </div>

                <div className="theme-picker">
                  <h3>Theme</h3>
                  <div className="theme-grid">
                    {THEME_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        className={`theme-chip ${form.theme?.accent === preset.accent ? 'active' : ''}`}
                        onClick={() => applyTheme(preset)}
                        style={{'--chip-accent': preset.accent}}
                        title={preset.name}
                      >
                        <span className="theme-chip-dot" />
                        <span className="theme-chip-label">{preset.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="editor-questions">
                  <div className="editor-questions-header">
                    <h3>Questions ({form.questions.length})</h3>
                    <button className="btn btn-sm btn-ghost" onClick={addQuestion}>+ Add Question</button>
                  </div>
                  {form.questions.map((q, i) => (
                    <QuestionEditor
                      key={q.id}
                      question={q}
                      index={i}
                      onChange={(updated) => updateQuestion(i, updated)}
                      onRemove={() => removeQuestion(i)}
                    />
                  ))}
                </div>

                <div className="editor-actions">
                  <button className="btn btn-ghost" onClick={() => handleSave('draft')} disabled={status === 'saving'}>
                    Save as Draft
                  </button>
                  <button className="btn btn-primary" onClick={() => handleSave('publish')} disabled={status === 'saving'}>
                    {status === 'saving' ? 'Saving…' : '🚀 Publish'}
                  </button>
                </div>

                {form.status === 'published' && form.slug && (
                  <div className="published-info">
                    <p>✅ Published! Share this link:</p>
                    <div className="slug-row">
                      <code className="slug-url">{`${window.location.origin}/forms/${form.slug}`}</code>
                      <button className="btn btn-sm btn-ghost" onClick={() => navigator.clipboard.writeText(`${window.location.origin}/forms/${form.slug}`)}>Copy</button>
                    </div>
                    <Link to={`/dashboard/${form._id}`} className="btn btn-sm btn-ghost" style={{marginTop: '0.5rem'}}>
                      📊 View Dashboard
                    </Link>
                  </div>
                )}
              </div>

              <div className="builder-right-rail">
                <div className="preview-panel">
                  <h3>Live Preview</h3>
                  {previewForm && <FormLivePreview form={{...previewForm, title: meta.title, description: meta.description}} />}
                </div>
              </div>
            </div>
          )}

          {/* Preview view */}
          {view === 'preview' && form && (
            <div className="preview-full-panel">
              <h2>Full Preview</h2>
              <FormLivePreview form={{...form, title: meta.title, description: meta.description}} />
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
