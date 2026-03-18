/**
 * PropFix Database Seeder
 * Run: node seed.js
 * Clears existing data and seeds demo accounts + sample data
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Property = require('./models/Property');
const Ticket = require('./models/Ticket');
const Comment = require('./models/Comment');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/propfix';

const USERS = [
  { name: 'Alex Manager', email: 'manager@propfix.dev', password: 'password123', role: 'manager', phone: '+1-555-0100' },
  { name: 'Sam Tenant', email: 'tenant@propfix.dev', password: 'password123', role: 'tenant', phone: '+1-555-0101' },
  { name: 'Jordan Tenant', email: 'tenant2@propfix.dev', password: 'password123', role: 'tenant', phone: '+1-555-0102' },
  { name: 'Chris Contractor', email: 'contractor@propfix.dev', password: 'password123', role: 'contractor', phone: '+1-555-0103' },
  { name: 'Taylor Contractor', email: 'contractor2@propfix.dev', password: 'password123', role: 'contractor', phone: '+1-555-0104' },
];

const TICKET_TEMPLATES = [
  {
    title: 'Leaking faucet in kitchen',
    description: 'The kitchen faucet has been dripping constantly for the past 3 days. Water is pooling under the sink and I can hear dripping at night.',
    priority: 'high',
    category: 'plumbing',
    status: 'open',
  },
  {
    title: 'Broken HVAC unit – no heat',
    description: 'The heating system stopped working yesterday evening. Indoor temperature is dropping. This is urgent especially with the cold weather forecast.',
    priority: 'urgent',
    category: 'hvac',
    status: 'in_progress',
  },
  {
    title: 'Electrical outlet not working in bedroom',
    description: 'The outlet on the north wall of the master bedroom stopped working. I checked the circuit breaker and nothing is tripped.',
    priority: 'medium',
    category: 'electrical',
    status: 'open',
  },
  {
    title: 'Cracked bathroom tiles',
    description: 'Several floor tiles in the main bathroom have cracked, creating sharp edges. This is a safety hazard especially when wet.',
    priority: 'medium',
    category: 'structural',
    status: 'resolved',
  },
  {
    title: 'Dishwasher not draining',
    description: 'The dishwasher fills up with water but does not drain at the end of the cycle. Standing water is sitting in the bottom.',
    priority: 'low',
    category: 'appliance',
    status: 'closed',
  },
  {
    title: 'Pest infestation – ants in kitchen',
    description: 'I have noticed a large number of ants coming in through the gap under the kitchen window. They appear to be following a trail to the pantry.',
    priority: 'high',
    category: 'pest',
    status: 'in_progress',
  },
];

async function seed() {
  try {
    console.log('🔗 Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected');

    // Clear existing
    console.log('🗑️  Clearing existing data...');
    await Promise.all([
      User.deleteMany({}),
      Property.deleteMany({}),
      Ticket.deleteMany({}),
      Comment.deleteMany({}),
    ]);

    // Create users
    console.log('👥 Creating users...');
    const users = await User.create(USERS);
    const manager = users.find((u) => u.role === 'manager');
    const tenants = users.filter((u) => u.role === 'tenant');
    const contractors = users.filter((u) => u.role === 'contractor');

    // Create properties
    console.log('🏢 Creating properties...');
    const properties = await Property.create([
      {
        name: 'Sunset Apartments',
        address: { street: '123 Sunset Blvd', city: 'Austin', state: 'TX', zipCode: '78701' },
        managerId: manager._id,
        tenants: tenants.map((t) => t._id),
        propertyType: 'apartment',
        units: 12,
        description: 'Modern apartment complex in central Austin.',
      },
      {
        name: 'Oak Street Residences',
        address: { street: '456 Oak Street', city: 'Austin', state: 'TX', zipCode: '78702' },
        managerId: manager._id,
        tenants: [tenants[0]._id],
        propertyType: 'house',
        units: 4,
        description: 'Quiet residential homes near downtown.',
      },
    ]);

    // Update manager + tenants with properties
    await User.findByIdAndUpdate(manager._id, { properties: properties.map((p) => p._id) });
    for (const tenant of tenants) {
      await User.findByIdAndUpdate(tenant._id, { properties: [properties[0]._id] });
    }

    // Create tickets
    console.log('🎫 Creating tickets...');
    for (let i = 0; i < TICKET_TEMPLATES.length; i++) {
      const tmpl = TICKET_TEMPLATES[i];
      const tenant = tenants[i % tenants.length];
      const property = properties[i % properties.length];
      const assignedContractor = tmpl.status !== 'open' ? contractors[i % contractors.length] : null;

      const timeline = [
        { status: 'open', message: 'Ticket created', changedBy: tenant._id, changedAt: new Date(Date.now() - (6 - i) * 86400000) },
      ];

      if (assignedContractor) {
        timeline.push({
          status: 'in_progress',
          message: `Assigned to contractor: ${assignedContractor.name}`,
          changedBy: manager._id,
          changedAt: new Date(Date.now() - (5 - i) * 86400000),
        });
      }

      if (tmpl.status === 'resolved' || tmpl.status === 'closed') {
        timeline.push({
          status: tmpl.status,
          message: tmpl.status === 'resolved' ? 'Issue has been resolved successfully.' : 'Ticket closed.',
          changedBy: assignedContractor?._id || manager._id,
          changedAt: new Date(Date.now() - (3 - i) * 86400000),
        });
      }

      const ticket = await Ticket.create({
        ...tmpl,
        propertyId: property._id,
        tenantId: tenant._id,
        assignedContractorId: assignedContractor?._id || null,
        resolvedAt: tmpl.status === 'resolved' ? new Date() : null,
        timeline,
      });

      // Add sample comments
      await Comment.create([
        {
          ticketId: ticket._id,
          userId: tenant._id,
          message: 'Just to add — this has been an ongoing issue for a while. Please prioritize.',
          isInternal: false,
        },
        {
          ticketId: ticket._id,
          userId: manager._id,
          message: 'Acknowledged. We are looking into this.',
          isInternal: false,
        },
      ]);
    }

    console.log('\n✅ Database seeded successfully!\n');
    console.log('─────────────────────────────────────────');
    console.log('Demo accounts (password: password123):');
    console.log('  Manager:     manager@propfix.dev');
    console.log('  Tenant:      tenant@propfix.dev');
    console.log('  Contractor:  contractor@propfix.dev');
    console.log('─────────────────────────────────────────\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err);
    process.exit(1);
  }
}

seed();
