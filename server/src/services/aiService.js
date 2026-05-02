import {buildFallbackSchema, buildSchemaFromFieldListInput, buildSchemaFromPrompt} from '../utils/formTemplates.js'

const debug = (...args) => {
  if (process.env.DEBUG_AI === 'true') {
    console.log('[aiService]', ...args)
  }
}

const stripCodeFences = (content) => {
  const text = String(content || '')
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i)
  return fenced ? fenced[1].trim() : text.trim()
}

const normalizeQuestions = (raw) => {
  if (!raw) return []
  const list = Array.isArray(raw) ? raw : (raw.questions || raw.fields || [])
  return list.map((q, i) => ({
    id: q.id || `q_${i + 1}`,
    title: q.title || q.label || q.question || `Question ${i + 1}`,
    description: q.description || '',
    type: q.type || 'short_text',
    required: Boolean(q.required),
    placeholder: q.placeholder || '',
    options: Array.isArray(q.options) ? q.options.map((o) =>
      typeof o === 'string' ? {label: o, value: o.toLowerCase().replace(/\s+/g, '-')} : o
    ) : [],
    validation: q.validation || {}
  }))
}

const isFieldListInput = (prompt) => {
  const trimmed = prompt.trim()
  if (trimmed.includes(',') && !trimmed.includes('.') && trimmed.split(',').length >= 2) {
    const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean)
    return parts.every((p) => p.split(/\s+/).length <= 5)
  }
  return false
}

const buildGroqPrompt = (userPrompt) => {
  return `You are a form schema generator. Given the user's description, generate a JSON object with:
- "title": a short form title
- "description": a one-sentence description
- "questions": an array of question objects, each with:
  - "id": unique string like "q_1", "q_2"
  - "title": the question text
  - "description": optional helper text (empty string if none)
  - "type": one of "short_text", "long_text", "number", "email", "phone", "url", "date", "select", "radio", "checkbox"
  - "required": boolean
  - "placeholder": hint text
  - "options": array of {label, value} objects (only for select/radio/checkbox, empty array otherwise)
  - "validation": object (optional, can include minLength, maxLength, min, max)

Return ONLY valid JSON, no explanation.

User prompt: "${userPrompt}"`
}

export const generateFormSchema = async (prompt) => {
  debug('Prompt received:', prompt)

  // 1) Strict field-list mode
  if (isFieldListInput(prompt)) {
    debug('Using strict field-list mode')
    const schema = buildSchemaFromFieldListInput(prompt)
    if (schema && schema.questions.length >= 2) {
      debug('Strict field-list result:', JSON.stringify(schema, null, 2))
      return schema
    }
  }

  // 2) Deterministic prompt parsing
  const parsed = buildSchemaFromPrompt(prompt)
  if (parsed && parsed.questions.length >= 2) {
    debug('Using deterministic prompt parsing')
    return parsed
  }

  // 3) Groq AI generation
  const apiKey = process.env.GROQ_API_KEY?.trim()
  if (apiKey && apiKey !== 'gsk_your_groq_api_key_here') {
    debug('Attempting Groq AI generation')
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages: [
            {role: 'system', content: 'You are a JSON form schema generator. Return only valid JSON.'},
            {role: 'user', content: buildGroqPrompt(prompt)}
          ],
          temperature: 0.3,
          max_tokens: 2048,
          response_format: {type: 'json_object'}
        })
      })

      if (!response.ok) {
        const errText = await response.text()
        debug('Groq API error:', response.status, errText)
        throw new Error(`Groq API returned ${response.status}`)
      }

      const data = await response.json()
      const content = data.choices?.[0]?.message?.content
      debug('Groq raw response:', content)

      if (content) {
        const cleaned = stripCodeFences(content)
        const parsed = JSON.parse(cleaned)
        const questions = normalizeQuestions(parsed)

        if (questions.length > 0) {
          const schema = {
            title: parsed.title || 'AI Generated Form',
            description: parsed.description || '',
            questions
          }

          // If the original prompt was field-list-like, enforce exact fields
          if (isFieldListInput(prompt)) {
            const requestedFields = prompt.split(',').map((f) => f.trim().toLowerCase()).filter(Boolean)
            const fieldListSchema = buildSchemaFromFieldListInput(prompt)
            if (fieldListSchema) {
              schema.questions = fieldListSchema.questions
            }
          }

          debug('Final AI schema:', JSON.stringify(schema, null, 2))
          return schema
        }
      }
    } catch (err) {
      debug('Groq AI failed, falling back:', err.message)
    }
  } else {
    debug('No Groq API key configured, using fallback')
  }

  // 4) Final fallback
  debug('Using fallback schema generation')
  return buildFallbackSchema(prompt)
}
