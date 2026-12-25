// Initial Mock Data for Cloud Testing & Standalone Demo Mode
export const initialDonations = [
  {
    id: 'don-101',
    foodName: 'Fresh Organic Apples & Bananas',
    quantity: '15 kg',
    foodType: 'Fresh Produce',
    address: 'Greenfield Community Market, Sector 14, Delhi',
    phoneNumber: '+91 98765 43210',
    lat: '28.6139',
    lon: '77.2090',
    imageUrl: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=600&q=80',
    status: 'available',
    donorName: 'Rahul Verma',
    donorId: 'usr-donor-1',
    donorEmail: 'rahul.donor@example.com',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    pickupTime: 'Today before 8:00 PM'
  },
  {
    id: 'don-102',
    foodName: 'Steamed Rice & Dal Makhani (Catering Surplus)',
    quantity: '40 portions',
    foodType: 'Cooked Meal',
    address: 'Royal Palace Banquet, MG Road, Gurugram',
    phoneNumber: '+91 91234 56789',
    lat: '28.4595',
    lon: '77.0266',
    imageUrl: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
    status: 'available',
    donorName: 'Chef Anita Sharma',
    donorId: 'usr-donor-2',
    donorEmail: 'anita.kitchen@example.com',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    pickupTime: 'Pickup by 6:00 PM'
  },
  {
    id: 'don-103',
    foodName: 'Whole Wheat Bread Loaves & Muffins',
    quantity: '25 packs',
    foodType: 'Packaged Food',
    address: 'Daily Crust Bakery, Indiranagar, Bengaluru',
    phoneNumber: '+91 99887 76655',
    lat: '12.9784',
    lon: '77.6408',
    imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=80',
    status: 'available',
    donorName: 'Daily Crust Bakery',
    donorId: 'usr-donor-3',
    donorEmail: 'manager@dailycrust.com',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    pickupTime: 'Open until 9:00 PM'
  },
  {
    id: 'don-104',
    foodName: 'Packaged Fruit Juice & Milk Cartons',
    quantity: '50 cartons',
    foodType: 'Beverages',
    address: 'Metro Supermart, Andheri West, Mumbai',
    phoneNumber: '+91 97711 22334',
    lat: '19.1136',
    lon: '72.8697',
    imageUrl: 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&w=600&q=80',
    status: 'claimed',
    claimedBy: 'usr-rec-1',
    claimedByName: 'Asha Orphanage Trust',
    donorName: 'Metro Supermart',
    donorId: 'usr-donor-4',
    donorEmail: 'donations@metrosupermart.com',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    pickupTime: 'Claimed - Awaiting Pickup'
  }
];

export const initialUsers = [
  {
    id: 'usr-admin-1',
    name: 'Admin Supervisor',
    email: 'admin@sharebite.org',
    role: 'admin',
    createdAt: '2026-01-10T10:00:00.000Z',
    isBlacklisted: false,
    phone: '+91 90000 00001',
    address: 'Central Admin Headquarters, Cloud Center'
  },
  {
    id: 'usr-donor-1',
    name: 'Rahul Verma (Donor)',
    email: 'rahul.donor@example.com',
    role: 'donor',
    createdAt: '2026-02-15T14:30:00.000Z',
    isBlacklisted: false,
    phone: '+91 98765 43210',
    address: 'Greenfield Community Market, Sector 14, Delhi'
  },
  {
    id: 'usr-rec-1',
    name: 'Priya Mehta (Asha NGO)',
    email: 'priya@ashango.org',
    role: 'receiver',
    organization: 'Asha Children Foundation',
    createdAt: '2026-02-20T09:15:00.000Z',
    isBlacklisted: false,
    phone: '+91 98111 22233',
    address: 'Shelter House #4, Civil Lines, Delhi'
  }
];

export const initialMessages = [
  {
    id: 'msg-1',
    name: 'Vikas Malhotra',
    email: 'vikas@cityshelter.org',
    message: 'Hello ShareBite team! We run a community kitchen for 120 senior citizens. How can our NGO get verified for prioritized bulk pickups?',
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString()
  },
  {
    id: 'msg-2',
    name: 'Sunita Rao',
    email: 'sunita.catering@gmail.com',
    message: 'We frequently have untouched catering food from corporate events on weekends. The AI auto-fill feature on the donor portal is super helpful!',
    createdAt: new Date(Date.now() - 3600000 * 18).toISOString()
  }
];
