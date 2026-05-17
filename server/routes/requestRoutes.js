import express from 'express'
import {
  createRequest,
  getAllRequests,
  acceptRequest,
  updateRequestStatus,
  deleteRequest
} from '../controller/requestController.js'
import { shortlistDonors } from '../controller/aiController.js'
import auth from '../middleware/auth.js'
import isAdmin from '../middleware/Admin.js'

const router = express.Router()

router.post('/', auth, createRequest)
router.get('/', auth, getAllRequests)
router.put('/:id/accept', auth, acceptRequest)

// ai-match route gotta come before /:id or Express thinks it's an ID
router.post('/ai-match', auth, isAdmin, shortlistDonors)

router.put('/:id', auth, isAdmin, updateRequestStatus)
router.delete('/:id', auth, isAdmin, deleteRequest)

export default router
