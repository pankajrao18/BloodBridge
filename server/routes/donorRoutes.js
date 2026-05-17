import express from 'express'
import { getAllDonors, toggleAvailability } from '../controller/donorController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.get('/', auth, getAllDonors)
router.put('/toggle', auth, toggleAvailability)

export default router
