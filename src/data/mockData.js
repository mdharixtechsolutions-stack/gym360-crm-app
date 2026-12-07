export const initialPackages = [
  {
    id: 'PKG-101',
    name: 'Annual Elite Pro',
    price: 18000,
    duration: 365,
    planType: 'Yearly',
    category: 'General Access & Personal Training',
    features: [
      '365 Days Access',
      'Gym + Cardio + Steam',
      'Personal Trainer 1 Month',
      'Biometric Locker',
      'Free Dietician Session'
    ]
  },
  {
    id: 'PKG-102',
    name: 'Quarterly Fitness',
    price: 5500,
    duration: 90,
    planType: 'Quarterly',
    category: 'Strength + Cardio',
    features: [
      '90 Days Access',
      'Strength + Cardio Deck',
      'Locker Room Access',
      'Quarterly Fitness Assessment'
    ]
  },
  {
    id: 'PKG-103',
    name: 'Monthly Basic',
    price: 2000,
    duration: 30,
    planType: 'Monthly',
    category: 'General Access',
    features: [
      '30 Days Access',
      'General Floor Access',
      'Free Locker Access'
    ]
  },
  {
    id: 'PKG-104',
    name: 'Student Special',
    price: 4500,
    duration: 90,
    planType: 'Quarterly',
    category: 'Student Concession',
    features: [
      '90 Days Access',
      'Valid Student ID Proof Mandatory',
      'Full Gym Access',
      'Off-peak Slot Perks'
    ]
  }
];

export const initialSuppliers = [
  {
    id: 'SUP-01',
    name: 'Apex Nutrition Pvt Ltd',
    contactPerson: 'Suresh Kumar',
    phone: '+91 98450 11223',
    email: 'suresh@apexnutrition.in',
    address: 'Plot 45, Sector 18, Electronic City, Bangalore',
    gstin: '33AAACA1122A1Z1',
    category: 'Protein & Creatine',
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
];

export const initialTrainers = [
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
];

export const initialMembers = [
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
    transformation: {
      before: {
        imageUrl: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=600&auto=format&fit=crop&q=80',
        fallbackType: 'male_before',
        date: '2026-01-10',
        weight: 93.5,
        bodyFat: 26.5,
        notes: 'Joining Baseline: Sedentary lifestyle, high visceral fat, lower back stiffness. Target: Powerlifting body recomp.'
      },
      after: {
        imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80',
        fallbackType: 'male_after',
        date: '2026-04-10',
        weight: 81.5,
        bodyFat: 14.8,
        notes: '90-Day Milestone: -12.0 kg body fat drop, massive deltoid and quad hypertrophy. Competition squat 160kg, deadlift 210kg.'
      },
      durationDays: 90
    },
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
    transformation: {
      before: {
        imageUrl: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=600&auto=format&fit=crop&q=80',
        fallbackType: 'female_before',
        date: '2026-06-01',
        weight: 64.0,
        bodyFat: 28.0,
        notes: 'Joining baseline: Postural fatigue, low endurance, desired lean muscle toning.'
      },
      after: {
        imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=600&auto=format&fit=crop&q=80',
        fallbackType: 'female_after',
        date: '2026-09-01',
        weight: 56.0,
        bodyFat: 19.5,
        notes: '90-Day Transformation: -8.0 kg toned fat loss, hip thrust 85kg personal record, high energy.'
      },
      durationDays: 92
    },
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
];

export const initialInventory = [
  {
    id: 'INV-ITM-01',
    name: 'Gold Standard Whey 2kg',
    category: 'Supplement',
    stock: 24,
    buyPrice: 5200,
    sellPrice: 6500,
    price: 6500,
    reorderLevel: 5,
    sku: 'WHEY-2KG-OPT',
    brand: 'Optimum Nutrition',
    expiryDate: '2027-12-31'
  },
  {
    id: 'INV-ITM-02',
    name: 'Creatine Monohydrate 250g',
    category: 'Supplement',
    stock: 42,
    buyPrice: 850,
    sellPrice: 1200,
    price: 1200,
    reorderLevel: 10,
    sku: 'CREA-250G-MIC',
    brand: 'Creapure Micronized',
    expiryDate: '2028-06-30'
  },
  {
    id: 'INV-ITM-03',
    name: 'Gym Lifting Straps & Belts',
    category: 'Gear',
    stock: 18,
    buyPrice: 450,
    sellPrice: 850,
    price: 850,
    reorderLevel: 4,
    sku: 'GEAR-BELT-STRP',
    brand: 'IronGrip Pro',
    expiryDate: '2030-01-01'
  },
  {
    id: 'INV-ITM-04',
    name: 'Pre-Workout Explosion 300g',
    category: 'Supplement',
    stock: 3,
    buyPrice: 1400,
    sellPrice: 1950,
    price: 1950,
    reorderLevel: 6,
    sku: 'PRE-EXPL-300G',
    brand: 'Ignite Surge',
    expiryDate: '2027-08-15'
  }
];

export const initialInvoices = [
  {
    id: 'INV-2026-001',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    amount: 18000,
    paidAmount: 15000,
    dueAmount: 3000,
    date: '2026-09-26',
    paymentMode: 'UPI',
    status: 'Partial',
    items: ['Annual Elite Pro (365 Days)']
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
    items: ['Quarterly Fitness (90 Days)']
  },
  {
    id: 'INV-2026-003',
    memberId: 'MEM-103',
    memberName: 'Karthik Raja',
    amount: 2000,
    paidAmount: 1000,
    dueAmount: 1000,
    date: '2026-09-20',
    dueDate: '2026-09-29',
    paymentMode: 'Pending',
    status: 'Pending',
    items: ['Monthly Basic Membership Renewal (30 Days)']
  },
  {
    id: 'INV-2026-004',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    amount: 3000,
    paidAmount: 0,
    dueAmount: 3000,
    date: '2026-09-24',
    dueDate: '2026-09-30',
    paymentMode: 'Auto-Debit Scheduled',
    status: 'Unpaid',
    items: ['Elite Pro Remaining Balance & Locker Facility']
  },
  {
    id: 'INV-2026-005',
    memberId: 'MEM-105',
    memberName: 'Mohammed Fayaz',
    amount: 6000,
    paidAmount: 0,
    dueAmount: 6000,
    date: '2026-09-22',
    dueDate: '2026-10-01',
    paymentMode: 'UPI Autopay Pending',
    status: 'Unpaid',
    items: ['Men Physique Competition Coaching & Stage Prep Fee']
  }
];

export const initialProductSales = [
  {
    id: 'POS-501',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    productId: 'INV-ITM-01',
    productName: '1x Gold Standard Whey 2kg + 1x Shaker',
    quantity: 1,
    unitPrice: 7100,
    totalAmount: 7100,
    paymentMode: 'Cash',
    date: '2026-09-26'
  },
  {
    id: 'POS-502',
    memberId: 'WALK-IN',
    memberName: 'Walk-in Customer',
    productId: 'INV-ITM-04',
    productName: '1x Pre-Workout Explosion 300g',
    quantity: 1,
    unitPrice: 1950,
    totalAmount: 1950,
    paymentMode: 'UPI',
    date: '2026-09-26'
  }
];

export const initialPurchases = [
  {
    id: 'PO-901',
    supplierId: 'SUP-01',
    supplierName: 'Apex Nutrition Pvt Ltd',
    itemName: '30x Whey + 50x Creatine',
    quantity: 80,
    unitPrice: 2481,
    totalAmount: 198500,
    paidAmount: 160500,
    balanceAmount: 38000,
    date: '2026-09-20',
    status: 'Received'
  },
  {
    id: 'PO-902',
    supplierId: 'SUP-02',
    supplierName: 'IronFit Equipment Hub',
    itemName: '10x Olympic Collars & Grip Belts',
    quantity: 10,
    unitPrice: 2450,
    totalAmount: 24500,
    paidAmount: 0,
    balanceAmount: 24500,
    date: '2026-09-22',
    status: 'Received'
  }
];

export const initialCompetitions = [
  {
    id: 'COMP-101',
    title: 'State Classic Powerlifting 2026',
    date: '2026-10-15',
    venue: 'Grand Athletics Arena, Bangalore',
    category: 'Powerlifting (Squat / Bench / Deadlift)',
    entryFee: 1500,
    prizePool: '₹2,50,000',
    status: 'Open'
  },
  {
    id: 'COMP-102',
    title: "Mr. Iron Physique Championship",
    date: '2026-11-05',
    venue: 'Convention Hall Hub, Mumbai',
    category: "Men's Physique Open",
    entryFee: 2000,
    prizePool: '₹5,00,000',
    status: 'Open'
  }
];

export const initialCompetitionEntries = [
  {
    id: 'REG-5001',
    competitionId: 'COMP-101',
    competitionTitle: 'State Classic Powerlifting 2026',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    weightClass: 'Under 83kg (Squat/Bench/Deadlift)',
    assignedTrainer: 'Vikram Singh',
    feePaid: 1500,
    paymentStatus: 'Confirmed',
    medicalClearance: 'Approved',
    registrationDate: '2026-09-20'
  },
  {
    id: 'REG-5002',
    competitionId: 'COMP-102',
    competitionTitle: "Mr. Iron Physique Championship",
    memberId: 'MEM-105',
    memberName: 'Mohammed Fayaz',
    weightClass: "Men's Physique Open",
    assignedTrainer: 'Vikram Singh',
    feePaid: 2000,
    paymentStatus: 'Pending',
    medicalClearance: 'Pending Review',
    registrationDate: '2026-09-22'
  }
];

export const initialAttendanceRecords = [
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
];

export const initialLedgersData = [
  { id: 'LED-101', name: 'Cash in Hand', group: 'Cash-in-hand', openingBalance: 85400, type: 'Debit' },
  { id: 'LED-102', name: 'HDFC Bank Current A/c', group: 'Bank Accounts', openingBalance: 560000, type: 'Debit' },
  { id: 'LED-103', name: 'Membership Fees Income', group: 'Direct Income', openingBalance: 385000, type: 'Credit' },
  { id: 'LED-104', name: 'Store Product Sales Income', group: 'Direct Income', openingBalance: 94500, type: 'Credit' },
  { id: 'LED-105', name: 'Trainer Salaries Expense', group: 'Direct Expense', openingBalance: 92000, type: 'Debit' },
  { id: 'LED-106', name: 'Electricity & Facility Expense', group: 'Indirect Expense', openingBalance: 34200, type: 'Debit' },
  { id: 'LED-107', name: 'Gym Equipment & Fitout', group: 'Fixed Assets', openingBalance: 1250000, type: 'Debit' },
  { id: 'LED-108', name: 'Owner Capital Equity', group: 'Capital Account', openingBalance: 1448100, type: 'Credit' }
];

export const initialVouchersData = [
  {
    id: 'VOU-101',
    date: '2026-09-26',
    voucherType: 'Receipt',
    type: 'Income',
    debitLedger: 'Cash in Hand',
    creditLedger: 'Store Product Sales Income',
    amount: 7100,
    description: 'POS Sale POS-501 collected in cash from Rahul Sharma',
    source: 'Voucher'
  },
  {
    id: 'VOU-102',
    date: '2026-09-26',
    voucherType: 'Receipt',
    type: 'Income',
    debitLedger: 'HDFC Bank Current A/c',
    creditLedger: 'Membership Fees Income',
    amount: 15000,
    description: 'UPI Membership enrollment receipt INV-2026-001 from Rahul Sharma',
    source: 'Voucher'
  },
  {
    id: 'VOU-103',
    date: '2026-09-25',
    voucherType: 'Receipt',
    type: 'Income',
    debitLedger: 'HDFC Bank Current A/c',
    creditLedger: 'Membership Fees Income',
    amount: 5500,
    description: 'Card Payment for Quarterly Plan INV-2026-002 from Ananya Iyer',
    source: 'Voucher'
  },
  {
    id: 'VOU-104',
    date: '2026-09-20',
    voucherType: 'Payment',
    type: 'Expense',
    debitLedger: 'Supplier Payments',
    creditLedger: 'HDFC Bank Current A/c',
    amount: 160500,
    description: 'Partial settlement to Apex Nutrition Pvt Ltd for PO-901',
    source: 'Voucher'
  }
];

export const initialTrainingSchedules = [
  {
    id: 'SCHED-101',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    dayOfWeek: 'Monday',
    date: '2026-09-28',
    timeSlot: '06:30 AM - 07:30 AM',
    sessionType: '1-on-1 Personal Training',
    focusArea: 'Heavy Squat & Lower Posterior Chain',
    status: 'Scheduled',
    notes: 'Warm-up with 90/90 hip mobility; target 5x5 at 160kg squat.'
  },
  {
    id: 'SCHED-102',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    memberId: 'MEM-104',
    memberName: 'Sneha Reddy',
    dayOfWeek: 'Monday',
    date: '2026-09-28',
    timeSlot: '08:00 AM - 09:00 AM',
    sessionType: 'Strength & Conditioning',
    focusArea: 'Olympic Clean & Barbell Hip Thrust',
    status: 'Scheduled',
    notes: 'Focus on explosive hip extension and lockout power.'
  },
  {
    id: 'SCHED-103',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    memberId: 'MEM-105',
    memberName: 'Mohammed Fayaz',
    dayOfWeek: 'Tuesday',
    date: '2026-09-29',
    timeSlot: '07:00 AM - 08:00 AM',
    sessionType: 'Competition Prep (Physique)',
    focusArea: 'Deltoid Width & Upper Chest Hypertrophy',
    status: 'Scheduled',
    notes: 'Stage prep posing practice at the end of session.'
  },
  {
    id: 'SCHED-104',
    trainerId: 'TRN-102',
    trainerName: 'Priya Nair',
    memberId: 'MEM-102',
    memberName: 'Ananya Iyer',
    dayOfWeek: 'Monday',
    date: '2026-09-28',
    timeSlot: '02:00 PM - 03:00 PM',
    sessionType: 'Mobility & Hypertrophy',
    focusArea: 'Glute Hypertrophy & Hamstrings',
    status: 'Scheduled',
    notes: 'Romanian deadlifts with tempo 3-0-1; monitor lower back posture.'
  },
  {
    id: 'SCHED-105',
    trainerId: 'TRN-102',
    trainerName: 'Priya Nair',
    memberId: 'MEM-103',
    memberName: 'Karthik Raja',
    dayOfWeek: 'Wednesday',
    date: '2026-09-30',
    timeSlot: '04:00 PM - 05:00 PM',
    sessionType: 'General Conditioning',
    focusArea: 'Full Body Circuit & Core Endurance',
    status: 'Scheduled',
    notes: 'High-rep kettlebell swings, rowing intervals, and plank holds.'
  },
  {
    id: 'SCHED-106',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    dayOfWeek: 'Friday',
    date: '2026-09-25',
    timeSlot: '06:30 AM - 07:30 AM',
    sessionType: '1-on-1 Personal Training',
    focusArea: 'Competition Bench Press & Triceps',
    status: 'Completed',
    notes: 'Hit 125kg for 5x5 cleanly with solid arch and leg drive.'
  },
  {
    id: 'SCHED-107',
    trainerId: 'TRN-102',
    trainerName: 'Priya Nair',
    memberId: 'MEM-102',
    memberName: 'Ananya Iyer',
    dayOfWeek: 'Friday',
    date: '2026-09-25',
    timeSlot: '02:30 PM - 03:30 PM',
    sessionType: 'Functional Training',
    focusArea: 'Upper Body Pull & Core',
    status: 'Completed',
    notes: 'Assisted pull-ups improved by 5kg band reduction; strict form.'
  }
];

export const initialWorkoutProgressLogs = [
  {
    id: 'LOG-101',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-09-25',
    sessionTitle: 'Heavy Upper Body & Bench Focus',
    bodyWeight: 81.5,
    adherenceScore: 96,
    exercises: [
      { name: 'Competition Bench Press', sets: 5, reps: '5', weight: '125 kg', rpe: 8.5 },
      { name: 'Incline Dumbbell Press', sets: 4, reps: '8', weight: '36 kg / hand', rpe: 8 },
      { name: 'Weighted Dips', sets: 4, reps: '8', weight: '+25 kg', rpe: 9 },
      { name: 'Cable Tricep Pushdown', sets: 4, reps: '12', weight: '45 kg', rpe: 8 }
    ],
    strengthMilestones: [
      { lift: 'Barbell Back Squat', baseline: '140 kg', current: '160 kg', target: '180 kg', change: '+14.3%' },
      { lift: 'Competition Bench Press', baseline: '110 kg', current: '125 kg', target: '140 kg', change: '+13.6%' },
      { lift: 'Conventional Deadlift', baseline: '185 kg', current: '210 kg', target: '240 kg', change: '+13.5%' }
    ],
    trainerFeedback: 'Arch stability and leg drive are rock solid. Ready to attempt 130kg double next cycle.',
    clientNotes: 'Felt strong, zero shoulder impingement with closer grip width.'
  },
  {
    id: 'LOG-102',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-09-22',
    sessionTitle: 'Squat Volume & Posterior Chain',
    bodyWeight: 81.2,
    adherenceScore: 98,
    exercises: [
      { name: 'Barbell Back Squat', sets: 5, reps: '5', weight: '160 kg', rpe: 9 },
      { name: 'Romanian Deadlift', sets: 4, reps: '8', weight: '120 kg', rpe: 8 },
      { name: 'Leg Press', sets: 3, reps: '12', weight: '240 kg', rpe: 8.5 }
    ],
    strengthMilestones: [
      { lift: 'Barbell Back Squat', baseline: '140 kg', current: '160 kg', target: '180 kg', change: '+14.3%' },
      { lift: 'Competition Bench Press', baseline: '110 kg', current: '125 kg', target: '140 kg', change: '+13.6%' },
      { lift: 'Conventional Deadlift', baseline: '185 kg', current: '210 kg', target: '240 kg', change: '+13.5%' }
    ],
    trainerFeedback: 'Hit parallel depth on all 5 sets. Hip drive consistent.',
    clientNotes: 'Hamstrings fatigued on set 4, needed 3 min rest intervals.'
  },
  {
    id: 'LOG-103',
    memberId: 'MEM-102',
    memberName: 'Ananya Iyer',
    trainerId: 'TRN-102',
    trainerName: 'Priya Nair',
    date: '2026-09-25',
    sessionTitle: 'Glute Hypertrophy & Pull Mechanics',
    bodyWeight: 56.0,
    adherenceScore: 92,
    exercises: [
      { name: 'Romanian Deadlift', sets: 4, reps: '10', weight: '55 kg', rpe: 8 },
      { name: 'Barbell Hip Thrust', sets: 4, reps: '12', weight: '85 kg', rpe: 8.5 },
      { name: 'Cable Lateral Raise', sets: 4, reps: '15', weight: '7.5 kg', rpe: 8 },
      { name: 'Assisted Pull-ups', sets: 4, reps: '8', weight: '-15 kg', rpe: 8.5 }
    ],
    strengthMilestones: [
      { lift: 'Romanian Deadlift', baseline: '40 kg', current: '55 kg', target: '65 kg', change: '+37.5%' },
      { lift: 'Barbell Hip Thrust', baseline: '60 kg', current: '85 kg', target: '100 kg', change: '+41.7%' },
      { lift: 'Dumbbell Shoulder Press', baseline: '8 kg', current: '14 kg', target: '18 kg', change: '+75.0%' }
    ],
    trainerFeedback: 'Glute activation during hip thrusts was textbook. Noticeable shoulder cap definition.',
    clientNotes: 'Energy was very high today, recovery after session felt smooth.'
  },
  {
    id: 'LOG-104',
    memberId: 'MEM-104',
    memberName: 'Sneha Reddy',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-09-24',
    sessionTitle: 'Conditioning & Explosive Power',
    bodyWeight: 62.0,
    adherenceScore: 95,
    exercises: [
      { name: 'Kettlebell Clean & Press', sets: 4, reps: '8', weight: '20 kg', rpe: 8 },
      { name: 'Barbell Hip Thrust', sets: 4, reps: '10', weight: '110 kg', rpe: 8.5 },
      { name: 'Pull-ups (Bodyweight)', sets: 4, reps: '8', weight: 'BW', rpe: 8 }
    ],
    strengthMilestones: [
      { lift: 'Barbell Hip Thrust', baseline: '80 kg', current: '110 kg', target: '130 kg', change: '+37.5%' },
      { lift: 'Clean & Press', baseline: '14 kg', current: '20 kg', target: '24 kg', change: '+42.8%' }
    ],
    trainerFeedback: 'Strong posterior chain strength. Ready to add 5kg to hip thrust next week.',
    clientNotes: 'Kettlebell transitions felt snappy and fluid.'
  },
  {
    id: 'LOG-105',
    memberId: 'MEM-105',
    memberName: 'Mohammed Fayaz',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-09-23',
    sessionTitle: 'Shoulder Cannon & Upper Back',
    bodyWeight: 86.0,
    adherenceScore: 88,
    exercises: [
      { name: 'Standing Overhead Press', sets: 4, reps: '6', weight: '70 kg', rpe: 9 },
      { name: 'Weighted Dips', sets: 4, reps: '10', weight: '+20 kg', rpe: 8.5 },
      { name: 'Barbell Row', sets: 4, reps: '8', weight: '95 kg', rpe: 8 }
    ],
    strengthMilestones: [
      { lift: 'Standing Overhead Press', baseline: '55 kg', current: '70 kg', target: '80 kg', change: '+27.2%' },
      { lift: 'Barbell Row', baseline: '75 kg', current: '95 kg', target: '110 kg', change: '+26.7%' }
    ],
    trainerFeedback: 'Lats flared out nicely in posing. Keep water intake high for electrolyte balance.',
    clientNotes: 'Pumping delts felt full. Calorie deficit starting to show vascularity.'
  }
];

export const initialMemberProgressRecords = [
  {
    id: 'PRG-101',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-04-10',
    weight: 81.5,
    bodyFat: 14.8,
    measurements: {
      chest: 108,
      waist: 82,
      hips: 97,
      arms: 41,
      thighs: 62,
      shoulders: 124,
      calves: 39
    },
    notes: 'Final 90-day cut completed. Waist down by 14 cm, arms gained 3 cm lean muscle. PR on competition squat!',
    milestone: 'Phase 2 Completion'
  },
  {
    id: 'PRG-102',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-02-25',
    weight: 86.0,
    bodyFat: 19.2,
    measurements: {
      chest: 105,
      waist: 88,
      hips: 101,
      arms: 39.5,
      thighs: 61,
      shoulders: 121,
      calves: 38.5
    },
    notes: 'Mid-point review: Energy levels high, strength progressing consistently. Core stability improved.',
    milestone: 'Mid-Cycle Assessment'
  },
  {
    id: 'PRG-103',
    memberId: 'MEM-101',
    memberName: 'Rahul Sharma',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-01-10',
    weight: 93.5,
    bodyFat: 26.5,
    measurements: {
      chest: 102,
      waist: 96,
      hips: 105,
      arms: 38,
      thighs: 60,
      shoulders: 118,
      calves: 38
    },
    notes: 'Initial baseline assessment upon enrollment. Blood pressure normal, starting powerlifting split.',
    milestone: 'Baseline Entry'
  },
  {
    id: 'PRG-104',
    memberId: 'MEM-102',
    memberName: 'Ananya Iyer',
    trainerId: 'TRN-102',
    trainerName: 'Priya Nair',
    date: '2026-09-01',
    weight: 56.0,
    bodyFat: 19.5,
    measurements: {
      chest: 86,
      waist: 67,
      hips: 93,
      arms: 28,
      thighs: 53,
      shoulders: 99,
      calves: 34
    },
    notes: 'Excellent glute hypertrophy, waist tapered down by 7 cm. Great stamina on high-intensity sets.',
    milestone: 'Quarterly Review'
  },
  {
    id: 'PRG-105',
    memberId: 'MEM-102',
    memberName: 'Ananya Iyer',
    trainerId: 'TRN-102',
    trainerName: 'Priya Nair',
    date: '2026-06-01',
    weight: 64.0,
    bodyFat: 28.0,
    measurements: {
      chest: 90,
      waist: 74,
      hips: 98,
      arms: 29.5,
      thighs: 56,
      shoulders: 98,
      calves: 35
    },
    notes: 'Baseline check: Aiming for postural correction, mobility and lean fat reduction.',
    milestone: 'Baseline Entry'
  },
  {
    id: 'PRG-106',
    memberId: 'MEM-104',
    memberName: 'Sneha Reddy',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-05-15',
    weight: 62.0,
    bodyFat: 18.2,
    measurements: {
      chest: 88,
      waist: 69,
      hips: 95,
      arms: 29,
      thighs: 54,
      shoulders: 102,
      calves: 35
    },
    notes: 'Peak conditioning reached before competition season. Hip thrust at 110 kg x 10 reps.',
    milestone: 'Phase 1 Peak'
  },
  {
    id: 'PRG-107',
    memberId: 'MEM-104',
    memberName: 'Sneha Reddy',
    trainerId: 'TRN-101',
    trainerName: 'Vikram Singh',
    date: '2026-02-01',
    weight: 71.5,
    bodyFat: 27.5,
    measurements: {
      chest: 93,
      waist: 78,
      hips: 101,
      arms: 30,
      thighs: 57,
      shoulders: 101,
      calves: 36
    },
    notes: 'Initial fitness scan and strength benchmark. High enthusiasm for functional lifting.',
    milestone: 'Baseline Entry'
  }
];

