import User from "../models/user.model.js";

export const changeAuto = async (req, res) => {
  try {
    const userId = req.user._id;
    const io = req.app.get("io"); // Get the socket.io instance

    const owner = await User.findById(userId);

    if (!owner) {
      return res.status(404).json({ message: "User not found" });
    }

    owner.isReserveAuto = !owner.isReserveAuto;
    await owner.save();

    // Emit socket event to all connected clients
    io.emit("autoReserveChanged", {
      ownerId: userId.toString(),
      isReserveAuto: owner.isReserveAuto
    });

    res.json({
      message: "Reserve auto status updated successfully",
      isReserveAuto: owner.isReserveAuto
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};