import cloudinary from "../lib/cloudinary.js";
import { generateToken } from "../lib/utils.js";
import Stadium from "../models/stadium.model.js";

import Reservation from "../models/reservation.model.js";
import User from "../models/user.model.js";

export const getReservations = async (req, res) => {
  const { status } = req.params;
  const user = req.user._id;

  try {
    const reservations = await Reservation.find({ user, ...(status !== 'all' && { status }) })
      .populate('stadium', 'name address pricePerHour')
      .sort({ createdAt: -1 }); 

    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const userId = req.user._id; 
    const { fullName, email, phone, city, password } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (fullName) user.fullName = fullName;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (city) user.city = city;

    if (password) {
      if (password.length < 6) {
        return res.status(400).json({ message: "Password must be at least 6 characters" });
      }
      user.password = password
    }

    await user.save();

    generateToken(user._id, res);

    res.status(200).json({
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      city: user.city,
      createdAt: user.createdAt,
      role:user.role
    });
  } catch (error) {
    console.log("Error in updateProfile controller:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};


export const deleteAccount = async (req, res) => {
  try {
    const userId = req.user._id; 
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    await User.deleteOne({ _id: userId });

    res.cookie("jwt", "", { maxAge: 0 });

    res.status(200).json({ message: "Account deleted successfully" });
  } catch (error) {
    console.log("Error in deleteAccount controller:", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
};


export const changeProfileImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    const userId = req.user._id; 

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "users",
        resource_type: "image",
      },
      async (error, result) => {
        if (error) {
          console.error("Cloudinary upload error:", error);
          return res.status(500).json({ message: "Image upload failed" });
        }

        const user = await User.findById(userId);
        if (!user) {
          return res.status(404).json({ message: "User not found" });
        }

        user.image = result.secure_url;
        await user.save();

        res.status(200).json({
          message: "Profile image updated successfully",
          image: user.image,
        });
      }
    );

    uploadStream.end(req.file.buffer);

  } catch (error) {
    console.error("Error in changeProfileImage controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};


export const cancelRequest = async (req, res) => {
  try {
    const reservationId = req.params.id;
    const userId = req.user._id;

    const reservation = await Reservation.findById(reservationId);

    if (!reservation) {
      return res.status(404).json({ message: "Reservation not found" });
    }

    if (reservation.user.toString() !== userId.toString()) {
      return res.status(403).json({ message: "You are not authorized to cancel this reservation" });
    }


    reservation.status = "cancelled";
    await reservation.save();

    res.status(200).json({ message: "Reservation cancelled successfully" });

  } catch (error) {
    console.error("Error in cancelRequest controller:", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
};



export const getAllOwners = async (req, res) => {
  try {
    const owners = await User.find({ role: "Owner" }).select("_id fullName");
    console.log("Owners fetched successfully:", owners);
    return res.status(200).json(owners);

  } catch (error) {
    console.error("Error in getAllOwners controller:", error.message);
    return res.status(500).json({ message: "Server error" });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.status(200).json(users);
  } catch (error) {
    console.error("Error in getAllUsers controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

//get one user

export const getUserById = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    console.error("Error in getUserById controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminUpdateUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const { fullName, email, phone, city, role } = req.body;

    if (role && !['Player', 'Admin', 'Owner'].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const updateFields = {};
    if (fullName) updateFields.fullName = fullName;
    if (email)    updateFields.email    = email;
    if (phone)    updateFields.phone    = phone;
    if (city)     updateFields.city     = city;
    if (role)     updateFields.role     = role;

    const user = await User.findByIdAndUpdate(
      userId,
      updateFields,
      { new: true, runValidators: false }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Error in adminUpdateUser controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const adminDeleteUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot delete your own account" });
    }

    await User.deleteOne({ _id: userId });

    res.status(200).json({ message: "User deleted successfully" });
  } catch (error) {
    console.error("Error in adminDeleteUser controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};

export const updateUserRole = async (req, res) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    if (!['Player', 'Admin', 'Owner'].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    // Prevent changing own role
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ message: "Cannot change your own role" });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true, runValidators: false } // ← only validates the fields being updated
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(user);
  } catch (error) {
    console.error("Error in updateUserRole controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};


// add createUser  for make admin can carete  just craete not login or sign in
export const createUser = async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }

    if (!['Player', 'Admin', 'Owner'].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const newUser = new User({
      fullName,
      email,
      password,
      role,
    });

    await newUser.save();

    res.status(201).json({
      _id: newUser._id,
      fullName: newUser.fullName,
      email: newUser.email,
      role: newUser.role,
      createdAt: newUser.createdAt,
    });
  } catch (error) {
    console.error("Error in createUser controller:", error.message);
    res.status(500).json({ message: "Server error" });
  }
};


export const getPendingReservationsForStadium = async (req, res) => {
  try {
    const userId = req.user._id;          
    const { stadiumId } = req.params;      

    const stadium = await Stadium.findOne({ _id: stadiumId, owner: userId });
    if (!stadium) {
      return res.status(404).json({ message: 'Stadium not found or not owned by user' });
    }

    const pendingReservations = await Reservation.find({
      stadium: stadiumId,
      status: 'pending'
    }).populate('user', 'fullName email'); 

    res.status(200).json({
      stadium,
      reservations: pendingReservations
    });

  } catch (error) {
    console.error('Error fetching pending reservations:', error);
    res.status(500).json({ message: 'Server error' });
  }
};