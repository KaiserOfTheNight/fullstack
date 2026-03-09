import Reservation from "../models/reservation.model.js";
import User from "../models/user.model.js";
import Stadium from "../models/stadium.model.js";
import mongoose from "mongoose";

export const getStadiums = async (req, res) =>{
  const { city, name, limit, minPrice, maxPrice } = req.query;

  try {
    let query = {};

    if (city) {
      query.city = { $regex: city, $options: 'i' };
    }

    if (name) {
      query.name = { $regex: name, $options: 'i' };
    }

    if (minPrice || maxPrice) {
      query.pricePerHour = {};
      if (minPrice) query.pricePerHour.$gte = parseFloat(minPrice);
      if (maxPrice) query.pricePerHour.$lte = parseFloat(maxPrice);
    }

    let stadiumQuery = Stadium.find(query);

    if (limit) {
      const parsedLimit = parseInt(limit);
      if (!isNaN(parsedLimit)) {
        stadiumQuery = stadiumQuery.limit(parsedLimit);
      }
    }

    const stadiums = await stadiumQuery;
    return res.status(200).json(stadiums);

  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

export const getStadiumCities = async (req, res) => {
  try {
    const cities = await Stadium.distinct('city', { city: { $nin: [null, ''] } });
    const sorted = cities.sort((a, b) => String(a).localeCompare(String(b)));
    res.status(200).json(sorted);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const ensureReservationSlotAvailable = async ({ stadiumId, date, timeSlot, userId, fullName, telephone, dbSession }) => {
  const stadiumQuery = Stadium.findById(stadiumId).populate("owner");
  const stadium = dbSession ? await stadiumQuery.session(dbSession) : await stadiumQuery;
  if (!stadium) {
    throw new Error("Stadium not found");
  }

  if (userId) {
    const reservationExistsQuery = Reservation.findOne({
      stadium: stadiumId,
      date,
      timeSlot,
      user: userId,
      status: { $in: ["pending", "confirmed"] },
    });
    const reservationExists = dbSession
      ? await reservationExistsQuery.session(dbSession)
      : await reservationExistsQuery;
    if (reservationExists) {
      throw new Error("You already have a reservation for this time slot.");
    }
  } else if (fullName && telephone) {
    const guestReservationExistsQuery = Reservation.findOne({
      stadium: stadiumId,
      date,
      timeSlot,
      fullName,
      telephone,
      status: "pending",
    });
    const guestReservationExists = dbSession
      ? await guestReservationExistsQuery.session(dbSession)
      : await guestReservationExistsQuery;
    if (guestReservationExists) {
      throw new Error("You already have a pending reservation for this time slot.");
    }
  }

  const confirmedReservationsQuery = Reservation.countDocuments({
    stadium: stadiumId,
    date,
    timeSlot,
    status: "confirmed",
  });
  const confirmedReservations = dbSession
    ? await confirmedReservationsQuery.session(dbSession)
    : await confirmedReservationsQuery;

  if (confirmedReservations >= stadium.numTer) {
    throw new Error("All terrains are already reserved for this time slot.");
  }

  return stadium;
};

export const createReservationCheckoutSession = async (req, res) => {
  try {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe is not configured on server." });
    }

    const { stadiumId, date, timeSlot, numPlayers, fullName, telephone } = req.body;
    const userId = req.user?._id?.toString();

    if (!stadiumId || !date || !timeSlot) {
      return res.status(400).json({ message: "stadiumId, date and timeSlot are required." });
    }

    if (!userId && (!fullName || !telephone)) {
      return res.status(400).json({ message: "Guest fullName and telephone are required." });
    }

    const stadium = await ensureReservationSlotAvailable({
      stadiumId,
      date,
      timeSlot,
      userId,
      fullName,
      telephone,
    });

    const amount = Math.round(Number(stadium.pricePerHour || 0) * 100);
    if (!Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ message: "Stadium price is not configured." });
    }

    const clientUrl = process.env.CLIENT_URL || "http://localhost:5173";
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "mad",
            unit_amount: amount,
            product_data: {
              name: `Reservation - ${stadium.name}`,
              description: `${date} at ${timeSlot}`,
            },
          },
          quantity: 1,
        },
      ],
      metadata: {
        stadiumId: String(stadiumId),
        date: String(date),
        timeSlot: String(timeSlot),
        numPlayers: String(numPlayers || ""),
        userId: String(userId || ""),
        fullName: String(fullName || ""),
        telephone: String(telephone || ""),
      },
      success_url: `${clientUrl}/reserve/${stadiumId}?payment=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${clientUrl}/reserve/${stadiumId}?payment=cancel`,
    });

    return res.status(200).json({ url: session.url, sessionId: session.id });
  } catch (error) {
    return res.status(400).json({ message: error.message || "Failed to create payment session." });
  }
};

export const verifyReservationCheckoutSession = async (req, res) => {
  let sessionDb;

  try {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe is not configured on server." });
    }

    const { sessionId } = req.body;
    if (!sessionId) {
      return res.status(400).json({ message: "sessionId is required." });
    }

    const existingReservation = await Reservation.findOne({ paymentSessionId: sessionId });
    if (existingReservation) {
      return res.status(200).json({ reservation: existingReservation, alreadyProcessed: true });
    }

    const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId);
    if (checkoutSession.payment_status !== "paid") {
      return res.status(400).json({ message: "Payment is not completed." });
    }

    const meta = checkoutSession.metadata || {};
    const stadiumId = meta.stadiumId;
    const date = meta.date;
    const timeSlot = meta.timeSlot;
    const userId = meta.userId || null;
    const fullName = meta.fullName || null;
    const telephone = meta.telephone || null;
    const numPlayers = meta.numPlayers ? Number(meta.numPlayers) : undefined;

    sessionDb = await mongoose.startSession();
    sessionDb.startTransaction();

    const existingReservationInTx = await Reservation.findOne({ paymentSessionId: sessionId }).session(sessionDb);
    if (existingReservationInTx) {
      await sessionDb.commitTransaction();
      return res.status(200).json({ reservation: existingReservationInTx, alreadyProcessed: true });
    }

    const stadium = await ensureReservationSlotAvailable({
      stadiumId,
      date,
      timeSlot,
      userId,
      fullName,
      telephone,
      dbSession: sessionDb,
    });

    let user = null;
    if (userId) {
      user = await User.findById(userId).session(sessionDb);
      if (!user) {
        await sessionDb.abortTransaction();
        return res.status(404).json({ message: "User not found." });
      }
    }

    const status = stadium.owner?.isReserveAuto ? "confirmed" : "pending";
    const reservation = new Reservation({
      user: user?._id,
      stadium: stadiumId,
      date,
      timeSlot,
      numPlayers,
      fullName: user ? undefined : fullName,
      telephone: user ? undefined : telephone,
      status,
      paymentSessionId: sessionId,
    });

    await reservation.save({ session: sessionDb });
    await sessionDb.commitTransaction();

    const io = req.app.get("io");
    io.emit("newReservation", {
      reservation: reservation.toObject(),
      stadiumId,
    });

    if (user?.email) {
      sendReservationConfirmationEmail({
        to: user.email,
        reservationId: reservation._id.toString(),
        status: reservation.status,
        stadiumName: stadium.name,
        stadiumAddress: stadium.address,
        date,
        timeSlot,
        numPlayers,
        fullName: user.fullName,
      }).catch((mailErr) => {
        console.error("Reservation confirmation email failed:", mailErr.message);
      });
    }

    return res.status(200).json({ reservation, paid: true });
  } catch (error) {
    if (sessionDb?.inTransaction()) {
      await sessionDb.abortTransaction();
    }

    const processedReservation = req.body?.sessionId
      ? await Reservation.findOne({ paymentSessionId: req.body.sessionId })
      : null;

    if (processedReservation) {
      return res.status(200).json({ reservation: processedReservation, alreadyProcessed: true });
    }

    return res.status(400).json({ message: error.message || "Failed to verify payment session." });
  } finally {
    if (sessionDb) {
      sessionDb.endSession();
    }
  }
};




export const reserver = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { stadiumId, date, timeSlot, numPlayers } = req.body;

    const user = await User.findById(req.user._id).session(session);
    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({ message: "User not found" });
    }

    const stadium = await Stadium.findById(stadiumId).populate('owner').session(session);
    if (!stadium) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Stadium not found" });
    }

    // Check for existing pending reservation within transaction
    const reservationExists = await Reservation.findOne({
      stadium: stadiumId,
      date,
      timeSlot,
      user: user._id,
      status: "pending" 
    }).session(session);

    if (reservationExists) {
      await session.abortTransaction();
      return res.status(400).json({ message: "You already have a reservation for this time, wait for response." });
    }
       const reservationComfirmedExists = await Reservation.findOne({
      stadium: stadiumId,
      date,
      timeSlot,
      user: user._id,
      status: "confirmed" 
    }).session(session);

    if (reservationComfirmedExists) {
      await session.abortTransaction();
      return res.status(400).json({ message: "You already have a reservation for this time comfirmed." });
    }

    // Count confirmed reservations within transaction
    const confirmedReservations = await Reservation.countDocuments({
      stadium: stadiumId,
      date,
      timeSlot,
      status: 'confirmed'
    }).session(session);

    if (confirmedReservations >= stadium.numTer) {
      await session.abortTransaction();
      return res.status(409).json({ message: "All terrains are already reserved for this time slot." });
    }

    const status = stadium.owner?.isReserveAuto ? 'confirmed' : 'pending';

    const reservation = new Reservation({
      user: user._id,
      stadium: stadiumId,
      date,
      timeSlot,
      numPlayers,
      status
    });

    await reservation.save({ session });
    await session.commitTransaction();

    const populatedReservation = await Reservation.findById(reservation._id)
      .populate('user', 'fullName email');

    const io = req.app.get("io");
    io.emit('newReservation', {
      reservation: populatedReservation.toObject(),
      stadiumId: stadiumId
    });

    if (user.email) {
      sendReservationConfirmationEmail({
        to: user.email,
        reservationId: reservation._id.toString(),
        status: reservation.status,
        stadiumName: stadium.name,
        stadiumAddress: stadium.address,
        date,
        timeSlot,
        numPlayers,
        fullName: user.fullName,
      }).catch((mailErr) => {
        console.error("Reservation confirmation email failed:", mailErr.message);
      });
    }

    res.status(201).json(reservation);
  } catch (err) {
    await session.abortTransaction();
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    session.endSession();
  }
};

export const reserverAsGuest = async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { stadiumId, date, timeSlot, numPlayers, fullName, telephone } = req.body;

    if (!fullName || !telephone) {
      await session.abortTransaction();
      return res.status(400).json({ message: "Full name and telephone are required for guest reservation." });
    }

    const stadium = await Stadium.findById(stadiumId).populate('owner').session(session);
    if (!stadium) {
      await session.abortTransaction();
      return res.status(404).json({ message: "Stadium not found" });
    }

    // Count confirmed reservations within transaction
    const confirmedReservations = await Reservation.countDocuments({
      stadium: stadiumId,
      date,
      timeSlot,
      status: 'confirmed'
    }).session(session);

    if (confirmedReservations >= stadium.numTer) {
      await session.abortTransaction();
      return res.status(409).json({ message: "All terrains are already reserved for this time slot." });
    }

    // Check for existing guest reservation within transaction
    const guestReservationExists = await Reservation.findOne({
      stadium: stadiumId,
      date,
      timeSlot,
      fullName,
      telephone,
      status: "pending"
    }).session(session);

    if (guestReservationExists) {
      await session.abortTransaction();
      return res.status(400).json({ message: "You already have a pending reservation for this time slot." });
    }

    const status = stadium.owner?.isReserveAuto ? 'confirmed' : 'pending';

    const reservation = new Reservation({
      stadium: stadiumId,
      date,
      timeSlot,
      numPlayers,
      fullName,
      telephone,
      status
    });

    await reservation.save({ session });
    await session.commitTransaction();

    const io = req.app.get("io");
    io.emit('newReservation', {
      reservation: reservation.toObject(),
      stadiumId: stadiumId
    });

    res.status(201).json(reservation);
  } catch (err) {
    await session.abortTransaction();
    console.error(err);
    res.status(500).json({ message: "Server error" });
  } finally {
    session.endSession();
  }
};



import cloudinary from "../lib/cloudinary.js";
import { sendReservationConfirmationEmail } from "../lib/mailer.js";
import stripe from "../lib/stripe.js";


export const createStadium = async (req, res) => {
  try {
    const { name, city, address, pricePerHour, ownerId, numTer, latitude, longitude } = req.body;
    const parsedLatitude = latitude ? parseFloat(latitude) : undefined;
    const parsedLongitude = longitude ? parseFloat(longitude) : undefined;

    const result = await cloudinary.uploader.upload_stream(
      {
        folder: "stadiums",
        resource_type: "image",
      },
      async (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return res.status(500).json({ message: "Image upload failed" });
        }

        const stadium = new Stadium({
          name,
          city,
          address,
          owner: ownerId,
          pricePerHour,
          image: result.secure_url, 
          numTer,
          latitude: Number.isFinite(parsedLatitude) ? parsedLatitude : undefined,
          longitude: Number.isFinite(parsedLongitude) ? parsedLongitude : undefined
        });

        await stadium.save();
        res.status(201).json(stadium);
      }
    );

    if (req.file) {
      result.end(req.file.buffer);
    } else {
      return res.status(400).json({ message: "Image file is required" });
    }

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};



export const getStadium = async (req, res) => {
  try {
    const stadium = await Stadium.findById(req.params.id).populate('owner');
    if (!stadium) return res.status(404).json({ message: "Stadium not found" });

    const isReserveAuto = stadium.owner ? stadium.owner.isReserveAuto : false;

    res.json({
      ...stadium.toObject(),
      isReserveAuto
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const deleteStadium = async (req, res) => {
  try {
    const stadiumId = req.params.id;
    const userId = req.user._id;
    const userRole = req.user.role;

    const stadium = await Stadium.findById(stadiumId);
    if (!stadium) {
      return res.status(404).json({ message: "Stadium not found" });
    }

    if (stadium.owner.toString() !== userId.toString() && userRole !== "Admin") {
      return res.status(403).json({ message: "Not authorized to delete this stadium" });
    }

    if (stadium.image) {
      try {
        const segments = stadium.image.split("/");
        const filename = segments[segments.length - 1];
        const publicId = `stadiums/${filename.split(".")[0]}`;

        await cloudinary.uploader.destroy(publicId);
      } catch (cloudErr) {
        console.error("Cloudinary delete error:", cloudErr);
      }
    }

    await Stadium.findByIdAndDelete(stadiumId);

    res.status(200).json({ message: "Stadium deleted successfully" });

  } catch (error) {
    console.error("Delete stadium error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateStadium = async (req, res) => {
  try {
    const { name, city, address, pricePerHour, latitude, longitude } = req.body;
    const parsedLatitude = latitude ? parseFloat(latitude) : undefined;
    const parsedLongitude = longitude ? parseFloat(longitude) : undefined;
    const stadium = await Stadium.findById(req.params.id);

    if (!stadium) {
      return res.status(404).json({
        success: false,
        message: "Stadium not found",
      });
    }

    if (
      stadium.owner.toString() !== req.user._id.toString() &&
      req.user.role !== "Admin"
    ) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this stadium",
      });
    }

    stadium.name = name || stadium.name;
    stadium.city = city || stadium.city;
    stadium.address = address || stadium.address;
    stadium.pricePerHour = pricePerHour || stadium.pricePerHour;
    if (Number.isFinite(parsedLatitude)) stadium.latitude = parsedLatitude;
    if (Number.isFinite(parsedLongitude)) stadium.longitude = parsedLongitude;


    if (req.file) {
      try {
        if (stadium.image) {
          const segments = stadium.image.split("/");
          const filename = segments[segments.length - 1];
          const publicId = `stadiums/${filename.split(".")[0]}`;
          await cloudinary.uploader.destroy(publicId);
        }

        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "stadiums",
            resource_type: "image",
          },
          async (error, result) => {
            if (error) {
              console.error("Cloudinary upload error:", error);
              return res.status(500).json({
                success: false,
                message: "Image upload failed",
              });
            }

            stadium.image = result.secure_url;

            const updatedStadium = await stadium.save();

            return res.status(200).json({
              success: true,
              message: "Stadium updated successfully",
              data: updatedStadium,
            });
          }
        );

        uploadStream.end(req.file.buffer);

      } catch (uploadError) {
        console.error("Upload error:", uploadError);
        return res.status(500).json({
          success: false,
          message: "Error uploading image",
        });
      }
    } else {
      const updatedStadium = await stadium.save();

      return res.status(200).json({
        success: true,
        message: "Stadium updated successfully",
        data: updatedStadium,
      });
    }
  } catch (error) {
    console.error("Update error:", error);
    res.status(500).json({
      success: false,
      message: "Error updating stadium",
      error: error.message,
    });
  }
};
export const replyToRequest = async (req, res) => {
  try {
    const { reservationId, response } = req.body;

    const reservation = await Reservation.findById(reservationId)
      .populate('stadium')
      .populate('user', '_id');
    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    // If confirming, check if there are still available terrains
    if (response === "confirmed") {
      const confirmedCount = await Reservation.countDocuments({
        stadium: reservation.stadium._id,
        date: reservation.date,
        timeSlot: reservation.timeSlot,
        status: 'confirmed'
      });

      if (confirmedCount >= reservation.stadium.numTer) {
        return res.status(409).json({ 
          message: "All terrains are already reserved for this time slot." 
        });
      }
    }

    reservation.status = response;
    await reservation.save();

    const io = req.app.get("io");
    
    // Emit to specific user if available
    if (reservation.user) {
      io.to(reservation.user._id.toString()).emit("reservationStatusChanged", {
        reservationId: reservation._id.toString(),
        status: reservation.status,
        date: reservation.date,
        timeSlot: reservation.timeSlot,
        stadiumId: reservation.stadium._id.toString(),
        userId: reservation.user._id.toString()
      });
    }
    
    // Also emit to stadium owner
    io.emit("reservationConfirmedOrCancelled", {
      reservationId: reservation._id.toString(),
      status: reservation.status,
      date: reservation.date,
      timeSlot: reservation.timeSlot,
      stadiumId: reservation.stadium._id.toString()
    });

    res.status(200).json({
      reservationId: reservation._id.toString(),
      status: reservation.status
    });

  } catch (error) {
    console.error("Error in replyToRequest:", error);
    res.status(500).json({ message: "Server error" });
  }
};



export const getAllStadiumsByOwner = async (req, res) => {
  try {

    const ownerId = req.user._id;

    const ownedStadiums = await Stadium.find({ owner: ownerId }).select('_id name city address image');
    console.log("Owned Stadiums:", ownedStadiums);

    if (ownedStadiums.length === 0) {
      return res.status(404).json({ message: "No stadiums found for this owner" });
    }

    res.status(200).json(ownedStadiums);
  } catch (error) {
    console.error("Error in getAllStadiumsByOwner:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};




export const getReservationsByStadium = async (req, res) => {
  try {
    const { stadiumId } = req.params;

    const stadium = await Stadium.findById(stadiumId);
    if (!stadium) {
      return res.status(404).json({ message: "Stadium not found" });
    }

    if (stadium.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized to view reservations for this stadium" });
    }

    const reservations = await Reservation.find({ stadium: stadiumId })
      .populate("user", "fullName email")
      .populate("stadium", "name city address");

    res.status(200).json({
      stadium,
      reservations
    });
  } catch (error) {
    console.error("Error in getReservationsByStadium:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find()
      .populate("user", "fullName email")
      .populate("stadium", "name city address")
      .sort({ createdAt: -1 });

    res.status(200).json(reservations);
  } catch (error) {
    console.error("Error in getAllReservations:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};



export const getReservations = async (req, res) => {
  try {
    const ownerId = req.user._id;

    // Get all stadium complexes owned by this owner
    const stadiums = await Stadium.find({ owner: ownerId })
      .select('_id name numTer')
      .lean();
    
    if (!stadiums || stadiums.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No stadiums found for this owner"
      });
    }

    const stadiumIds = stadiums.map(stadium => stadium._id);

    // Get all reservations for these stadiums
    const reservations = await Reservation.find({ stadium: { $in: stadiumIds } })
      .populate("user", "fullName email phone")
      .populate("stadium", "name numTer")
      .sort({ createdAt: -1 })
      .lean();

    // Calculate statistics
    const stats = {
      totalReservations: reservations.length,
      totalTerrains: stadiums.reduce((sum, stadium) => sum + stadium.numTer, 0),
      confirmed: reservations.filter(r => r.status === 'confirmed').length,
      pending: reservations.filter(r => r.status === 'pending').length,
      rejected: reservations.filter(r => r.status === 'rejected').length,
      cancelled: reservations.filter(r => r.status === 'cancelled').length,
      
      // Stadium complex statistics
      complexes: stadiums.map(stadium => ({
        id: stadium._id,
        name: stadium.name,
        terrains: stadium.numTer,
        reservations: reservations.filter(r => 
          r.stadium._id.equals(stadium._id)
        ).length
      })),
      
      // Time-based statistics
      timeSlotDistribution: calculateTimeSlotDistribution(reservations),
      dailyTrends: calculateDailyTrends(reservations),
      
      // Recent reservations
      recentReservations: reservations.slice(0, 10)
    };

    res.status(200).json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error("Error in getReservations:", error);
    res.status(500).json({
      success: false,
      message: "Server error while fetching reservations"
    });
  }
};

// Helper functions remain the same
function calculateTimeSlotDistribution(reservations) {
  const timeSlots = {};
  reservations.forEach(res => {
    timeSlots[res.timeSlot] = (timeSlots[res.timeSlot] || 0) + 1;
  });
  return Object.entries(timeSlots)
    .map(([slot, count]) => ({ slot, count }))
    .sort((a, b) => b.count - a.count);
}

function calculateDailyTrends(reservations) {
  const dailyStats = {};
  const now = new Date();
  const thirtyDaysAgo = new Date(now);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  for (let d = new Date(thirtyDaysAgo); d <= now; d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    dailyStats[dateStr] = { date: dateStr, count: 0 };
  }

  reservations.forEach(res => {
    const dateStr = new Date(res.date).toISOString().split('T')[0];
    if (dailyStats[dateStr]) {
      dailyStats[dateStr].count++;
    }
  });

  return Object.values(dailyStats).sort((a, b) => new Date(a.date) - new Date(b.date));
}
