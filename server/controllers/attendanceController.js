import { memoryStore, saveDoc, updateDoc, deleteDoc } from '../config/db.js';

export const getAllAttendance = async (req, res) => {
  try {
    res.json({ success: true, data: memoryStore.attendance });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const logAttendance = async (req, res) => {
  try {
    const newRecord = {
      id: req.body.id || `ATT-${Math.floor(100 + Math.random() * 900)}`,
      memberId: req.body.memberId || '',
      memberName: req.body.memberName || 'Member',
      checkIn: req.body.checkIn || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      checkOut: req.body.checkOut || null,
      date: req.body.date || new Date().toISOString().split('T')[0],
      status: req.body.status || 'On Floor'
    };
    memoryStore.attendance.unshift(newRecord);
    await saveDoc('attendance', newRecord);
    res.status(201).json({ success: true, data: newRecord });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    const index = memoryStore.attendance.findIndex(a => a.id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Record not found' });
    memoryStore.attendance[index] = { ...memoryStore.attendance[index], ...req.body, id };
    await updateDoc('attendance', id, memoryStore.attendance[index]);
    res.json({ success: true, data: memoryStore.attendance[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAttendance = async (req, res) => {
  try {
    const { id } = req.params;
    memoryStore.attendance = memoryStore.attendance.filter(a => a.id !== id);
    await deleteDoc('attendance', id);
    res.json({ success: true, message: 'Attendance record deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
