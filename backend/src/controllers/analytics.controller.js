import { User } from '../models/User.js';
import { Service } from '../models/Service.js';
import { Appointment } from '../models/Appointment.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const getTodayIST = () => {
  const istNow = new Date(Date.now() + 5.5 * 60 * 60 * 1000);
  return istNow.toISOString().split('T')[0];
};

/**
 * @desc    Get executive dashboard metrics, popular services, and bookings
 * @route   GET /api/v1/analytics/dashboard
 * @access  Private / Admin
 */
export const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const todayISO = getTodayIST();

  // 1. Core Counts
  const [
    totalCustomers,
    totalServices,
    totalAppointments,
    todayAppointments,
    confirmedCount,
    completedCount,
    cancelledCount
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Service.countDocuments({ isActive: true }),
    Appointment.countDocuments(),
    Appointment.countDocuments({ date: todayISO }),
    Appointment.countDocuments({ status: 'confirmed' }),
    Appointment.countDocuments({ status: 'completed' }),
    Appointment.countDocuments({ status: 'cancelled' })
  ]);

  // 2. Top 5 Popular Services by bookings
  const topServices = await Appointment.aggregate([
    { $match: { status: { $ne: 'cancelled' } } },
    {
      $group: {
        _id: '$service',
        bookingsCount: { $sum: 1 }
      }
    },
    { $sort: { bookingsCount: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'services',
        localField: '_id',
        foreignField: '_id',
        as: 'serviceDetails'
      }
    },
    { $unwind: '$serviceDetails' },
    {
      $project: {
        _id: 1,
        name: '$serviceDetails.name',
        category: '$serviceDetails.category',
        bookingsCount: 1
      }
    }
  ]);

  // 3. Real Monthly Bookings over the last 6 months
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  const startMonthStr = sixMonthsAgo.toISOString().slice(0, 7);

  const monthlyAgg = await Appointment.aggregate([
    { $match: { date: { $gte: `${startMonthStr}-01` } } },
    {
      $group: {
        _id: { $substr: ['$date', 0, 7] },
        bookings: { $sum: 1 }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyBookings = monthlyAgg.map((row) => {
    const monthIndex = Number(String(row._id).split('-')[1]) - 1;
    return {
      month: monthNames[monthIndex] || row._id,
      bookings: row.bookings
    };
  });

  // 4. Recent 6 Bookings
  const recentBookings = await Appointment.find()
    .populate('customer', 'name email phone')
    .populate('service', 'name category duration')
    .sort({ createdAt: -1 })
    .limit(6)
    .lean();

  const analyticsData = {
    overview: {
      totalCustomers,
      totalServices,
      totalAppointments,
      todayAppointments,
      statusDistribution: {
        confirmed: confirmedCount,
        completed: completedCount,
        cancelled: cancelledCount,
        pending: totalAppointments - (confirmedCount + completedCount + cancelledCount)
      }
    },
    topServices,
    monthlyBookings,
    recentBookings
  };

  return res.status(200).json(
    new ApiResponse(200, analyticsData, 'Dashboard analytics fetched successfully')
  );
});
