import ContactMessage from "../models/contactMessage.model.js";

export const createContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const created = await ContactMessage.create({
      name,
      email,
      subject,
      message,
    });

    return res.status(201).json({
      message: "Message sent successfully.",
      data: created,
    });
  } catch (error) {
    return res.status(500).json({ message: "Server error." });
  }
};

export const getContactMessages = async (_req, res) => {
  try {
    const messages = await ContactMessage.find().sort({ createdAt: -1 });
    return res.status(200).json(messages);
  } catch (error) {
    return res.status(500).json({ message: "Server error." });
  }
};

export const markContactMessageAsRead = async (req, res) => {
  try {
    const updated = await ContactMessage.findByIdAndUpdate(
      req.params.id,
      { isRead: true },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Message not found." });
    }

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ message: "Server error." });
  }
};
