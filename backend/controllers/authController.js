const jwt = require('jsonwebtoken');
const User = require('../models/User');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
    
    if (user.status !== 'Active') {
      return res.status(401).json({ message: 'Account is not active' });
    }
    
    user.lastLogin = new Date();
    await user.save();
    
    const payload = {
      id: user._id,
      username: user.username,
      role: user.role,
      fullname: user.fullname
    };
    
    const token = jwt.sign(payload, process.env.JWT_SECRET || 'nasew_crm_secret_key_2025', {
      expiresIn: '8h'
    });
    
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        fullname: user.fullname,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash');
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { login, getMe };