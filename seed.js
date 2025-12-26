const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// Import models
const ErrorModel = require('./src/models/Error');
const ProjectModel = require('./src/models/Project');
const UserModel = require('./src/models/User');

// Sample users to create
const sampleUsers = [
  {
    email: 'john@example.com',
    name: 'John Doe',
    googleId: 'google-id-john-123',
    avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=random'
  },
  {
    email: 'sarah@example.com',
    name: 'Sarah Smith',
    googleId: 'google-id-sarah-456',
    avatar: 'https://ui-avatars.com/api/?name=Sarah+Smith&background=random'
  },
  {
    email: 'mike@example.com',
    name: 'Mike Johnson',
    googleId: 'google-id-mike-789',
    avatar: 'https://ui-avatars.com/api/?name=Mike+Johnson&background=random'
  }
];

// Sample projects (will be populated with user IDs after users are created)
const createSampleProjects = (users) => {
  const [john, sarah, mike] = users;
  
  return [
    {
      name: 'Web App',
      apiKey: 'dev-project-key',
      description: 'Main web application',
      owner: john._id,
      teamMembers: [
        { user: john._id, role: 'owner' },
        { user: sarah._id, role: 'dev' },
        { user: mike._id, role: 'viewer' }
      ],
      settings: {
        notificationsEnabled: true,
        discordWebhook: '',
        slackWebhook: ''
      }
    },
    {
      name: 'Mobile App',
      apiKey: 'mobile-app-key-123',
      description: 'iOS and Android mobile application',
      owner: john._id,
      teamMembers: [
        { user: john._id, role: 'owner' },
        { user: sarah._id, role: 'dev' }
      ],
      settings: {
        notificationsEnabled: true
      }
    },
    {
      name: 'API Service',
      apiKey: 'api-service-key-456',
      description: 'Backend API microservice',
      owner: sarah._id,
      teamMembers: [
        { user: sarah._id, role: 'owner' },
        { user: mike._id, role: 'dev' }
      ],
      settings: {
        notificationsEnabled: false
      }
    }
  ];
};

// Sample errors
const generateSampleErrors = (projectKey) => {
  const errorTypes = [
    'TypeError: Cannot read property \'map\' of undefined',
    'ReferenceError: fetchData is not defined',
    'SyntaxError: Unexpected token )',
    'NetworkError: Failed to fetch',
    'SecurityError: Blocked a frame with origin',
    'RangeError: Maximum call stack size exceeded',
    'Error: Request failed with status code 500',
    'TypeError: undefined is not a function',
    'Error: Element with id not found',
    'ValidationError: Email is required'
  ];

  const urls = [
    'https://example.com/dashboard',
    'https://example.com/profile',
    'https://example.com/settings',
    'https://example.com/api/data',
    'https://example.com/checkout',
    'https://example.com/login',
    'https://example.com/products',
    'https://example.com/cart'
  ];

  const browsers = [
    { name: 'Chrome', version: '120.0.0', os: 'Windows 10' },
    { name: 'Safari', version: '17.0', os: 'macOS Sonoma' },
    { name: 'Firefox', version: '121.0', os: 'Linux' },
    { name: 'Edge', version: '120.0.0', os: 'Windows 11' },
    { name: 'Chrome', version: '120.0.0', os: 'macOS Monterey' }
  ];

  const statuses = ['New', 'Investigating', 'Resolved', 'Ignored'];
  const errors = [];

  // Generate 15-25 errors per project
  const count = Math.floor(Math.random() * 11) + 15;

  for (let i = 0; i < count; i++) {
    const daysAgo = Math.floor(Math.random() * 7);
    const hoursAgo = Math.floor(Math.random() * 24);
    const firstSeen = new Date();
    firstSeen.setDate(firstSeen.getDate() - daysAgo);
    firstSeen.setHours(firstSeen.getHours() - hoursAgo);

    const lastSeen = new Date(firstSeen);
    lastSeen.setMinutes(lastSeen.getMinutes() + Math.floor(Math.random() * 120));

    const message = errorTypes[Math.floor(Math.random() * errorTypes.length)];
    const url = urls[Math.floor(Math.random() * urls.length)];
    const browser = browsers[Math.floor(Math.random() * browsers.length)];
    const line = Math.floor(Math.random() * 500) + 1;
    const column = Math.floor(Math.random() * 80) + 1;

    const fingerprint = Buffer.from([message, url].join('||')).toString('base64');

    errors.push({
      projectKey,
      fingerprint,
      message,
      stack: `${message}\n    at Object.<anonymous> (app.js:${line}:${column})\n    at Module._compile (internal/modules/cjs/loader.js:1063:30)\n    at Object.Module._extensions..js (internal/modules/cjs/loader.js:1092:10)`,
      url,
      line,
      column,
      browser,
      device: `${browser.name} ${browser.version} on ${browser.os}`,
      sessionId: `sess-${Math.random().toString(36).substr(2, 9)}`,
      metadata: {
        userAgent: `Mozilla/5.0 (${browser.os}) AppleWebKit/537.36`,
        viewport: '1920x1080',
        type: 'runtime'
      },
      occurrenceCount: Math.floor(Math.random() * 50) + 1,
      firstSeen,
      lastSeen,
      status: statuses[Math.floor(Math.random() * statuses.length)],
      assignedTo: Math.random() > 0.7 ? 'john@example.com' : null
    });
  }

  return errors;
};

async function seedDatabase() {
  try {
    const MONGODB_URI = process.env.MONGODB_URI;

    if (!MONGODB_URI) {
      console.log('⚠️  No MONGODB_URI found in .env file');
      console.log('📝 Using in-memory storage instead');
      console.log('💡 To use MongoDB, add MONGODB_URI to your .env file');
      console.log('   Example: MONGODB_URI=mongodb://localhost:27017/sniplog');
      return;
    }

    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await UserModel.deleteMany({});
    await ProjectModel.deleteMany({});
    await ErrorModel.deleteMany({});

    // Seed users first
    console.log('👥 Seeding users...');
    const users = await UserModel.insertMany(sampleUsers);
    console.log(`✅ Created ${users.length} users`);

    // Seed projects with user references
    console.log('📦 Seeding projects...');
    const sampleProjects = createSampleProjects(users);
    const projects = await ProjectModel.insertMany(sampleProjects);
    console.log(`✅ Created ${projects.length} projects`);

    // Seed errors for each project
    console.log('🐛 Seeding errors...');
    let totalErrors = 0;

    for (const project of projects) {
      const errors = generateSampleErrors(project.apiKey);
      await ErrorModel.insertMany(errors);
      totalErrors += errors.length;
      console.log(`   ✅ Created ${errors.length} errors for "${project.name}"`);
    }

    console.log(`✅ Created ${totalErrors} total errors`);
    console.log('');
    console.log('🎉 Database seeding completed successfully!');
    console.log('');
    console.log('📊 Summary:');
    console.log(`   - Users: ${users.length}`);
    console.log(`   - Projects: ${projects.length}`);
    console.log(`   - Errors: ${totalErrors}`);
    console.log('');
    console.log('🚀 You can now start your backend server:');
    console.log('   npm start');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase };

