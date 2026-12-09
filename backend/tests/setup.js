const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

// No Redis or outbound email in tests.
jest.mock('../src/config/redis', () => ({
  connectRedis: jest.fn(),
  getRedis: jest.fn(),
  cache: {
    get: jest.fn().mockResolvedValue(null),
    set: jest.fn().mockResolvedValue(undefined),
    del: jest.fn().mockResolvedValue(undefined),
    delPattern: jest.fn().mockResolvedValue(undefined),
  },
}));

jest.mock('../src/utils/email', () => ({
  sendEmail: jest.fn().mockResolvedValue(undefined),
  emailTemplates: {
    welcome: jest.fn(() => ({ subject: 'welcome', html: '' })),
    resetPassword: jest.fn(() => ({ subject: 'reset', html: '' })),
  },
}));

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  // The MongoDB driver loads `os` with a dynamic import(), which Jest's sandbox blocks,
  // so hand it over directly. Without this the server rejects the handshake.
  await mongoose.connect(mongod.getUri(), { runtimeAdapters: { os: require('os') } });
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});

// Keep test output readable and stop tests writing to the log files.
require('../src/utils/logger').silent = true;
