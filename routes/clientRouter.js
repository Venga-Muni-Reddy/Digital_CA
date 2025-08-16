const express = require('express')
const { userAuth } = require('../middlewares/userAuth')
const { getClients,getClient } = require('../controllers/clientController')

const router = express.Router()

router.get("/clients",userAuth,getClients)
router.get("/client/:id",userAuth,getClient)


module.exports = router