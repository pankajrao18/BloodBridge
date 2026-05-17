import express from 'express'
import { getCamps, createCamp, deleteCamp } from '../controller/campController.js'
import auth from '../middleware/auth.js'

const router = express.Router()

router.get('/', getCamps)
router.post('/', auth, createCamp)
router.delete('/:id', auth, deleteCamp)

export default router
