const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { userAuth } = require('../middlewares/userAuth');

exports.signup = async (req, res) => {
    try {
        let { name, email, password, role, caId, phone, address } = req.body;

        // Trim inputs to remove leading/trailing spaces
        name = name?.trim();
        email = email?.trim();
        password = password?.trim();
        phone = phone?.trim();
        address = address?.trim();

        // Basic request validations
        if (!name || !email || !password || !role || !phone) {
            return res.status(400).json({ message: 'All required fields must be filled' });
        }

        if (role === 'Client' && !caId) {
            return res.status(400).json({ message: 'Client must have an assigned CA' });
        }

        // Email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        // Password validation using regex
        const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        if (!passwordRegex.test(password)) {
            return res.status(400).json({
                message:
                    'Password must be at least 8 characters long, contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&)'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role,
            caId: role === 'Client' ? caId : null,
            phone,
            address
        });

        await newUser.save();
        res.status(201).json({ message: 'User registered successfully', user: newUser });

    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: 'Invalid credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ message: 'Invalid credentials' });

        // Generate JWT
        const token = jwt.sign(
            { id: user._id.toString(), role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            maxAge: 24 * 60 * 60 * 1000, // 1 day
        });

        res.status(200).json({
            message: 'Login successful',
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.logout = (req, res) => { 
    res.cookie('token', '', {
        expires: new Date(0),
    });
    res.status(200).json({ message: 'Logged out successfully' });
};

exports.getUserProfile = async  (req,res) =>{
    try{
        const user = await User.findById(req.user.id)
        if (!user) return res.status(404).json({ message: 'User not found' });

        res.status(200).json({ user });

    }catch(error){
        throw error;
    }
}

exports.updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const allowedFields = ["name", "phone", "address"];

    // Filter only allowed fields from request body
    const updates = {};
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields provided for update" });
    }

    // Update user in DB and return the updated document
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true } // runValidators ensures schema validation
    );

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

