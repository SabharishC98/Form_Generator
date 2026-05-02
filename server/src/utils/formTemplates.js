const slugify = (value) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const optionSet = (items) => items.map((item) => ({label: item, value: slugify(item)}))

const createQuestion = (id, title, type, overrides = {}) => ({
  id,
  title,
  description: '',
  type,
  required: false,
  placeholder: '',
  options: [],
  validation: {},
  ...overrides
})

const TYPE_KEYWORDS = {
  email: 'email',
  phone: 'phone',
  mobile: 'phone',
  contact: 'phone',
  number: 'number',
  age: 'number',
  salary: 'number',
  amount: 'number',
  price: 'number',
  quantity: 'number',
  count: 'number',
  year: 'number',
  years: 'number',
  date: 'date',
  dob: 'date',
  birthday: 'date',
  birth: 'date',
  url: 'url',
  website: 'url',
  link: 'url',
  portfolio: 'url',
  address: 'long_text',
  description: 'long_text',
  message: 'long_text',
  feedback: 'long_text',
  comment: 'long_text',
  comments: 'long_text',
  suggestion: 'long_text',
  suggestions: 'long_text',
  motivation: 'long_text',
  reason: 'long_text',
  bio: 'long_text',
  about: 'long_text',
  experience: 'long_text',
  rating: 'radio',
  satisfaction: 'radio',
  preference: 'radio',
  gender: 'radio',
  role: 'select',
  department: 'select',
  country: 'select',
  city: 'select',
  state: 'select',
  category: 'select',
  type: 'select'
}

const OPTION_PRESETS = {
  gender: ['Male', 'Female', 'Non-binary', 'Prefer not to say'],
  rating: ['1 - Poor', '2 - Fair', '3 - Good', '4 - Very Good', '5 - Excellent'],
  satisfaction: ['Very Dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very Satisfied'],
  role: ['Developer', 'Designer', 'Manager', 'QA', 'DevOps', 'Other'],
  department: ['Engineering', 'Design', 'Marketing', 'Sales', 'HR', 'Other'],
  preference: ['Yes', 'No', 'Maybe']
}

const inferQuestionFromLabel = (label, index) => {
  const normalized = label.toLowerCase().trim()
  const words = normalized.split(/[\s_-]+/)

  let matchedType = 'short_text'
  let matchedKey = null

  for (const word of words) {
    if (TYPE_KEYWORDS[word]) {
      matchedType = TYPE_KEYWORDS[word]
      matchedKey = word
      break
    }
  }

  if (matchedType === 'short_text') {
    for (const [keyword, type] of Object.entries(TYPE_KEYWORDS)) {
      if (normalized.includes(keyword)) {
        matchedType = type
        matchedKey = keyword
        break
      }
    }
  }

  const overrides = {}
  if (matchedKey && OPTION_PRESETS[matchedKey]) {
    overrides.options = optionSet(OPTION_PRESETS[matchedKey])
  }

  const title = label
    .trim()
    .replace(/^[a-z]/, (c) => c.toUpperCase())

  return createQuestion(`q_${index + 1}`, title, matchedType, {
    required: index < 3,
    placeholder: `Enter your ${label.trim().toLowerCase()}`,
    ...overrides
  })
}

export const toSlugBase = (title) =>
  slugify(title || '')

export const buildSchemaFromFieldListInput = (fieldList) => {
  const fields = fieldList
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean)

  if (fields.length === 0) return null

  const title = fields.length <= 3
    ? fields.join(' & ') + ' Form'
    : fields.slice(0, 2).join(', ') + ` + ${fields.length - 2} more`

  return {
    title,
    description: `A form collecting: ${fields.join(', ')}.`,
    questions: fields.map((f, i) => inferQuestionFromLabel(f, i))
  }
}

export const buildSchemaFromPrompt = (prompt) => {
  const lower = prompt.toLowerCase()

  const withPattern = lower.match(/(?:create|make|build|generate)\s+(?:a|an)?\s*(?:form|survey|questionnaire)\s+(?:with|for|about|containing)\s+(.+)/i)
  if (withPattern) {
    const fieldsPart = withPattern[1]
    const fields = fieldsPart
      .split(/[,&]+/)
      .map((f) => f.replace(/\b(and|fields?|questions?|inputs?|that\s+has|including)\b/gi, '').trim())
      .filter((f) => f.length > 1)

    if (fields.length >= 2) {
      return buildSchemaFromFieldListInput(fields.join(', '))
    }
  }

  return null
}

const TEMPLATE_KEYWORDS = {
  feedback: {
    title: 'Feedback Form',
    description: 'We would love to hear your feedback.',
    questions: [
      createQuestion('q_1', 'Full Name', 'short_text', {required: true, placeholder: 'Enter your full name'}),
      createQuestion('q_2', 'Email Address', 'email', {required: true, placeholder: 'you@example.com'}),
      createQuestion('q_3', 'Rating', 'radio', {required: true, options: optionSet(['1 - Poor', '2 - Fair', '3 - Good', '4 - Very Good', '5 - Excellent'])}),
      createQuestion('q_4', 'What did you enjoy?', 'long_text', {placeholder: 'Tell us what worked well'}),
      createQuestion('q_5', 'What could be improved?', 'long_text', {placeholder: 'Tell us what we can do better'}),
      createQuestion('q_6', 'Would you recommend us?', 'radio', {options: optionSet(['Yes', 'No', 'Maybe'])})
    ]
  },
  registration: {
    title: 'Registration Form',
    description: 'Please fill in your details to register.',
    questions: [
      createQuestion('q_1', 'Full Name', 'short_text', {required: true, placeholder: 'Enter your full name'}),
      createQuestion('q_2', 'Email Address', 'email', {required: true, placeholder: 'you@example.com'}),
      createQuestion('q_3', 'Phone Number', 'phone', {placeholder: '+1 (555) 000-0000'}),
      createQuestion('q_4', 'Organization', 'short_text', {placeholder: 'Company or school name'}),
      createQuestion('q_5', 'Role', 'select', {options: optionSet(['Student', 'Professional', 'Educator', 'Other'])}),
      createQuestion('q_6', 'Any special requirements?', 'long_text', {placeholder: 'Let us know if you need any accommodations'})
    ]
  },
  survey: {
    title: 'General Survey',
    description: 'Help us understand your preferences.',
    questions: [
      createQuestion('q_1', 'Full Name', 'short_text', {required: true, placeholder: 'Enter your full name'}),
      createQuestion('q_2', 'Email', 'email', {required: true, placeholder: 'you@example.com'}),
      createQuestion('q_3', 'Age', 'number', {placeholder: 'Your age'}),
      createQuestion('q_4', 'Satisfaction Level', 'radio', {required: true, options: optionSet(['Very Dissatisfied', 'Dissatisfied', 'Neutral', 'Satisfied', 'Very Satisfied'])}),
      createQuestion('q_5', 'Additional Comments', 'long_text', {placeholder: 'Share your thoughts'})
    ]
  },
  contact: {
    title: 'Contact Form',
    description: 'Get in touch with us.',
    questions: [
      createQuestion('q_1', 'Full Name', 'short_text', {required: true, placeholder: 'Enter your full name'}),
      createQuestion('q_2', 'Email Address', 'email', {required: true, placeholder: 'you@example.com'}),
      createQuestion('q_3', 'Phone Number', 'phone', {placeholder: '+1 (555) 000-0000'}),
      createQuestion('q_4', 'Subject', 'short_text', {required: true, placeholder: 'What is this about?'}),
      createQuestion('q_5', 'Message', 'long_text', {required: true, placeholder: 'Write your message here'})
    ]
  },
  application: {
    title: 'Job Application Form',
    description: 'Apply for this position.',
    questions: [
      createQuestion('q_1', 'Full Name', 'short_text', {required: true, placeholder: 'Enter your full name'}),
      createQuestion('q_2', 'Email Address', 'email', {required: true, placeholder: 'you@example.com'}),
      createQuestion('q_3', 'Phone Number', 'phone', {placeholder: '+1 (555) 000-0000'}),
      createQuestion('q_4', 'Portfolio / LinkedIn URL', 'url', {placeholder: 'https://'}),
      createQuestion('q_5', 'Years of Experience', 'number', {required: true, placeholder: 'e.g. 3'}),
      createQuestion('q_6', 'Desired Role', 'select', {required: true, options: optionSet(['Frontend', 'Backend', 'Full Stack', 'Design', 'DevOps', 'Other'])}),
      createQuestion('q_7', 'Why should we hire you?', 'long_text', {required: true, placeholder: 'Tell us about yourself'})
    ]
  }
}

export const buildFallbackSchema = (prompt) => {
  const strict = buildSchemaFromFieldListInput(prompt)
  if (strict && strict.questions.length >= 2) return strict

  const parsed = buildSchemaFromPrompt(prompt)
  if (parsed && parsed.questions.length >= 2) return parsed

  const lower = prompt.toLowerCase()
  for (const [keyword, template] of Object.entries(TEMPLATE_KEYWORDS)) {
    if (lower.includes(keyword)) {
      return {...template}
    }
  }

  return {
    title: 'Custom Form',
    description: prompt.slice(0, 200),
    questions: [
      createQuestion('q_1', 'Full Name', 'short_text', {required: true, placeholder: 'Enter your full name'}),
      createQuestion('q_2', 'Email Address', 'email', {required: true, placeholder: 'you@example.com'}),
      createQuestion('q_3', 'Your Response', 'long_text', {required: true, placeholder: 'Enter your response'})
    ]
  }
}
