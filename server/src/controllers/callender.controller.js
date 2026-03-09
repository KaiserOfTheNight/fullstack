import Reservation from '../models/reservation.model.js';
import Stadium from "../models/stadium.model.js";

export const getReservedSlots = async (req, res) => {
  try {
    const { stadiumId } = req.params;
    const daysToShow = 30;

    const stadium = await Stadium.findById(stadiumId);
    if (!stadium) {
      return res.status(404).json({ message: "Stadium not found" });
    }

    const calendar = {};

    for (let i = 0; i < daysToShow; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dateStr = date.toISOString().split('T')[0]; 

      const reservations = await Reservation.find({
        stadium: stadiumId,
        date: dateStr,
        status: { $in: ['confirmed'] } 
      });

      // Group by timeSlot and count reservations
      const slotCounts = {};
      reservations.forEach(r => {
        slotCounts[r.timeSlot] = (slotCounts[r.timeSlot] || 0) + 1;
      });

      // Prepare response with availability info
      calendar[dateStr] = Object.keys(slotCounts).map(timeSlot => ({
        timeSlot,
        reservedTerrains: slotCounts[timeSlot],
        availableTerrains: stadium.numTer - slotCounts[timeSlot]
      }));

      // Include all time slots with full availability if not reserved at all
      // (You might want to customize this based on your time slot system)
    }

    res.status(200).json({
      stadiumId,
      numTer: stadium.numTer,
      calendar
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
