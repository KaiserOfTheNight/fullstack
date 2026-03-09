import express from 'express'
import { checkAuth, login, logout, signup } from '../controllers/auth.controller.js';
import { protectedRoute } from '../middleware/auth.middleware.js';
import { cancelRequest, changeProfileImage, deleteAccount, getPendingReservationsForStadium, getReservations, updateProfile } from '../controllers/user.controller.js';
import upload from '../middleware/upload.middleware.js';

const router=express.Router()
router.post('/signup',signup)
router.post("/login",login);
router.post("/logout",logout);
router.get("/reservations/:status",protectedRoute,getReservations)
router.get("/check",protectedRoute,checkAuth);
router.put('/profile', protectedRoute, updateProfile);
router.delete('/account', protectedRoute, deleteAccount);
router.delete("/reservation/:id/cancel", protectedRoute, cancelRequest);
router.put("/profile/image", protectedRoute, upload.single("image"), changeProfileImage);
router.get('/stadiums/:stadiumId/pending-reservations', protectedRoute, getPendingReservationsForStadium);
export default router