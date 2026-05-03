const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/authRoutes');
const clientRoutes = require('./routes/clientRoutes');
const propertyRoutes = require('./routes/propertyRoutes');
const pipelineRoutes = require('./routes/pipelineRoutes');
const paymentRoutes = require('./routes/paymentRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

// Import models for initialization
const User = require('./models/User');
const Property = require('./models/Property');
const Client = require('./models/Client');

const app = express();
let isDatabaseConnected = false;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/nasew_crm';
mongoose.set('bufferCommands', false);

async function connectToDatabase() {
  await mongoose.connect(MONGODB_URI, {
    serverSelectionTimeoutMS: 10000
  });
  isDatabaseConnected = true;
  console.log('MongoDB connected successfully');
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/properties', propertyRoutes);
app.use('/api/pipelines', pipelineRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'NASEW CRM API is running',
    database: isDatabaseConnected ? 'connected' : 'disconnected'
  });
});

// Initialize database with sample data
async function initializeDatabase() {
  console.log('\nChecking database...');

  // Create Admin user
  const adminExists = await User.findOne({ role: 'Admin' });
  if (!adminExists) {
    await User.create({
      username: 'admin',
      fullname: 'System Administrator',
      email: 'admin@nasew.com',
      phone: '0912345678',
      role: 'Admin',
      passwordHash: 'Admin@123',
      status: 'Active'
    });
    console.log('Admin user created: admin / Admin@123');
  } else {
    console.log('Admin user already exists');
  }

  // Create Manager
  const managerExists = await User.findOne({ role: 'Manager' });
  if (!managerExists) {
    await User.create({
      username: 'manager',
      fullname: 'Sarah Johnson',
      email: 'manager@nasew.com',
      phone: '0912345679',
      role: 'Manager',
      passwordHash: 'Manager@123',
      status: 'Active'
    });
    console.log('Manager user created: manager / Manager@123');
  }

  // Create Sales Agent
  const agentExists = await User.findOne({ role: 'Sales Agent' });
  let agentId;
  if (!agentExists) {
    const agent = await User.create({
      username: 'agent1',
      fullname: 'John Smith',
      email: 'agent@nasew.com',
      phone: '0912345680',
      role: 'Sales Agent',
      passwordHash: 'Agent@123',
      status: 'Active'
    });
    agentId = agent._id;
    console.log('Sales Agent created: agent1 / Agent@123');

    // Create sample clients for this agent
    await Client.create([
      {
        firstName: 'Abebe',
        lastName: 'Kebede',
        email: 'abebe@example.com',
        phone: '0911111111',
        leadSource: 'Website',
        status: 'Qualified',
        assignedAgentId: agentId
      },
      {
        firstName: 'Tigist',
        lastName: 'Demeke',
        email: 'tigist@example.com',
        phone: '0922222222',
        leadSource: 'Referral',
        status: 'Prospect',
        assignedAgentId: agentId
      },
      {
        firstName: 'Samuel',
        lastName: 'Tadesse',
        email: 'samuel@example.com',
        phone: '0933333333',
        leadSource: 'Social Media',
        status: 'Lead',
        assignedAgentId: agentId
      }
    ]);
    console.log('Sample clients created');
  }

  // Create Operations Officer
  const opsExists = await User.findOne({ role: 'Operations Officer' });
  if (!opsExists) {
    await User.create({
      username: 'ops_officer',
      fullname: 'Michael Tsegaye',
      email: 'ops@nasew.com',
      phone: '0912345681',
      role: 'Operations Officer',
      passwordHash: 'Ops@123',
      status: 'Active'
    });
    console.log('Operations Officer created: ops_officer / Ops@123');
  }

  // Create sample properties
  const propertyCount = await Property.countDocuments();
  if (propertyCount === 0) {
    await Property.create([
      {
        propertyId: 'NAS-APT-001',
        propertyType: 'Apartment',
        title: 'Modern 2BR Apartment - Bole',
        description: 'Beautiful modern apartment with panoramic city view. Close to Edna Mall and major amenities.',
        location: { address: 'Bole Road', city: 'Addis Ababa', subCity: 'Bole' },
        size: 120,
        price: 5500000,
        bedrooms: 2,
        bathrooms: 2,
        status: 'Available',
        amenities: ['Parking', 'Elevator', 'Security', 'Water Tank', 'Generator']
      },
      {
        propertyId: 'NAS-VIL-001',
        propertyType: 'Villa',
        title: 'Luxury 4BR Villa - CMC',
        description: 'Spacious villa with garden, private parking, and 24/7 security. Perfect for families.',
        location: { address: 'CMC Road', city: 'Addis Ababa', subCity: 'CMC' },
        size: 380,
        price: 18500000,
        bedrooms: 4,
        bathrooms: 4,
        status: 'Available',
        amenities: ['Garden', 'Parking', 'Security', 'Water Tank', 'Solar System', 'Furnished']
      },
      {
        propertyId: 'NAS-APT-002',
        propertyType: 'Apartment',
        title: 'Cozy Studio - Ayat',
        description: 'Perfect for singles or couples. Fully finished with modern fixtures.',
        location: { address: 'Ayat Road', city: 'Addis Ababa', subCity: 'Ayat' },
        size: 65,
        price: 2850000,
        bedrooms: 1,
        bathrooms: 1,
        status: 'Reserved',
        amenities: ['Parking', 'Security', 'Water Tank']
      },
      {
        propertyId: 'NAS-COM-001',
        propertyType: 'Commercial',
        title: 'Commercial Space - Mexico',
        description: 'Prime location for office or retail business. High foot traffic area.',
        location: { address: 'Mexico Square', city: 'Addis Ababa', subCity: 'Mexico' },
        size: 200,
        price: 12500000,
        bedrooms: 0,
        bathrooms: 2,
        status: 'Available',
        amenities: ['Parking', 'Security', 'Store Front']
      },
      {
        propertyId: 'NAS-APT-003',
        propertyType: 'Apartment',
        title: '3BR Family Apartment - Summit',
        description: 'Spacious apartment with balcony, parking, and beautiful city views.',
        location: { address: 'Summit Road', city: 'Addis Ababa', subCity: 'Summit' },
        size: 165,
        price: 7850000,
        bedrooms: 3,
        bathrooms: 2,
        status: 'Available',
        amenities: ['Balcony', 'Parking', 'Elevator', 'Security']
      }
    ]);
    console.log('5 sample properties created');
  }

  console.log('\n' + '='.repeat(50));
  console.log('DATABASE INITIALIZATION COMPLETE');
  console.log('='.repeat(50));
  console.log('\nLOGIN CREDENTIALS:');
  console.log('---------------------------------');
  console.log('Admin:        admin / Admin@123');
  console.log('Manager:      manager / Manager@123');
  console.log('Sales Agent:  agent1 / Agent@123');
  console.log('Operations:   ops_officer / Ops@123');
  console.log('---------------------------------\n');
}

// Start server
const PORT = process.env.PORT || 5000;

async function startServer() {
  app.listen(PORT, () => {
    console.log(`\nNASEW CRM Server running on http://localhost:${PORT}`);
    console.log(`API available at http://localhost:${PORT}/api`);
  });

  try {
    await connectToDatabase();
    await initializeDatabase();
  } catch (error) {
    isDatabaseConnected = false;
    console.error('MongoDB startup error:', error.message);
    console.error('The API is still running, but database-backed routes will fail until MongoDB is reachable.');
  }
}

startServer();
