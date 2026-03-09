import express from 'express'
import { getReservedSlots } from '../controllers/callender.controller.js';
import { createReservationCheckoutSession, createStadium, deleteStadium, getStadiumCities, getStadiums,getStadium, reserver, updateStadium, getAllStadiumsByOwner, getReservationsByStadium, replyToRequest, reserverAsGuest, getReservations, verifyReservationCheckoutSession } from '../controllers/stadium.controller.js';
import { adminRoute } from '../middleware/admin.middleware.js';
import { protectedRoute } from '../middleware/auth.middleware.js';
import { optionalAuth } from '../middleware/optionalAuth.middleware.js';
import upload from '../middleware/upload.middleware.js';
import { getAllOwners } from '../controllers/user.controller.js';
import { ownerRouter } from '../middleware/owner.middleware.js';


const router=express.Router()

router.get("/owner/stadiums", ownerRouter, getAllStadiumsByOwner);
router.post("/owner/reply",ownerRouter,replyToRequest)
router.post("/admin/reply",adminRoute,replyToRequest)

router.get("/getReservedSlots/:stadiumId", getReservedSlots);
router.get("/cities", getStadiumCities);
router.get("/", getStadiums); 

router.post("/reserver",protectedRoute,reserver);
router.post("/reserver-guest",reserverAsGuest);
router.post("/payment/create-session", optionalAuth, createReservationCheckoutSession);
router.post("/payment/verify-session", optionalAuth, verifyReservationCheckoutSession);
router.post("/",adminRoute,upload.single("image"),createStadium)
router.get("/owners", adminRoute, getAllOwners);
router.get("/:id", getStadium); 
router.put("/:id", protectedRoute, adminRoute, upload.single("image"), updateStadium);
router.delete("/:id", protectedRoute, adminRoute, deleteStadium);
router.get("/owner/stadiums/:stadiumId/reservations", ownerRouter, getReservationsByStadium);
router.get("/owner/stadiums/reservations", ownerRouter, getReservations);


export default router
