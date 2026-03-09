import express from 'express'
import { ownerRouter } from '../middleware/owner.middleware.js'
import { changeAuto } from '../controllers/owner.controller.js'
const router=express.Router()
router.post('/change-auto',ownerRouter,changeAuto)

export default router