export default function QuestionEditor({question, index, onChange, onRemove}) {
  const updateField = (field, value) => {
    onChange({
      ...question,
      [field]: value
    })
  }

  const updateValidation = (field, value) => {
    onChange({
      ...question,
      validation: {
        ...question.validation,
        [field]: value === '' ? undefined : Number(value)
      }
    })
  }

  const updateOptions = (value) => {
    const options = value
      .split(',')
      .map((o) => o.trim())
      .filter(Boolean)
      .map((o) => ({
        label: o,
        value: o.toLowerCase().replace(/\s+/g, '-')
      }))
    onChange({...question, options})
  }

  const isChoiceType = ['select', 'radio', 'checkbox'].includes(question.type)
  const isTextType = ['short_text', 'long_text'].includes(question.type)
  const isNumberType = question.type === 'number'

  return (
    <div className="question-card">
      <div className="question-card-header">
        <span className="question-index">Q{index + 1}</span>
        <label className="required-toggle">
          <input
            type="checkbox"
            checked={question.required || false}
            onChange={(e) => updateField('required', e.target.checked)}
          />
          Required
        </label>
        <button className="btn btn-sm btn-danger" onClick={onRemove} title="Remove question">×</button>
      </div>

      <div className="question-card-body">
        <div className="form-field">
          <label>Question Title</label>
          <input
            type="text"
            value={question.title || ''}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder="Enter question text"
          />
        </div>

        <div className="form-field">
          <label>Description (optional)</label>
          <textarea
            rows={2}
            value={question.description || ''}
            onChange={(e) => updateField('description', e.target.value)}
            placeholder="Helper text for respondents"
          />
        </div>

        <div className="question-row">
          <div className="form-field">
            <label>Type</label>
            <select
              value={question.type || 'short_text'}
              onChange={(e) => updateField('type', e.target.value)}
            >
              <option value="short_text">Short Text</option>
              <option value="long_text">Long Text</option>
              <option value="number">Number</option>
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="url">URL</option>
              <option value="date">Date</option>
              <option value="select">Dropdown</option>
              <option value="radio">Radio (Single Choice)</option>
              <option value="checkbox">Checkbox (Multiple)</option>
            </select>
          </div>

          <div className="form-field">
            <label>Placeholder</label>
            <input
              type="text"
              value={question.placeholder || ''}
              onChange={(e) => updateField('placeholder', e.target.value)}
              placeholder="Hint text"
            />
          </div>
        </div>

        {isChoiceType && (
          <div className="form-field">
            <label>Options (comma-separated)</label>
            <input
              type="text"
              value={(question.options || []).map((o) => o.label).join(', ')}
              onChange={(e) => updateOptions(e.target.value)}
              placeholder="Option 1, Option 2, Option 3"
            />
          </div>
        )}

        {isTextType && (
          <div className="question-row">
            <div className="form-field">
              <label>Min Length</label>
              <input
                type="number"
                value={question.validation?.minLength ?? ''}
                onChange={(e) => updateValidation('minLength', e.target.value)}
                placeholder="0"
                min={0}
              />
            </div>
            <div className="form-field">
              <label>Max Length</label>
              <input
                type="number"
                value={question.validation?.maxLength ?? ''}
                onChange={(e) => updateValidation('maxLength', e.target.value)}
                placeholder="500"
                min={0}
              />
            </div>
          </div>
        )}

        {isNumberType && (
          <div className="question-row">
            <div className="form-field">
              <label>Min Value</label>
              <input
                type="number"
                value={question.validation?.min ?? ''}
                onChange={(e) => updateValidation('min', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label>Max Value</label>
              <input
                type="number"
                value={question.validation?.max ?? ''}
                onChange={(e) => updateValidation('max', e.target.value)}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
