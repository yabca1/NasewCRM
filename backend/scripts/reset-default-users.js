const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');

dotenv.config();

const defaultUsers = [
  { username: 'admin', password: 'Admin@123' },
  { username: 'manager', password: 'Manager@123' },
  { username: 'agent1', password: 'Agent@123' },
  { username: 'ops_officer', password: 'Ops@123' },
];

async function resetDefaultUsers() {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/nasew_crm';

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  for (const { username, password } of defaultUsers) {
    const user = await User.findOne({ username });

    if (!user) {
      console.log(`Skipped ${username}: user not found`);
      continue;
    }

    user.passwordHash = password;
    user.status = 'Active';
    await user.save();
    console.log(`Reset ${username}`);
  }

  await mongoose.disconnect();
}

resetDefaultUsers()
  .then(() => {
    console.log('Default user passwords reset.');
    process.exit(0);
  })
  .catch(async (error) => {
    console.error(error.message);
    await mongoose.disconnect();
    process.exit(1);
  });
