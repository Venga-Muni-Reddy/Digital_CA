const Invoice = require('../models/Invoice');

// CA creates invoice
exports.createInvoice = async (req, res) => {
    try {
        const { clientId, amount, dueDate } = req.body; // no invoiceNumber
        const caId = req.user.id;

        if(caId === clientId){
          return res.status(400).json({message:"Invoice creation denied for client"})
        }

        if (!clientId || !amount || !dueDate) {
            return res.status(400).json({ message: 'Client, amount, and dueDate are required' });
        }

        const invoice = new Invoice({ clientId, caId, amount, dueDate });
        await invoice.save();

        res.status(201).json(invoice);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
    
// Get invoices (CA or Client)
exports.getAllInvoices = async (req, res) => {
  try {
    const { status } = req.query; // ?status=Pending or Paid
    let filter = {};

    if (req.user.role === 'CA') {
      filter.caId = req.user.id; // Only invoices created by this CA
    } else if (req.user.role === 'Client') {
      filter.clientId = req.user.id; // Only invoices of this client
    }

    // Apply status filter for both roles
    if (status) {
      filter.status = status;
    }

    const invoices = await Invoice.find(filter)
      .populate('clientId', 'name email')
      .sort({ createdAt: -1 });

    res.status(200).json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



// Get invoice by ID
exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('clientId', 'name email caId');

    if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

    // If client: ensure it's their invoice
    if (req.user.role === 'Client' && invoice.clientId._id.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // If CA: ensure invoice belongs to them
    if (req.user.role === 'CA' && invoice.caId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.status(200).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Update invoice (CA only)
exports.updateInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) {
            return res.status(404).json({ message: 'Invoice not found' });
        }

        // Ensure only CA who created it can update
        if (invoice.caId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Allowed fields
        const allowedUpdates = ["amount", "dueDate", "status"];
        const updates = Object.keys(req.body);

        // Validate fields
        const isValidOperation = updates.every((field) =>
            allowedUpdates.includes(field)
        );

        if (!isValidOperation) {
            return res.status(400).json({ message: "Invalid update fields" });
        }

        // Apply updates
        updates.forEach((field) => {
            invoice[field] = req.body[field];
        });

        await invoice.save();
        res.status(200).json(invoice);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Delete invoice (CA only)
exports.deleteInvoice = async (req, res) => {
    try {
        const invoice = await Invoice.findById(req.params.id);
        if (!invoice) return res.status(404).json({ message: 'Invoice not found' });

        if (invoice.caId.toString() !== req.user.id.toString()) {
            return res.status(403).json({ message: 'Access denied' });
        }

        await Invoice.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Invoice deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
