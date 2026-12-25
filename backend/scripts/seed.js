import { config } from '../src/config.js';
import { db } from '../src/db.js';
import { auth } from '../src/auth.js';

export async function seedDatabase() {
  console.log('[Seed] Checking database seeding...');

  try {
    // 1. Seed Default Accounts
    const defaultAccounts = [
      {
        userId: 'usr-donor-1',
        email: 'donor@sharebite.org',
        password: 'Donor@123',
        name: 'Rahul Verma',
        role: 'donor',
        phone: '+91 98765 43210',
        address: 'Greenfield Community Market, Sector 14, Delhi',
        organization: 'Verma Fresh Catering',
      },
      {
        userId: 'usr-ngo-1',
        email: 'ngo@sharebite.org',
        password: 'Ngo@123',
        name: 'Priya Mehta',
        role: 'ngo',
        phone: '+91 98111 22233',
        address: 'Shelter House #4, Civil Lines, Delhi',
        organization: 'Asha Children Foundation',
      },
      {
        userId: 'usr-admin-1',
        email: 'admin@sharebite.org',
        password: 'Admin@123',
        name: 'Admin Supervisor',
        role: 'admin',
        phone: '+91 90000 00001',
        address: 'Central Admin Headquarters, Cloud Center',
        organization: 'ShareBite Global Platform Administration',
      },
    ];

    for (const acc of defaultAccounts) {
      const existing = await db.get(config.tables.users, { userId: acc.userId });
      if (!existing) {
        const passwordHash = await auth.hashPassword(acc.password);
        const now = new Date().toISOString();
        await db.put(config.tables.users, {
          userId: acc.userId,
          email: acc.email,
          passwordHash,
          name: acc.name,
          role: acc.role,
          phone: acc.phone,
          address: acc.address,
          organization: acc.organization,
          status: 'active',
          isBlacklisted: false,
          createdAt: now,
          updatedAt: now,
        });
        console.log(`[Seed] Seeded user account: ${acc.email} (${acc.role})`);
      }
    }

    // 2. Seed Sample Donations
    const sampleDonations = [
      {
        donationId: 'don-seed-1',
        id: 'don-seed-1',
        donorId: 'usr-donor-1',
        donorName: 'Rahul Verma',
        donorEmail: 'donor@sharebite.org',
        donorPhone: '+91 98765 43210',
        foodName: 'Assorted Cooked Dal, Rice & Mixed Sabzi',
        category: 'Cooked Meal',
        foodType: 'Cooked Meal',
        quantity: '30 portions',
        preparationDate: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
        expiryDate: new Date(Date.now() + 12 * 3600 * 1000).toISOString(),
        description: 'Freshly prepared wedding reception catering surplus. Kept warm in sanitary aluminum containers.',
        address: 'Greenfield Community Center, Sector 14, Delhi',
        pickupAddress: 'Greenfield Community Center, Sector 14, Delhi',
        pickupTime: 'Today before 9:00 PM',
        phoneNumber: '+91 98765 43210',
        imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
        status: 'available',
        createdAt: new Date(Date.now() - 2 * 3600 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        donationId: 'don-seed-2',
        id: 'don-seed-2',
        donorId: 'usr-donor-1',
        donorName: 'Rahul Verma',
        donorEmail: 'donor@sharebite.org',
        donorPhone: '+91 98765 43210',
        foodName: 'Fresh Seasonal Farm Apples & Oranges',
        category: 'Fresh Produce',
        foodType: 'Fresh Produce',
        quantity: '15 kg crates',
        preparationDate: new Date(Date.now() - 12 * 3600 * 1000).toISOString(),
        expiryDate: new Date(Date.now() + 48 * 3600 * 1000).toISOString(),
        description: 'Crisp organic seasonal fruits from local agricultural market cooperative.',
        address: 'City Farmers Market, Stall 22, Delhi',
        pickupAddress: 'City Farmers Market, Stall 22, Delhi',
        pickupTime: 'Tomorrow morning 8:00 AM - 12:00 PM',
        phoneNumber: '+91 98765 43210',
        imageUrl: 'https://images.unsplash.com/photo-1619566636858-adf3ef46400b?auto=format&fit=crop&w=600&q=80',
        status: 'available',
        createdAt: new Date(Date.now() - 5 * 3600 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
      {
        donationId: 'don-seed-3',
        id: 'don-seed-3',
        donorId: 'usr-donor-1',
        donorName: 'Rahul Verma',
        donorEmail: 'donor@sharebite.org',
        donorPhone: '+91 98765 43210',
        foodName: 'Freshly Baked Whole Wheat Bread & Buns',
        category: 'Packaged Food',
        foodType: 'Packaged Food',
        quantity: '25 loaves',
        preparationDate: new Date(Date.now() - 6 * 3600 * 1000).toISOString(),
        expiryDate: new Date(Date.now() + 24 * 3600 * 1000).toISOString(),
        description: 'Artisan bakery surplus loaves packaged in food-grade sealed paper bags.',
        address: 'Bakehouse Deli, Civil Lines, Delhi',
        pickupAddress: 'Bakehouse Deli, Civil Lines, Delhi',
        pickupTime: 'Today before 8:00 PM',
        phoneNumber: '+91 98765 43210',
        imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
        status: 'available',
        createdAt: new Date(Date.now() - 8 * 3600 * 1000).toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    for (const don of sampleDonations) {
      const existing = await db.get(config.tables.donations, { donationId: don.donationId });
      if (!existing) {
        await db.put(config.tables.donations, don);
        console.log(`[Seed] Seeded sample donation: "${don.foodName}"`);
      }
    }

    console.log('[Seed] Database initialization complete.');
  } catch (err) {
    console.warn('[Seed] Seeding note:', err.message);
  }
}

// Allow direct CLI execution: node scripts/seed.js
if (process.argv[1]?.endsWith('seed.js')) {
  seedDatabase().then(() => process.exit(0));
}
