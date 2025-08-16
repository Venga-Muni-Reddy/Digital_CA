const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { 
        type: String,
        required: [true, 'Name is required'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters long']
    },
    email: { 
        type: String, 
        required: [true, 'Email is required'], 
        unique: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password: { 
        type: String, 
        required: [true, 'Password is required'],
        minlength: [8, 'Password must be at least 8 characters long'],
    },
    role: { 
        type: String, 
        enum: ['CA', 'Client'], 
        required: [true, 'Role is required'] 
    },
    caId: { 
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User', 
        default: null
    },
    phone: { 
        type: String, 
        required: [true, 'Phone number is required'],
        match: [/^[0-9]{10}$/, 'Phone number must be exactly 10 digits']
    },
    address: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
