import express from 'express'
import { shortlistDonors } from '../controller/aiController.js'

const router = express.Router()

router.post('/shortlist', shortlistDonors)

export default router