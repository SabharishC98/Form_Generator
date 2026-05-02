import mongoose from 'mongoose'

const answerSchema = new mongoose.Schema(
  {
    questionId: {type: String, required: true},
    value: {type: mongoose.Schema.Types.Mixed, required: true}
  },
  {_id: false}
)

const responseSchema = new mongoose.Schema(
  {
    form: {type: mongoose.Schema.Types.ObjectId, ref: 'Form', required: true},
    answers: [answerSchema]
  },
  {timestamps: true}
)

responseSchema.index({form: 1, createdAt: -1})

export const Response = mongoose.model('Response', responseSchema)
