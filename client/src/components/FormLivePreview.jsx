const normalizeQuestion = (question, index) => ({
  id: question?.id || `preview_${index + 1}`,
  title: question?.title || `Untitled question ${index + 1}`,
  description: question?.description || '',
  type: question?.type || 'short_text',
  required: Boolean(question?.required),
  placeholder: question?.placeholder || '',
  options: Array.isArray(question?.options) ? question.options : []
})

const normalizeForm = (form) => {
  if (!form) return null
  return {
    title: form.title || 'Untitled Form',
    description: form.description || '',
    questions: Array.isArray(form.questions) ? form.questions.map(normalizeQuestion) : [],
    theme: {
      accent: form.theme?.accent || '#4973ff',
      background: form.theme?.background || '#f5f7fb',
      surface: form.theme?.surface || '#ffffff',
      text: form.theme?.text || '#172033'
    }
  }
}

const TYPE_LABELS = {
  short_text: 'Text',
  long_text: 'Long Text',
  number: 'Number',
  email: 'Email',
  phone: 'Phone',
  url: 'URL',
  date: 'Date',
  select: 'Dropdown',
  radio: 'Radio',
  checkbox: 'Checkbox'
}

export default function FormLivePreview({form: rawForm}) {
  const form = normalizeForm(rawForm)
  if (!form) return <p className="preview-empty">No form to preview.</p>

  return (
    <div
      className="live-preview-container"
      style={{
        '--preview-accent': form.theme.accent,
        '--preview-bg': form.theme.background,
        '--preview-surface': form.theme.surface,
        '--preview-text': form.theme.text
      }}
    >
      <div className="live-preview-header">
        <h2 className="live-preview-title">{form.title}</h2>
        {form.description && <p className="live-preview-desc">{form.description}</p>}
        <span className="live-preview-count">{form.questions.length} question{form.questions.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="live-preview-questions">
        {form.questions.map((q, i) => (
          <div className="live-preview-question" key={q.id}>
            <div className="live-preview-q-header">
              <span className="live-preview-q-num">{i + 1}</span>
              <span className="live-preview-q-title">
                {q.title}
                {q.required && <span className="required-star">*</span>}
              </span>
              <span className="live-preview-q-type">{TYPE_LABELS[q.type] || q.type}</span>
            </div>
            {q.description && <p className="live-preview-q-desc">{q.description}</p>}

            <div className="live-preview-q-input">
              {q.type === 'short_text' && <input type="text" placeholder={q.placeholder} disabled />}
              {q.type === 'long_text' && <textarea placeholder={q.placeholder} rows={2} disabled />}
              {q.type === 'number' && <input type="number" placeholder={q.placeholder} disabled />}
              {q.type === 'email' && <input type="email" placeholder={q.placeholder} disabled />}
              {q.type === 'phone' && <input type="tel" placeholder={q.placeholder} disabled />}
              {q.type === 'url' && <input type="url" placeholder={q.placeholder} disabled />}
              {q.type === 'date' && <input type="date" disabled />}
              {q.type === 'select' && (
                <select disabled>
                  <option>{q.placeholder || 'Select…'}</option>
                  {q.options.map((o) => <option key={o.value}>{o.label}</option>)}
                </select>
              )}
              {q.type === 'radio' && (
                <div className="live-preview-choices">
                  {q.options.map((o) => (
                    <label key={o.value} className="live-preview-choice">
                      <input type="radio" name={`preview-${q.id}`} disabled /> {o.label}
                    </label>
                  ))}
                </div>
              )}
              {q.type === 'checkbox' && (
                <div className="live-preview-choices">
                  {q.options.map((o) => (
                    <label key={o.value} className="live-preview-choice">
                      <input type="checkbox" disabled /> {o.label}
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
