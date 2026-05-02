import mongoose from 'mongoose'

const optionSchema = new mongoose.Schema(
  {
    label: {type: String, required: true},
    value: {type: String, required: true}
  },
  {_id: false}
)

const questionSchema = new mongoose.Schema(
  {
    id: {type: String, required: true},
    title: {type: String, required: true},
    description: {type: String, default: ''},
    type: {
      type: String,
      enum: ['short_text', 'long_text', 'number', 'email', 'phone', 'url', 'date', 'select', 'radio', 'checkbox'],
      default: 'short_text'
    },
    required: {type: Boolean, default: false},
    placeholder: {type: String, default: ''},
    options: [optionSchema],
    validation: {
      minLength: {type: Number},
      maxLength: {type: Number},
      min: {type: Number},
      max: {type: Number},
      pattern: {type: String}
    }
  },
  {_id: false}
)

const formSchema = new mongoose.Schema(
  {
    owner: {type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true},
    title: {type: String, required: true, default: 'Untitled Form'},
    description: {type: String, default: ''},
    prompt: {type: String, default: ''},
    questions: [questionSchema],
    status: {type: String, enum: ['draft', 'published'], default: 'draft'},
    slug: {type: String, unique: true, sparse: true},
    theme: {
      accent: {type: String, default: '#4973ff'},
      background: {type: String, default: '#f5f7fb'},
      surface: {type: String, default: '#ffffff'},
      text: {type: String, default: '#172033'}
    }
  },
  {timestamps: true}
)

formSchema.index({owner: 1, createdAt: -1})

export const Form = mongoose.model('Form', formSchema)
