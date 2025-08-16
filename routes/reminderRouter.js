const express = require('express');
const router = express.Router();
const reminderController = require('../controllers/reminderController');
const { userAuth } = require('../middlewares/userAuth.js');

// Client Routes
router.get('/client', userAuth, reminderController.getClientReminders);
router.get('/client/:id', userAuth, reminderController.getClientReminderById);

// CA Routes
router.post('/', userAuth, reminderController.createReminder);
router.get('/', userAuth,  reminderController.getAllReminders);
router.get('/:id', userAuth, reminderController.getReminderById);
router.put('/:id', userAuth, reminderController.updateReminder);
router.delete('/:id', userAuth, reminderController.deleteReminder);

module.exports = router;
