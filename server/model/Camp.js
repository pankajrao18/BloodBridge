import mongoose from 'mongoose'

const campSchema = new mongoose.Schema({
  title: String,
  organizerName: String,
  state: String,
  district: String,
  venue: String,
  date: Date,
  time: String,
  status: String,
  description: String,
  contactPhone: String,
  contactEmail: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true })

const Camp = mongoose.model('Camp', campSchema)

export default Camp
