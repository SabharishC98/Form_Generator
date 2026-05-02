import {Form} from '../models/Form.js'
import {Response} from '../models/Response.js'
import {generateFormSchema} from '../services/aiService.js'
import {buildSchemaFromFieldListInput, buildSchemaFromPrompt, toSlugBase} from '../utils/formTemplates.js'

const isOwner = (form, userId) => String(form.owner) === String(userId)

const buildUniqueSlug = async (title) => {
  const base = toSlugBase(title) || 'ai-form'
  let slug = base
  let count = 1
  while (await Form.findOne({slug})) {
    slug = `${base}-${count}`
    count++
  }
  return slug
}

export const createFormFromPrompt = async (req, res) => {
  try {
    const {prompt} = req.body
    if (!prompt || typeof prompt !== 'string' || prompt.trim().length === 0) {
      return res.status(400).json({message: 'A prompt is required to generate a form.'})
    }

    const schema = await generateFormSchema(prompt.trim())
    if (!schema || !schema.questions || schema.questions.length === 0) {
      return res.status(422).json({message: 'Could not generate a valid form from this prompt. Please try again with more detail.'})
    }

    const slug = await buildUniqueSlug(schema.title)

    const form = await Form.create({
      owner: req.user._id,
      title: schema.title,
      description: schema.description || '',
      prompt: prompt.trim(),
      questions: schema.questions,
      status: 'draft',
      slug
    })

    res.status(201).json({form})
  } catch (err) {
    console.error('[forms] createFormFromPrompt error:', err.message)
    res.status(500).json({message: 'Server error while generating form.'})
  }
}

export const listForms = async (req, res) => {
  try {
    const forms = await Form.find({owner: req.user._id}).sort({createdAt: -1}).lean()
    res.json({forms})
  } catch (err) {
    console.error('[forms] listForms error:', err.message)
    res.status(500).json({message: 'Server error.'})
  }
}

export const getFormById = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id)
    if (!form) return res.status(404).json({message: 'Form not found.'})
    if (!isOwner(form, req.user._id)) return res.status(403).json({message: 'Access denied.'})
    res.json({form})
  } catch (err) {
    console.error('[forms] getFormById error:', err.message)
    res.status(500).json({message: 'Server error.'})
  }
}

export const updateForm = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id)
    if (!form) return res.status(404).json({message: 'Form not found.'})
    if (!isOwner(form, req.user._id)) return res.status(403).json({message: 'Access denied.'})

    const {title, description, questions, status, theme} = req.body

    if (title !== undefined) form.title = title
    if (description !== undefined) form.description = description
    if (questions !== undefined) form.questions = questions
    if (theme !== undefined) form.theme = {...form.theme, ...theme}

    if (status === 'published' && form.status !== 'published') {
      form.status = 'published'
      if (!form.slug) {
        form.slug = await buildUniqueSlug(form.title)
      }
    } else if (status === 'draft') {
      form.status = 'draft'
    }

    await form.save()
    res.json({form})
  } catch (err) {
    console.error('[forms] updateForm error:', err.message)
    res.status(500).json({message: 'Server error.'})
  }
}

export const getDashboard = async (req, res) => {
  try {
    const form = await Form.findById(req.params.id)
    if (!form) return res.status(404).json({message: 'Form not found.'})
    if (!isOwner(form, req.user._id)) return res.status(403).json({message: 'Access denied.'})

    const totalResponses = await Response.countDocuments({form: form._id})
    const latestResponses = await Response.find({form: form._id})
      .sort({createdAt: -1})
      .limit(10)
      .lean()

    res.json({
      form,
      summary: {
        totalResponses,
        questionCount: form.questions.length,
        status: form.status
      },
      latestResponses
    })
  } catch (err) {
    console.error('[forms] getDashboard error:', err.message)
    res.status(500).json({message: 'Server error.'})
  }
}

export const getPublicForm = async (req, res) => {
  try {
    const form = await Form.findOne({slug: req.params.slug, status: 'published'}).select('-prompt')
    if (!form) return res.status(404).json({message: 'Form not found or not published.'})
    res.json({form})
  } catch (err) {
    console.error('[forms] getPublicForm error:', err.message)
    res.status(500).json({message: 'Server error.'})
  }
}

export const submitResponse = async (req, res) => {
  try {
    const form = await Form.findOne({slug: req.params.slug, status: 'published'})
    if (!form) return res.status(404).json({message: 'Form not found or not published.'})

    const {answers} = req.body
    if (!Array.isArray(answers) || answers.length === 0) {
      return res.status(400).json({message: 'Answers are required.'})
    }

    // Validate required fields
    const requiredIds = form.questions.filter((q) => q.required).map((q) => q.id)
    const submittedMap = new Map(answers.map((a) => [a.questionId, a.value]))

    for (const reqId of requiredIds) {
      const val = submittedMap.get(reqId)
      if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
        const question = form.questions.find((q) => q.id === reqId)
        return res.status(400).json({message: `"${question?.title || reqId}" is required.`})
      }
    }

    const response = await Response.create({
      form: form._id,
      answers: answers.map((a) => ({questionId: a.questionId, value: a.value}))
    })

    res.status(201).json({message: 'Response submitted successfully.', responseId: response._id})
  } catch (err) {
    console.error('[forms] submitResponse error:', err.message)
    res.status(500).json({message: 'Server error.'})
  }
}
