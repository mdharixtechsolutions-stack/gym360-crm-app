import { memoryStore, query, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllMembers = async (req, res) => {
  try {
    const { search } = req.query;
    let members = [...memoryStore.members];
    
    if (search) {
      const q = search.toLowerCase();
      members = members.filter(m => 
        m.fullName?.toLowerCase().includes(q) ||
        m.id?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.membershipType?.toLowerCase().includes(q)
      );
    }
    
    res.json({ success: true, data: members, count: members.length });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMemberById = async (req, res) => {
  try {
    const { id } = req.params;
    const member = memoryStore.members.find(m => m.id === id);
    if (!member) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }
    res.json({ success: true, data: member });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createMember = async (req, res) => {
  try {
    const newMember = {
      id: req.body.id || `MEM-${Math.floor(1000 + Math.random() * 9000)}`,
      fullName: req.body.fullName || req.body.name || 'New Member',
      dob: req.body.dob || '1998-01-01',
      age: req.body.age || req.body.biologicalAge || 25,
      gender: req.body.gender || req.body.genderIdentity || 'Male',
      phone: req.body.phone || req.body.contactPhone || '',
      email: req.body.email || '',
      address: req.body.address || '',
      emergencyContact: req.body.emergencyContact || '',
      healthConditions: req.body.healthConditions || [],
      membershipType: req.body.membershipType || req.body.membershipPlan || 'Monthly',
      startDate: req.body.startDate || new Date().toISOString().split('T')[0],
      endDate: req.body.endDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      trainerId: req.body.trainerId || null,
      packageId: req.body.packageId || '',
      joiningFee: req.body.joiningFee || req.body.joiningfee || 0,
      paymentStatus: req.body.paymentStatus || 'Paid',
      weight: req.body.weight || req.body.mass || 70,
      height: req.body.height || req.body.structure || 170,
      photoUrl: req.body.photoUrl || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`,
      goal: req.body.goal || req.body.fitnessGoal || 'General Fitness',
      workoutPlan: req.body.workoutPlan || '',
      nutritionPlan: req.body.nutritionPlan || '',
      dailyCalories: req.body.dailyCalories || 2000,
      protein: req.body.protein || 150,
      carbs: req.body.carbs || 200,
      fat: req.body.fat || 70
    };

    memoryStore.members.unshift(newMember);
    await saveDoc('members', newMember);

    res.status(201).json({ success: true, message: 'Member enrolled successfully', data: newMember });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateMember = async (req, res) => {
  try {
    const { id } = req.params;
    const index = memoryStore.members.findIndex(m => m.id === id);
    if (index === -1) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    memoryStore.members[index] = {
      ...memoryStore.members[index],
      ...req.body,
      id
    };

    await updateDoc('members', id, memoryStore.members[index]);

    res.json({ success: true, message: 'Member updated successfully', data: memoryStore.members[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteMember = async (req, res) => {
  try {
    const { id } = req.params;
    const initialLen = memoryStore.members.length;
    memoryStore.members = memoryStore.members.filter(m => m.id !== id);

    if (memoryStore.members.length === initialLen) {
      return res.status(404).json({ success: false, message: 'Member not found' });
    }

    await deleteDoc('members', id);

    res.json({ success: true, message: 'Member deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
