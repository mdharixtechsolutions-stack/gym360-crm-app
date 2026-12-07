import { memoryStore } from '../config/db.js';

export const getDashboardStats = async (req, res) => {
  try {
    const totalMembers = memoryStore.members.length;
    const activeTrainers = memoryStore.trainers.length;
    const totalRevenue = memoryStore.invoices.reduce((acc, inv) => acc + (Number(inv.amount) || 0), 0);
    const todayAttendance = memoryStore.attendance.length;

    // Expiring memberships in next 7 days
    const now = new Date();
    const expiringSoon = memoryStore.members.filter(m => {
      if (!m.endDate) return false;
      const end = new Date(m.endDate);
      const diffDays = (end.getTime() - now.getTime()) / (1000 * 3600 * 24);
      return diffDays >= 0 && diffDays <= 7;
    });

    const recentAttendance = memoryStore.attendance.slice(0, 5);

    res.json({
      success: true,
      data: {
        stats: {
          activeMembers: totalMembers,
          totalRevenue,
          staffCount: activeTrainers,
          checkInsToday: todayAttendance,
          expiringCount: expiringSoon.length
        },
        expiringMembers: expiringSoon,
        recentAttendance,
        packagesCount: memoryStore.packages.length,
        inventoryCount: memoryStore.inventory.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
