import { adminDeleteUser, adminUpdateUser, getAllUsers, updateUserRole, createUser, getUserById } from "../controllers/user.controller.js";
import { adminRoute } from "../middleware/admin.middleware.js";
import express from 'express';
import { getAllReservations } from "../controllers/stadium.controller.js";
import { getContactMessages, markContactMessageAsRead } from "../controllers/contact.controller.js";
import { getAdminAnalytics } from "../controllers/admin.controller.js";

const router=express.Router()

router.get('/users', adminRoute, getAllUsers);
router.get('/users/:userId', adminRoute, getUserById);
router.put('/users/:userId', adminRoute, adminUpdateUser);
router.delete('/users/:userId', adminRoute, adminDeleteUser);
router.patch('/users/:userId/role', adminRoute, updateUserRole);
router.post('/users', adminRoute, createUser);
router.get('/reservations/all', adminRoute, getAllReservations);
router.get('/contact-messages', adminRoute, getContactMessages);
router.patch('/contact-messages/:id/read', adminRoute, markContactMessageAsRead);
router.get('/analytics', adminRoute, getAdminAnalytics);



// bro wtf u forget export 
export default router;
