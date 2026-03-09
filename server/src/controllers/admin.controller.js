import User from "../models/user.model.js";
import Stadium from "../models/stadium.model.js";
import Reservation from "../models/reservation.model.js";
import ContactMessage from "../models/contactMessage.model.js";

export const getAdminAnalytics = async (req, res) => {
  try {
    const [users, stadiums, reservations, messages] = await Promise.all([
      User.find({}, "role createdAt").lean(),
      Stadium.find({}, "city createdAt").lean(),
      Reservation.find({}, "status createdAt").lean(),
      ContactMessage.find({}, "isRead createdAt").lean(),
    ]);

    const reservationStatus = { pending: 0, confirmed: 0, cancelled: 0, rejected: 0 };
    const userRoles = { Admin: 0, Owner: 0, Player: 0 };
    const stadiumsByCity = {};
    const monthlyReservationsMap = {};
    const now = new Date();

    for (let i = 5; i >= 0; i -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthlyReservationsMap[key] = 0;
    }

    users.forEach((user) => {
      if (userRoles[user.role] !== undefined) userRoles[user.role] += 1;
    });

    stadiums.forEach((stadium) => {
      if (!stadium.city) return;
      stadiumsByCity[stadium.city] = (stadiumsByCity[stadium.city] || 0) + 1;
    });

    reservations.forEach((reservation) => {
      if (reservationStatus[reservation.status] !== undefined) {
        reservationStatus[reservation.status] += 1;
      }

      const createdAt = new Date(reservation.createdAt);
      const monthKey = `${createdAt.getFullYear()}-${String(createdAt.getMonth() + 1).padStart(2, "0")}`;
      if (monthlyReservationsMap[monthKey] !== undefined) {
        monthlyReservationsMap[monthKey] += 1;
      }
    });

    const unreadMessages = messages.reduce((count, message) => count + (message.isRead ? 0 : 1), 0);

    const monthlyReservations = Object.entries(monthlyReservationsMap).map(([month, total]) => ({
      month,
      total,
    }));

    const topCities = Object.entries(stadiumsByCity)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);

    res.status(200).json({
      overview: {
        users: users.length,
        stadiums: stadiums.length,
        reservations: reservations.length,
        messages: messages.length,
        unreadMessages,
      },
      userRoles,
      reservationStatus,
      monthlyReservations,
      topCities,
    });
  } catch (error) {
    console.error("Error in getAdminAnalytics controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};
