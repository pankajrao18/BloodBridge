import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['donor', 'bloodbank', 'patient', 'caretaker'],
    default: 'donor'
  },
  bloodGroup: {
    type: String,
    default: ''
  },
  phone: {
    type: String
  },
  city: {
    type: String
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  availableFrom: {
    type: Date,
    default: null
  },
  availableTo: {
    type: Date,
    default: null
  },
  state: {
    type: String,
    default: ''
  },
  district: {
    type: String,
    default: ''
  },
  address: {
    type: String,
    default: ''
  },
  inventory: [{
    bloodGroup: String,
    component: String,
    units: Number
  }]
}, { timestamps: true })

const User = mongoose.model('User', userSchema)

export default User
