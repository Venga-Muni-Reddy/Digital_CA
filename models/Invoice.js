const mongoose = require('mongoose');
const Counter = require('./Counter'); 

const invoiceSchema = new mongoose.Schema({
    clientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    caId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        required: true
    },
    invoiceNumber: {
        type: String,
        unique: true
    },
    amount: {
        type: Number,
        required: true
    },
    dueDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ['Pending', 'Paid'],
        default: 'Pending'
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Pre-save hook: auto-generate invoiceNumber & update updatedAt
invoiceSchema.pre('save', async function(next) {
    try {
        const invoice = this;

        // Auto-generate invoiceNumber only for new invoices
        if (invoice.isNew) {
            const counter = await Counter.findByIdAndUpdate(
                { _id: 'invoice' },
                { $inc: { seq: 1 } },
                { new: true, upsert: true } // create if doesn't exist
            );

            invoice.invoiceNumber = `INV-${counter.seq.toString().padStart(4, '0')}`; // e.g., INV-0001
        }

        // Always update the updatedAt timestamp
        invoice.updatedAt = Date.now();

        next();
    } catch (error) {
        next(error);
    }
});

module.exports = mongoose.model('Invoice', invoiceSchema);
