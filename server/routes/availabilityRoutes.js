import express from 'express'
import { getAvailability } from '../controller/availabilityController.js'

const router = express.Router()

router.get('/', getAvailability)

export default router
