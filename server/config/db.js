import mysql from 'mysql2/promise';
import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

let pool = null;
let mongoConnected = false;

// Collection mapping between memoryStore keys and MongoDB collection names
export const COLLECTION_MAP = {
  packages: 'packages',
  suppliers: 'suppliers',
  members: 'members',
  trainers: 'trainers',
  inventory: 'inventories',
  invoices: 'billings',
  productSales: 'sales',
  purchases: 'purchases',
  competitions: 'competitions',
  attendance: 'attendances',
  employees: 'users',
  vouchers: 'vouchers',
  accounts: 'ledgers'
};

// Default seed data
export const defaultData = {
  packages: [
    {
      id: 'PKG-101',
      name: 'Annual Elite Pro',
      price: 18000,
      duration: 365,
      planType: 'Yearly',
      category: 'General Access & Personal Training',
      features: ['365 Days Access', 'Gym + Cardio + Steam', 'Personal Trainer 1 Month', 'Biometric Locker', 'Free Dietician Session']
    },
    {
      id: 'PKG-102',
      name: 'Quarterly Fitness',
      price: 5500,
      duration: 90,
      planType: 'Quarterly',
      category: 'Strength & Cardio',
      features: ['90 Days Access', 'Strength + Cardio Deck', 'Locker Room & Shower', 'Quarterly Assessment']
    },
    {
      id: 'PKG-103',
      name: 'Monthly Basic',
      price: 2000,
      duration: 30,
      planType: 'Monthly',
      category: 'General Access',
      features: ['30 Days Access', 'General Floor Access', 'Free Locker Access']
    },
    {
      id: 'PKG-104',
      name: 'Student Special',
      price: 4500,
      duration: 90,
      planType: 'Quarterly',
      category: 'Student Concession (ID Proof Mandatory)',
      features: ['90 Days Access', 'Valid College ID Proof Mandatory', 'Full Floor Access', 'Off-peak Slot Perks']
    }
  ],
  suppliers: [
    {
      id: 'SUP-01',
      name: 'Apex Nutrition Pvt Ltd',
      contactPerson: 'Suresh Kumar',
      phone: '+91 98450 11223',
      email: 'suresh@apexnutrition.in',
      address: 'Plot 45, Sector 18, Electronic City, Bangalore',
      gstin: '33AAACA1122A1Z1',
      category: 'Protein & Creatine Supplements',
      pendingAmount: 38000
    },
    {
      id: 'SUP-02',
      name: 'IronFit Equipment Hub',
      contactPerson: 'Rajesh Patel',
      phone: '+91 98200 44556',
      email: 'rajesh@ironfitequip.com',
      address: 'Unit 12, Industrial Estate, Andheri East, Mumbai',
      gstin: '27AABCI5544B1Z9',
      category: 'Dumbbells, Cables & Belts',
      pendingAmount: 24500
    }
  ],
  members: [
    {
      id: 'MEM-101',
      fullName: 'Rahul Sharma',
      dob: '1995-04-14',
      age: 31,
      gender: 'Male',
      phone: '+91 98765 43210',
      email: 'rahul.sharma@example.com',
      address: '24 Green Glen Layout, Bellandur, Bangalore',
      emergencyContact: '+91 98765 00001',
      healthConditions: [],
      membershipType: 'Annual Elite Pro',
      packageId: 'PKG-101',
      startDate: '2026-01-10',
      endDate: '2027-01-10',
      joiningFee: 18000,
      paidAmount: 15000,
      dueAmount: 3000,
      paymentStatus: 'Active',
      status: 'Active',
      trainerId: 'TRN-101',
      trainerName: 'Vikram Singh',
      weight: 81.5,
      height: 178,
      goal: 'Powerlifting / Hypertrophy',
      dailyCalories: 2950,
      protein: 195,
      carbs: 340,
      fat: 75,
      photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      workoutPlan: JSON.stringify([
        { name: 'Barbell Back Squat', sets: '5', reps: '5', weight: '160 kg' },
        { name: 'Competition Bench Press', sets: '5', reps: '5', weight: '125 kg' },
        { name: 'Conventional Deadlift', sets: '3', reps: '3', weight: '210 kg' }
      ]),
      nutritionPlan: 'Breakfast: 5 Eggs + Oats with peanut butter & banana\nLunch: 250g Chicken breast with 200g brown rice & veggies\nPre-Workout: 1 scoop Pre-workout + 5g Creatine\nDinner: Grilled fish, sweet potato, and broccoli'
    },
    {
      id: 'MEM-102',
      fullName: 'Ananya Iyer',
      dob: '1998-11-20',
      age: 27,
      gender: 'Female',
      phone: '+91 94440 98765',
      email: 'ananya.iyer@example.com',
      address: '402 Sunrise Heights, Koramangala 4th Block, Bangalore',
      emergencyContact: '+91 94440 11111',
      healthConditions: [],
      membershipType: 'Quarterly Fitness',
      packageId: 'PKG-102',
      startDate: '2026-07-01',
      endDate: '2026-09-30',
      joiningFee: 5500,
      paidAmount: 5500,
      dueAmount: 0,
      paymentStatus: 'Paid',
      status: 'Active',
      trainerId: 'TRN-102',
      trainerName: 'Priya Nair',
      weight: 56.0,
      height: 164,
      goal: 'Lean Toning & Mobility',
      dailyCalories: 1850,
      protein: 125,
      carbs: 190,
      fat: 52,
      photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      workoutPlan: JSON.stringify([
        { name: 'Romanian Deadlift', sets: '4', reps: '10', weight: '55 kg' },
        { name: 'Dumbbell Walking Lunges', sets: '3', reps: '12' },
        { name: 'Cable Lateral Raises', sets: '4', reps: '15' }
      ]),
      nutritionPlan: 'Breakfast: Greek yogurt with berries, chia seeds & honey\nLunch: Paneer / Tofu quinoa bowl with avocado\nDinner: Clear vegetable soup with grilled tofu & stir-fry greens'
    },
    {
      id: 'MEM-103',
      fullName: 'Karthik Raja',
      dob: '2001-02-15',
      age: 25,
      gender: 'Male',
      phone: '+91 97890 12345',
      email: 'karthik.raja@example.com',
      address: '15 2nd Cross, Indiranagar, Bangalore',
      emergencyContact: '+91 97890 00000',
      healthConditions: [],
      membershipType: 'Monthly Basic',
      packageId: 'PKG-103',
      startDate: '2026-08-30',
      endDate: '2026-09-29',
      joiningFee: 2000,
      paidAmount: 1000,
      dueAmount: 1000,
      paymentStatus: 'Partial',
      status: 'Expiring Soon',
      trainerId: null,
      trainerName: 'General Floor',
      weight: 72.0,
      height: 175,
      goal: 'General Conditioning',
      dailyCalories: 2200,
      protein: 140,
      carbs: 260,
      fat: 60,
      photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      workoutPlan: JSON.stringify([
        { name: 'Lat Pulldown', sets: '3', reps: '12' },
        { name: 'Incline Dumbbell Press', sets: '3', reps: '10' },
        { name: 'Leg Press', sets: '3', reps: '12' }
      ]),
      nutritionPlan: 'Balanced high-protein vegetarian diet with whey supplementation.'
    },
    {
      id: 'MEM-104',
      fullName: 'Sneha Reddy',
      dob: '1996-09-08',
      age: 30,
      gender: 'Female',
      phone: '+91 98980 54321',
      email: 'sneha.reddy@example.com',
      address: '88 Diamond District, Old Airport Road, Bangalore',
      emergencyContact: '+91 98980 99999',
      healthConditions: [],
      membershipType: 'Annual Elite Pro',
      packageId: 'PKG-101',
      startDate: '2026-02-01',
      endDate: '2027-02-01',
      joiningFee: 18000,
      paidAmount: 18000,
      dueAmount: 0,
      paymentStatus: 'Paid',
      status: 'Active',
      trainerId: 'TRN-101',
      trainerName: 'Vikram Singh',
      weight: 62.0,
      height: 168,
      goal: 'Strength & Conditioning',
      dailyCalories: 2100,
      protein: 145,
      carbs: 220,
      fat: 58,
      photoUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      workoutPlan: JSON.stringify([
        { name: 'Kettlebell Clean & Press', sets: '4', reps: '8' },
        { name: 'Barbell Hip Thrust', sets: '4', reps: '10', weight: '110 kg' },
        { name: 'Pull-ups', sets: '4', reps: '8' }
      ]),
      nutritionPlan: 'High-protein whole foods diet with BCAAs and micronutrient support.'
    },
    {
      id: 'MEM-105',
      fullName: 'Mohammed Fayaz',
      dob: '1994-06-18',
      age: 32,
      gender: 'Male',
      phone: '+91 91234 56789',
      email: 'm.fayaz@example.com',
      address: '104 Richmond Town, Bangalore',
      emergencyContact: '+91 91234 11111',
      healthConditions: [],
      membershipType: 'Quarterly Fitness',
      packageId: 'PKG-102',
      startDate: '2026-06-15',
      endDate: '2026-09-15',
      joiningFee: 5500,
      paidAmount: 3500,
      dueAmount: 2000,
      paymentStatus: 'Overdue',
      status: 'Overdue',
      trainerId: 'TRN-101',
      trainerName: 'Vikram Singh',
      weight: 86.0,
      height: 180,
      goal: 'Men Physique Stage Prep',
      dailyCalories: 2700,
      protein: 210,
      carbs: 280,
      fat: 65,
      photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      workoutPlan: JSON.stringify([
        { name: 'Standing Overhead Press', sets: '4', reps: '6', weight: '70 kg' },
        { name: 'Weighted Dips', sets: '4', reps: '10' },
        { name: 'Barbell Row', sets: '4', reps: '8', weight: '95 kg' }
      ]),
      nutritionPlan: 'Contest prep macro-cycling: High protein, moderate carb with refeed days.'
    }
  ],
  trainers: [
    {
      id: 'TRN-101',
      name: 'Vikram Singh',
      role: 'Head Strength Coach',
      specialization: ['Powerlifting', 'Hypertrophy', 'Biomechanics'],
      phone: '+91 98440 22334',
      email: 'vikram.singh@gym360.com',
      salary: 35000,
      shift: '06:00 AM - 02:00 PM',
      rating: 4.9,
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    },
    {
      id: 'TRN-102',
      name: 'Priya Nair',
      role: 'Senior Fitness Coach',
      specialization: ['Functional Training', 'Mobility', 'Female Physique'],
      phone: '+91 98440 33445',
      email: 'priya.nair@gym360.com',
      salary: 32000,
      shift: '01:00 PM - 09:00 PM',
      rating: 5.0,
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80'
    }
  ],
  inventory: [
    {
      id: 'INV-ITM-01',
      name: 'Gold Standard Whey 2kg',
      category: 'Supplement',
      stock: 24,
      buyPrice: 5200,
      sellPrice: 6500,
      reorderLevel: 5,
      sku: 'WHEY-2KG-OPT',
      brand: 'Optimum Nutrition'
    },
    {
      id: 'INV-ITM-02',
      name: 'Creatine Monohydrate 250g',
      category: 'Supplement',
      stock: 42,
      buyPrice: 850,
      sellPrice: 1200,
      reorderLevel: 10,
      sku: 'CREA-250G-MIC',
      brand: 'Creapure Micronized'
    },
    {
      id: 'INV-ITM-03',
      name: 'Gym Lifting Straps & Belts',
      category: 'Gear',
      stock: 18,
      buyPrice: 450,
      sellPrice: 850,
      reorderLevel: 4,
      sku: 'GEAR-BELT-STRP',
      brand: 'IronGrip Pro'
    },
    {
      id: 'INV-ITM-04',
      name: 'Pre-Workout Explosion 300g',
      category: 'Supplement',
      stock: 3,
      buyPrice: 1400,
      sellPrice: 1950,
      reorderLevel: 6,
      sku: 'PRE-EXPL-300G',
      brand: 'Ignite Surge'
    }
  ],
  invoices: [
    {
      id: 'INV-2026-001',
      memberId: 'MEM-101',
      memberName: 'Rahul Sharma',
      amount: 18000,
      paidAmount: 15000,
      dueAmount: 3000,
      date: '2026-09-26',
      paymentMode: 'UPI',
      status: 'Partially Paid',
      items: ['Annual Elite Pro Membership (365 Days)']
    },
    {
      id: 'INV-2026-002',
      memberId: 'MEM-102',
      memberName: 'Ananya Iyer',
      amount: 5500,
      paidAmount: 5500,
      dueAmount: 0,
      date: '2026-09-25',
      paymentMode: 'Bank Card',
      status: 'Paid',
      items: ['Quarterly Fitness Plan (90 Days)']
    }
  ],
  productSales: [
    {
      id: 'POS-501',
      memberId: 'MEM-101',
      memberName: 'Rahul Sharma',
      items: '1x Gold Standard Whey 2kg + 1x Gym Shaker Bottle',
      totalAmount: 7100,
      paymentMode: 'Cash',
      date: '2026-09-26'
    },
    {
      id: 'POS-502',
      memberId: 'WALK-IN',
      memberName: 'Walk-in Customer',
      items: '1x Pre-Workout Explosion 300g',
      totalAmount: 1950,
      paymentMode: 'UPI',
      date: '2026-09-26'
    }
  ],
  purchases: [
    {
      id: 'PO-901',
      supplierId: 'SUP-01',
      supplierName: 'Apex Nutrition Pvt Ltd',
      items: '30x Gold Standard Whey 2kg + 50x Creatine Monohydrate 250g',
      totalAmount: 198500,
      paidAmount: 160500,
      balanceAmount: 38000,
      date: '2026-09-20',
      status: 'Delivered'
    },
    {
      id: 'PO-902',
      supplierId: 'SUP-02',
      supplierName: 'IronFit Equipment Hub',
      items: '10x Olympic Collars & Grip Belts',
      totalAmount: 24500,
      paidAmount: 0,
      balanceAmount: 24500,
      date: '2026-09-22',
      status: 'Pending Payment'
    }
  ],
  competitions: [
    {
      id: 'COMP-201',
      competitionName: 'State Classic Powerlifting 2026',
      athleteId: 'MEM-101',
      athleteName: 'Rahul Sharma',
      category: 'Under 83kg Squat / Bench / Deadlift',
      registrationFee: 1500,
      status: 'Confirmed',
      date: '2026-10-15',
      organizer: 'State Powerlifting Federation'
    },
    {
      id: 'COMP-202',
      competitionName: 'Mr. Iron Physique Championship',
      athleteId: 'MEM-105',
      athleteName: 'Mohammed Fayaz',
      category: "Men's Physique Open",
      registrationFee: 2000,
      status: 'Pending',
      date: '2026-11-05',
      organizer: 'National Bodybuilding Association'
    }
  ],
  attendance: [
    {
      id: 'ATT-301',
      memberId: 'MEM-101',
      memberName: 'Rahul Sharma',
      checkIn: '06:30 AM',
      checkOut: '08:15 AM',
      date: '2026-09-26',
      status: 'Checked Out'
    },
    {
      id: 'ATT-302',
      memberId: 'MEM-102',
      memberName: 'Ananya Iyer',
      checkIn: '07:00 AM',
      checkOut: '08:10 AM',
      date: '2026-09-26',
      status: 'Checked Out'
    },
    {
      id: 'ATT-303',
      memberId: 'MEM-104',
      memberName: 'Sneha Reddy',
      checkIn: '07:30 AM',
      checkOut: 'In Session',
      date: '2026-09-26',
      status: 'On Floor'
    }
  ],
  employees: [
    {
      id: 'EMP-01',
      name: 'Vignesh Kumar',
      role: 'Super Admin',
      branch: 'Main Hub',
      shift: '06:00 AM - 10:00 PM',
      phone: '+91 98800 11223',
      email: 'vignesh@gym360.com',
      basePay: 60000,
      permissions: ['ALL_GRANTED', 'MEMBER_WRITE', 'BILLING_WRITE', 'ACCOUNTS_WRITE', 'REPORTS_EXPORT', 'SETTINGS_WRITE']
    },
    {
      id: 'EMP-02',
      name: 'Vikram Singh',
      role: 'Trainer',
      branch: 'Main Hub',
      shift: '06:00 AM - 02:00 PM',
      phone: '+91 98440 22334',
      email: 'vikram.singh@gym360.com',
      basePay: 35000,
      permissions: ['MEMBER_READ', 'WORKOUT_LOG_WRITE', 'ATTENDANCE_WRITE']
    },
    {
      id: 'EMP-03',
      name: 'Priya Nair',
      role: 'Trainer',
      branch: 'Main Hub',
      shift: '01:00 PM - 09:00 PM',
      phone: '+91 98440 33445',
      email: 'priya.nair@gym360.com',
      basePay: 32000,
      permissions: ['MEMBER_READ', 'WORKOUT_LOG_WRITE', 'ATTENDANCE_WRITE']
    },
    {
      id: 'EMP-04',
      name: 'K. Divya',
      role: 'Receptionist',
      branch: 'Main Hub',
      shift: '08:00 AM - 05:00 PM',
      phone: '+91 98440 77889',
      email: 'divya.k@gym360.com',
      basePay: 18000,
      permissions: ['MEMBER_READ', 'MEMBER_WRITE', 'ATTENDANCE_WRITE', 'QUICK_BILLING']
    },
    {
      id: 'EMP-05',
      name: 'S. Ramesh',
      role: 'Accountant',
      branch: 'Main Hub',
      shift: '10:00 AM - 07:00 PM',
      phone: '+91 98440 99001',
      email: 'ramesh.s@gym360.com',
      basePay: 25000,
      permissions: ['BILLING_WRITE', 'ACCOUNTS_WRITE', 'PURCHASES_WRITE', 'REPORTS_EXPORT']
    }
  ],
  vouchers: [
    {
      id: 'VOU-101',
      date: '2026-09-26',
      type: 'Receipt',
      ledgerId: 'LED-101',
      ledgerName: 'Cash in Hand',
      category: 'Store Product Sales Income',
      amount: 7100,
      narration: 'POS Sale POS-501 collected in cash from Rahul Sharma'
    },
    {
      id: 'VOU-102',
      date: '2026-09-26',
      type: 'Receipt',
      ledgerId: 'LED-102',
      ledgerName: 'HDFC Bank Current A/c',
      category: 'Membership Fees Income',
      amount: 15000,
      narration: 'UPI Membership enrollment receipt INV-2026-001 from Rahul Sharma'
    },
    {
      id: 'VOU-103',
      date: '2026-09-25',
      type: 'Receipt',
      ledgerId: 'LED-102',
      ledgerName: 'HDFC Bank Current A/c',
      category: 'Membership Fees Income',
      amount: 5500,
      narration: 'Card Payment for Quarterly Plan INV-2026-002 from Ananya Iyer'
    },
    {
      id: 'VOU-104',
      date: '2026-09-20',
      type: 'Payment',
      ledgerId: 'LED-102',
      ledgerName: 'HDFC Bank Current A/c',
      category: 'Supplier Payments',
      amount: 160500,
      narration: 'Partial settlement to Apex Nutrition Pvt Ltd for PO-901'
    }
  ],
  accounts: [
    {
      id: 'ACC-01',
      accountName: 'Main Operational Account',
      bankName: 'HDFC Bank',
      accountNumber: '50200012345678',
      ifsc: 'HDFC0001234',
      balance: 384500,
      type: 'Current'
    },
    {
      id: 'ACC-02',
      accountName: 'Petty Cash Desk',
      bankName: 'Cash in Safe',
      accountNumber: 'CASH-VAULT-01',
      ifsc: 'N/A',
      balance: 42300,
      type: 'Cash'
    }
  ]
};

// In-Memory store initialized with clone of default data
export const memoryStore = JSON.parse(JSON.stringify(defaultData));

// Helper to normalize MongoDB documents to application format
const normalizeDoc = (doc, storeKey) => {
  if (!doc) return doc;
  const item = { ...doc };
  item.id = item.id || (item._id ? item._id.toString() : null);

  // Normalize field names across formats
  if (storeKey === 'packages') {
    item.name = item.name || item.packagename;
    if (typeof item.features === 'string') {
      item.features = item.features.split(',').map(s => s.trim());
    }
  } else if (storeKey === 'members') {
    item.fullName = item.fullName || item.name;
    item.phone = item.phone || item.contactPhone;
    item.gender = item.gender || item.genderIdentity;
    item.age = item.age || item.biologicalAge;
    item.weight = item.weight || item.mass;
    item.height = item.height || item.structure;
    item.goal = item.goal || item.fitnessGoal;
    item.membershipType = item.membershipType || item.membershipPlan;
    item.joiningFee = item.joiningFee || item.joiningfee;
    item.paymentStatus = item.paymentStatus || item.ledgerStatus;
    item.healthConditions = Array.isArray(item.healthConditions) 
      ? item.healthConditions 
      : (typeof item.medicalConditions === 'string' && item.medicalConditions ? [item.medicalConditions] : []);
  } else if (storeKey === 'employees') {
    item.name = item.name || item.username;
  }
  return item;
};

let initPromise = null;

export const getMongoDb = () => {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    return mongoose.connection.db || mongoose.connection.getClient().db();
  }
  return null;
};

// Initialize Database Connections
export const initDb = async () => {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    // MongoDB initialization
    const mongoUri = process.env.MONGO_URI;
    if (mongoUri) {
      try {
        console.log('[Gym360 Database] Connecting to MongoDB Atlas...');
        const conn = await mongoose.connect(mongoUri, {
          serverSelectionTimeoutMS: 10000
        });
        mongoConnected = true;
        const db = getMongoDb();
        console.log('[Gym360 Database] ✅ MongoDB connected successfully to database:', db ? db.databaseName : mongoose.connection.name);

        if (db) {
          // Sync and seed collections
          for (const [storeKey, colName] of Object.entries(COLLECTION_MAP)) {
            try {
              const col = db.collection(colName);
              const count = await col.countDocuments();
              if (count > 0) {
                const docs = await col.find().toArray();
                memoryStore[storeKey] = docs.map(d => normalizeDoc(d, storeKey));
                console.log(`[Gym360 Database] Loaded ${docs.length} items from collection '${colName}' into ${storeKey}`);
              } else if (defaultData[storeKey] && defaultData[storeKey].length > 0) {
                // Seed initial records into empty collection
                await col.insertMany(defaultData[storeKey]);
                console.log(`[Gym360 Database] Seeded ${defaultData[storeKey].length} initial records into collection '${colName}'`);
              }
            } catch (colErr) {
              console.warn(`[Gym360 Database] Error syncing collection ${colName}:`, colErr.message);
            }
          }
        }
      } catch (err) {
        console.error('[Gym360 Database] ❌ MongoDB Connection Error:', err.message);
      }
    }

    // MySQL initialization fallback
    if (process.env.DB_HOST && process.env.DB_USER) {
      try {
        pool = mysql.createPool({
          host: process.env.DB_HOST || 'localhost',
          port: Number(process.env.DB_PORT) || 3306,
          user: process.env.DB_USER || 'root',
          password: process.env.DB_PASSWORD || '',
          database: process.env.DB_NAME || 'gym360_db',
          waitForConnections: true,
          connectionLimit: 10,
          queueLimit: 0,
          enableKeepAlive: true,
          keepAliveInitialDelay: 10000
        });
        console.log('[Gym360 Database] MySQL Pool initialized for host:', process.env.DB_HOST);
      } catch (err) {
        console.warn('[Gym360 Database] MySQL Pool initialization deferred:', err.message);
      }
    }
  })();

  return initPromise;
};

// Automatic execution of initDb on module import
initDb();

// MongoDB Persistence Helpers for Controllers
export const saveDoc = async (storeKey, doc) => {
  const db = getMongoDb();
  if (db) {
    try {
      const colName = COLLECTION_MAP[storeKey] || storeKey;
      await db.collection(colName).insertOne({ ...doc });
    } catch (err) {
      console.error(`[Gym360 MongoDB] Error saving to ${storeKey}:`, err.message);
    }
  }
};

export const updateDoc = async (storeKey, id, doc) => {
  const db = getMongoDb();
  if (db) {
    try {
      const colName = COLLECTION_MAP[storeKey] || storeKey;
      const queryFilter = mongoose.Types.ObjectId.isValid(id)
        ? { $or: [{ id: id }, { _id: new mongoose.Types.ObjectId(id) }] }
        : { id: id };
        
      await db.collection(colName).updateOne(queryFilter, { $set: doc });
    } catch (err) {
      console.error(`[Gym360 MongoDB] Error updating in ${storeKey}:`, err.message);
    }
  }
};

export const deleteDoc = async (storeKey, id) => {
  const db = getMongoDb();
  if (db) {
    try {
      const colName = COLLECTION_MAP[storeKey] || storeKey;
      const queryFilter = mongoose.Types.ObjectId.isValid(id)
        ? { $or: [{ id: id }, { _id: new mongoose.Types.ObjectId(id) }] }
        : { id: id };
        
      await db.collection(colName).deleteOne(queryFilter);
    } catch (err) {
      console.error(`[Gym360 MongoDB] Error deleting from ${storeKey}:`, err.message);
    }
  }
};


export const isMongoConnected = () => mongoConnected;

export const query = async (sql, params = []) => {
  if (pool) {
    try {
      const [results] = await pool.execute(sql, params);
      return results;
    } catch (err) {
      console.warn('[Gym360 Database] Query failed, falling back to memory store:', err.message);
    }
  }
  return null;
};

export default { pool, query, memoryStore, initDb, saveDoc, updateDoc, deleteDoc, isMongoConnected };

