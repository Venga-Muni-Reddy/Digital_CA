const express = require('express');
const router = express.Router();
const { createInvoice, getAllInvoices, getInvoiceById, updateInvoice, deleteInvoice } = require('../controllers/invoiceController');
const { userAuth } = require('../middlewares/userAuth.js');

// CA-only routes
router.post('/', userAuth, createInvoice);
router.get('/', userAuth, getAllInvoices);
router.put('/:id', userAuth, updateInvoice);
router.delete('/:id', userAuth, deleteInvoice);

// CA + Client route to get invoice by ID
router.get('/:id', userAuth, getInvoiceById);

module.exports = router;
