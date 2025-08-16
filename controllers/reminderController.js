const Reminder = require('../models/Reminder');
const User = require('../models/User');

// CA: Create Reminder
exports.createReminder = async (req, res) => {
  try {
    const { clientId, type, dueDate, notes } = req.body;
    const caId = req.user.id; // from token

    // Validate CA role
    const ca = await User.findById(caId);
    if (!ca || ca.role !== "CA") {
      return res.status(403).json({ message: "Only CA can create reminders" });
    }

    // Validate clientId
    if (!mongoose.Types.ObjectId.isValid(clientId)) {
      return res.status(400).json({ message: "Invalid clientId format" });
    }

    const client = await User.findById(clientId);
    if (!client || client.role !== "Client") {
      return res.status(404).json({ message: "Client not found or invalid" });
    }

    // Create reminder
    const reminder = new Reminder({
      clientId,
      caId,
      type,
      dueDate,
      notes
    });

    await reminder.save();

    res.status(201).json({
      message: "Reminder created successfully",
      reminder
    });

  } catch (error) {
    console.error("Error creating reminder:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

// CA: Get All Reminders
exports.getAllReminders = async (req, res) => {
    try {
        const reminders = await Reminder.find({ caId: req.user.id }).populate('clientId', 'name email');
        res.status(200).json(reminders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CA: Get Reminder by ID
exports.getReminderById = async (req, res) => {
    try {
        const reminder = await Reminder.findById(req.params.id)

        if (!reminder) {
            return res.status(404).json({ message: 'Reminder not found' });
        }

        // Ensure only CA who created it can view
        if (reminder.caId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // If populate failed because the clientId reference is broken
        if (!reminder.clientId) {
            return res.status(400).json({ 
                message: 'Client reference is missing or invalid. Please fix clientId in the reminder.' 
            });
        }

        res.status(200).json(reminder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// CA: Update Reminder
exports.updateReminder = async (req, res) => {
    try {
        const reminder = await Reminder.findById(req.params.id);
        if (!reminder) return res.status(404).json({ message: 'Reminder not found' });

        if (reminder.caId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const { dueDate, notes, type } = req.body;
        if (dueDate !== undefined) reminder.dueDate = dueDate;
        if (notes !== undefined) reminder.notes = notes;
        if (type !== undefined) reminder.type = type;

        await reminder.save();
        res.status(200).json(reminder);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// CA: Delete Reminder
exports.deleteReminder = async (req, res) => {
    try {
        const reminder = await Reminder.findById(req.params.id);
        if (!reminder) return res.status(404).json({ message: 'Reminder not found' });

        if (reminder.caId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await Reminder.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Reminder deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Client: Get My Reminders
const mongoose = require('mongoose');

exports.getClientReminders = async (req, res) => {
    try {
        console.log("User Id : ",req.user.id)
        const clientObjectId = req.user.id; // ✅ ensure valid ObjectId

        const reminders = await Reminder.find({ clientId: clientObjectId })
            .populate('caId', 'name email');

        res.status(200).json(reminders);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Client: Get a specific reminder by ID
exports.getClientReminderById = async (req, res) => {
  try {
    const reminder = await Reminder.findById(req.params.id)
      .populate('caId', 'name email');

    if (!reminder) {
      return res.status(404).json({ message: 'Reminder not found' });
    }

    // Ensure reminder belongs to this client
    if (reminder.clientId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.status(200).json(reminder);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


