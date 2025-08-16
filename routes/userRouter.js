const express = require('express');
const router = express.Router();
const { signup,login,logout, getUserProfile,updateProfile } = require('../controllers/userController');
const { userAuth } = require('../middlewares/userAuth');


router.post('/signup', signup);
router.post('/login', login);
router.post('/logout', logout);
router.get('/getProfile',userAuth,getUserProfile)
router.put("/updateProfile",userAuth,updateProfile)
module.exports = router;
