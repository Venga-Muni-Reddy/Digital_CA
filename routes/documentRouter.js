const express = require("express");
const router = express.Router();
const { userAuth } = require("../middlewares/userAuth");
const documentController = require("../controllers/documentController");

// Client routes
router.post("/client/create", userAuth, documentController.createDocument);
router.get("/client/fetch", userAuth, documentController.getDocuments);
router.delete("/client/delete/:id", userAuth, documentController.deleteDocument);

// CA routes
router.post("/ca/create", userAuth, documentController.createDocument);

router.get("/ca/fetch", userAuth, documentController.getDocuments);
router.get("/ca/fetch/:clientId", userAuth, documentController.getDocuments);
router.delete("/ca/delete/:id", userAuth, documentController.deleteDocument);

module.exports = router;
