import { useState, useEffect } from 'react';
import { resolveImageUrl, handleImageError, DEFAULT_SALON_PLACEHOLDER, DEFAULT_AVATAR_PLACEHOLDER } from '../../utils/imageUrl';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { appointmentService } from '../../services/appointment.service';
import { customerService } from '../../services/customer.service';
import {
  User,
  Calendar,
  Clock,
  Scissors,
  Heart,
  Star,
  CheckCircle2,
  AlertCircle,
  Loader2,
  X,
  RefreshCw,
  FileText,
  KeyRound,
  Shield,
  MessageSquare,
  ChevronRight,
  LogOut,
  Trash2,
  Phone
} from 'lucide-react';

export default function CustomerDashboard() {
  const { user, updateUserProfile, changeUserPassword, logout } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Tab
  const defaultTab = searchParams.get('tab') || 'upcoming';
  const [activeTab, setActiveTab] = useState(defaultTab); // 'upcoming' | 'past' | 'favorites' | 'reviews' | 'profile'

  // Data states
  const [appointments, setAppointments] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [pendingReviews, setPendingReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Profile Form States
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || ''
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Modals
  const [detailModalApp, setDetailModalApp] = useState(null);

  // Review Modal
  const [reviewModalApp, setReviewModalApp] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // Fetch all customer dashboard data
  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const [appRes, favRes, revRes, pendingRevRes] = await Promise.all([
        appointmentService.getMyAppointments(),
        customerService.getFavorites(),
        customerService.getMyReviews(),
        customerService.getPendingReviews()
      ]);

      if (appRes?.data) setAppointments(appRes.data);
      if (favRes?.data) setFavorites(favRes.data);
      if (revRes?.data) setMyReviews(revRes.data);
      if (pendingRevRes?.data) setPendingReviews(pendingRevRes.data);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to load dashboard data' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Sync tab from URL query params
  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['upcoming', 'past', 'favorites', 'reviews', 'profile'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  const handleTabChange = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId });
    setFeedback({ type: '', message: '' });
  };

  // Appointment Actions
  const handleCancelAppointment = async (id, bookingId) => {
    const reason = window.prompt(`Please enter cancellation reason for booking #${bookingId}:`);
    if (reason === null) return;

    try {
      await appointmentService.cancelAppointment(id, reason || 'Cancelled by client');
      setFeedback({ type: 'success', message: `Booking #${bookingId} has been cancelled.` });
      await fetchDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to cancel appointment' });
    }
  };

  const openReviewModal = (app) => {
    setReviewModalApp(app);
    setReviewRating(5);
    setReviewComment('');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setIsSubmittingReview(true);
    try {
      await customerService.createReview({
        appointmentId: reviewModalApp._id,
        serviceId: reviewModalApp.service?._id,
        rating: reviewRating,
        comment: reviewComment
      });
      setFeedback({ type: 'success', message: 'Thank you for your review.' });
      setReviewModalApp(null);
      await fetchDashboardData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to submit review' });
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleRemoveFavorite = async (serviceId) => {
    try {
      await customerService.toggleFavorite(serviceId);
      setFavorites((prev) => prev.filter((s) => s._id !== serviceId));
      setFeedback({ type: 'success', message: 'Service removed from saved list.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    const res = await updateUserProfile({
      name: profileData.name,
      phone: profileData.phone
    });
    setIsSavingProfile(false);
    if (res.success) {
      setFeedback({ type: 'success', message: 'Profile information updated successfully.' });
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setFeedback({ type: 'error', message: 'New passwords do not match' });
      return;
    }
    setIsSavingProfile(true);
    const res = await changeUserPassword({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword
    });
    setIsSavingProfile(false);
    if (res.success) {
      setFeedback({ type: 'success', message: 'Password changed successfully.' });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } else {
      setFeedback({ type: 'error', message: res.message });
    }
  };

  // Group appointments into Upcoming and Past
  const upcomingAppointments = appointments.filter(
    (a) => a.status === 'confirmed' || a.status === 'pending'
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === 'completed' || a.status === 'cancelled'
  );

  const statusColors = {
    confirmed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    completed: 'bg-stone-100 text-stone-800 border-stone-300',
    cancelled: 'bg-red-50 text-red-800 border-red-200',
    pending: 'bg-amber-50 text-amber-800 border-amber-200'
  };

  const tabs = [
    { id: 'upcoming', label: 'Upcoming Visits', count: upcomingAppointments.length, icon: Calendar },
    { id: 'past', label: 'Past History', count: pastAppointments.length, icon: Clock },
    { id: 'favorites', label: 'Saved Services', count: favorites.length, icon: Heart },
    { id: 'reviews', label: 'My Reviews', count: myReviews.length, icon: Star },
    { id: 'profile', label: 'Profile & Security', count: null, icon: User }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      
      {/* Top Customer Hero Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex items-center space-x-5">
          <div className="w-16 h-16 rounded-lg bg-stone-900 text-white font-serif font-bold text-2xl flex items-center justify-center">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
                Welcome, {user?.name?.split(' ')[0]}
              </h1>
              <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-stone-100 text-stone-700 border border-stone-200">
                Customer Portal
              </span>
            </div>
            <p className="text-xs sm:text-sm text-stone-500">
              Manage appointments, view service receipts, saved treatments, and salon feedback.
            </p>
          </div>
        </div>

        <Link
          to="/book"
          className="inline-flex items-center px-5 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs transition-colors"
        >
          Book Appointment
        </Link>
      </div>

      {/* Global Notification Banner */}
      {feedback.message && (
        <div
          className={`p-4 rounded-lg flex items-center justify-between text-xs sm:text-sm ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span className="font-medium">{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback({ type: '', message: '' })} className="text-stone-400">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-stone-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleTabChange(tab.id)}
            className={`px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors flex items-center space-x-2 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-stone-900 text-white shadow-xs'
                : 'bg-white text-stone-600 hover:bg-stone-100 border border-stone-200'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            <span>{tab.label}</span>
            {tab.count !== null && (
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded font-bold ${
                  activeTab === tab.id ? 'bg-stone-700 text-white' : 'bg-stone-100 text-stone-700'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* TAB CONTENT AREA */}
      {isLoading ? (
        <div className="p-20 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-stone-700 animate-spin mb-2" />
          <p className="text-xs text-stone-500">Loading your dashboard...</p>
        </div>
      ) : (
        <>
          {/* TAB 1: UPCOMING APPOINTMENTS */}
          {activeTab === 'upcoming' && (
            <div className="space-y-5">
              {upcomingAppointments.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {upcomingAppointments.map((app) => (
                    <div
                      key={app._id}
                      className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs hover:border-stone-300 transition-colors flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-[11px] font-bold text-stone-900">
                            #{app.bookingId}
                          </span>
                          <div className="flex items-center gap-1.5">
                            {/* Appointment Status Badge */}
                            <span
                              className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${
                                statusColors[app.status] || statusColors.confirmed
                              }`}
                            >
                              {app.status}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-start space-x-3">
                          <img
                            src={app.service?.images?.[0]?.url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80'}
                            alt={app.service?.name}
                            className="w-14 h-14 rounded-lg object-cover border border-stone-200 shrink-0"
                          />
                          <div>
                            <span className="text-[10px] font-semibold text-stone-500 uppercase tracking-wide">
                              {app.service?.category || 'Salon Service'}
                            </span>
                            <h3 className="font-bold text-base font-serif text-stone-900 leading-snug">
                              {app.service?.name}
                            </h3>
                            
                          </div>
                        </div>

                        <div className="p-3 bg-stone-50 rounded-lg space-y-1.5 text-xs text-stone-700">
                          <div className="flex justify-between">
                            <span className="text-stone-500">Date:</span>
                            <span className="font-semibold text-stone-900">{app.date}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-stone-500">Duration:</span>
                            <span className="font-bold text-stone-900">
                              {app.duration ? `${app.duration}m` : 'In-Salon Visit'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Appointment Actions */}
                      <div className="pt-2 border-t border-stone-100 flex flex-wrap gap-2 justify-between items-center text-xs">
                        <button
                          onClick={() => setDetailModalApp(app)}
                          className="text-stone-700 hover:text-stone-900 font-semibold cursor-pointer"
                        >
                          View Details
                        </button>

                        <div className="flex items-center flex-wrap gap-2">
                          <a
                            href={`https://wa.me/919667900313?text=${encodeURIComponent(`Hi Enrich Salon! I would like to reschedule my booking #${app.bookingId} (${app.service?.name || 'Appointment'}).`)}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold"
                          >
                            Reschedule on WhatsApp
                          </a>
                          <button
                            onClick={() => handleCancelAppointment(app._id, app.bookingId)}
                            className="px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-stone-200 p-12 text-center space-y-3">
                  <Calendar className="w-10 h-10 text-stone-400 mx-auto" />
                  <h3 className="text-lg font-serif font-bold text-stone-900">No Upcoming Appointments</h3>
                  <p className="text-xs text-stone-500">You don't have any appointments scheduled right now.</p>
                  <Link
                    to="/book"
                    className="inline-flex items-center px-5 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-colors"
                  >
                    Schedule Appointment
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: PAST APPOINTMENTS */}
          {activeTab === 'past' && (
            <div className="space-y-5">
              {pastAppointments.length > 0 ? (
                <div className="space-y-4">
                  {pastAppointments.map((app) => (
                    <div
                      key={app._id}
                      className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div className="flex items-start space-x-4">
                        <img
                          src={app.service?.images?.[0]?.url || 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80'}
                          alt={app.service?.name}
                          className="w-14 h-14 rounded-lg object-cover shrink-0 border border-stone-200"
                        />
                        <div className="space-y-1 text-xs">
                          <div className="flex items-center space-x-2">
                            <span className="font-mono font-bold text-stone-500">{app.bookingId}</span>
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                statusColors[app.status] || statusColors.completed
                              }`}
                            >
                              {app.status}
                            </span>
                          </div>
                          <h4 className="font-bold text-base font-serif text-stone-900">{app.service?.name}</h4>
                          <p className="text-stone-500">
                            {app.date} at {app.startTime}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center flex-wrap space-x-3 w-full md:w-auto justify-end pt-3 md:pt-0 border-t md:border-t-0 border-stone-100 text-xs">
                        <button
                          onClick={() => setDetailModalApp(app)}
                          className="px-3 py-1.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold cursor-pointer"
                        >
                          View Details
                        </button>

                        {app.status === 'completed' && (
                          <button
                            onClick={() => openReviewModal(app)}
                            className="px-3.5 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold border border-stone-300 flex items-center cursor-pointer"
                          >
                            <Star className="w-3.5 h-3.5 mr-1 text-amber-500 fill-amber-500" />
                            Leave Review
                          </button>
                        )}

                        <Link
                          to="/book"
                          state={{ preSelectedServiceId: app.service?._id }}
                          className="px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold cursor-pointer transition-colors"
                        >
                          Book Again
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-stone-200 p-12 text-center text-xs text-stone-400 italic">
                  No past appointment history found.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: SAVED FAVORITES */}
          {activeTab === 'favorites' && (
            <div className="space-y-5">
              {favorites.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favorites.map((service) => (
                    <div
                      key={service._id}
                      className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded bg-stone-100 text-stone-700">
                            {service.category}
                          </span>
                          <button
                            onClick={() => handleRemoveFavorite(service._id)}
                            className="p-1 rounded-md text-stone-700 hover:bg-stone-100 cursor-pointer"
                            title="Remove from favorites"
                          >
                            <Heart className="w-4 h-4 fill-stone-800 text-stone-800" />
                          </button>
                        </div>

                        <h3 className="font-bold text-lg font-serif text-stone-900">{service.name}</h3>
                        <p className="text-xs text-stone-500 line-clamp-2">{service.description}</p>
                        
                        <div className="flex items-center text-xs text-stone-600">
                          <Clock className="w-3.5 h-3.5 mr-1 text-stone-400" />
                          {service.duration} mins session
                        </div>
                      </div>

                      <div className="pt-4 border-t border-stone-100 flex items-center justify-between text-xs">
                        <span className="text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-1 rounded-md border border-rose-100">
                          Salon Treatment
                        </span>
                        <Link
                          to="/book"
                          state={{ preSelectedServiceId: service._id }}
                          className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold transition-colors"
                        >
                          Book Now
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-xl border border-stone-200 p-12 text-center space-y-3">
                  <Heart className="w-10 h-10 text-stone-300 mx-auto" />
                  <h3 className="text-lg font-serif font-bold text-stone-900">No Saved Treatments</h3>
                  <p className="text-xs text-stone-500">You haven't saved any treatments yet.</p>
                  <Link
                    to="/services"
                    className="inline-flex items-center px-5 py-2.5 rounded-lg bg-stone-900 text-white text-xs font-semibold hover:bg-stone-800 transition-colors"
                  >
                    Browse Services
                  </Link>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: MY REVIEWS */}
          {activeTab === 'reviews' && (
            <div className="space-y-6">
              
              {/* Pending Completed Appointments Awaiting Review */}
              {pendingReviews.length > 0 && (
                <div className="p-6 bg-stone-50 rounded-xl border border-stone-200 space-y-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-lg bg-stone-200 text-stone-800 flex items-center justify-center">
                      <Star className="w-4 h-4 fill-stone-700 text-stone-700" />
                    </div>
                    <div>
                      <h4 className="font-serif font-bold text-stone-900 text-sm">
                        You have {pendingReviews.length} completed {pendingReviews.length === 1 ? 'treatment' : 'treatments'} awaiting feedback
                      </h4>
                      <p className="text-xs text-stone-600">
                        Share your feedback to help us maintain our salon standards.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    {pendingReviews.map((app) => (
                      <div
                        key={app._id}
                        className="bg-white p-4 rounded-lg border border-stone-200 shadow-xs flex items-center justify-between gap-3"
                      >
                        <div className="space-y-0.5 text-xs">
                          <span className="text-[10px] font-mono font-bold text-stone-400 block">
                            #{app.bookingId} • {app.date}
                          </span>
                          <h5 className="font-bold text-stone-900 font-serif">{app.service?.name}</h5>
                          
                        </div>

                        <button
                          onClick={() => openReviewModal(app)}
                          className="px-3.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs shrink-0 cursor-pointer transition-colors"
                        >
                          Write Review
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submitted Reviews List */}
              {myReviews.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {myReviews.map((rev) => (
                    <div
                      key={rev._id}
                      className="bg-white rounded-xl border border-stone-200 p-6 shadow-xs space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-xs font-semibold text-stone-900 font-serif block">
                            {rev.service?.name}
                          </span>
                          {rev.appointment?.bookingId && (
                            <span className="text-[10px] font-mono text-stone-500 font-semibold">
                              Verified Visit #{rev.appointment.bookingId}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center text-amber-700 font-bold text-xs bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500 mr-1" />
                          <span>{rev.rating}.0</span>
                        </div>
                      </div>

                      <p className="text-xs text-stone-700 leading-relaxed bg-stone-50 p-3 rounded-lg border border-stone-100">
                        "{rev.comment}"
                      </p>

                      <div className="text-[11px] text-stone-400 flex justify-between pt-1 border-t border-stone-100">
                        
                        <span>{new Date(rev.date || rev.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : pendingReviews.length === 0 ? (
                <div className="bg-white rounded-xl border border-stone-200 p-12 text-center text-xs text-stone-400 italic">
                  You haven't submitted any reviews yet. Complete an appointment to rate your experience.
                </div>
              ) : null}

            </div>
          )}

          {/* TAB 5: PROFILE & SECURITY */}
          {activeTab === 'profile' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Profile Details Form */}
              <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-5">
                <h3 className="text-lg font-serif font-bold text-stone-900 flex items-center">
                  <User className="w-5 h-5 mr-2 text-stone-700" />
                  Personal Information
                </h3>

                <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileData.name}
                      onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs focus:outline-stone-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">Email Address</label>
                    <input
                      type="email"
                      disabled
                      value={profileData.email}
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-200 bg-stone-100 text-stone-500 cursor-not-allowed text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs focus:outline-stone-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="px-6 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    {isSavingProfile ? 'Saving...' : 'Update Details'}
                  </button>
                </form>
              </div>

              {/* Password Change Form */}
              <div className="bg-white p-6 sm:p-8 rounded-xl border border-stone-200 shadow-xs space-y-5">
                <h3 className="text-lg font-serif font-bold text-stone-900 flex items-center">
                  <KeyRound className="w-5 h-5 mr-2 text-stone-700" />
                  Security & Password
                </h3>

                <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs focus:outline-stone-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">New Password</label>
                    <input
                      type="password"
                      required
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs focus:outline-stone-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      required
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-lg border border-stone-300 text-xs focus:outline-stone-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="px-6 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold text-xs transition-colors cursor-pointer"
                  >
                    {isSavingProfile ? 'Updating...' : 'Change Password'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {/* MODAL 1: VIEW RECEIPT / DETAILS */}
      {detailModalApp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 sm:p-8 shadow-xl border border-stone-200 space-y-5">
            <div className="flex justify-between items-center pb-3 border-b border-stone-100">
              <h3 className="text-lg font-serif font-bold text-stone-900">
                Booking Details & Invoice
              </h3>
              <button onClick={() => setDetailModalApp(null)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs text-stone-700">
              <div className="flex justify-between font-mono">
                <span className="text-stone-500">Reference ID:</span>
                <span className="font-bold text-stone-900">{detailModalApp.bookingId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Treatment:</span>
                <span className="font-semibold text-stone-900">{detailModalApp.service?.name}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-stone-500">Scheduled:</span>
                <span className="font-bold text-stone-900">
                  {detailModalApp.date} at {detailModalApp.startTime} - {detailModalApp.endTime}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-500">Appointment Status:</span>
                <span className="font-bold capitalize text-stone-900">{detailModalApp.status}</span>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <button
                onClick={() => setDetailModalApp(null)}
                className="w-full py-2.5 rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-700 font-semibold text-xs transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: LEAVE REVIEW */}
      {reviewModalApp && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 sm:p-8 shadow-xl border border-stone-200 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-stone-100">
              <h3 className="text-lg font-serif font-bold text-stone-900">
                Rate Your Experience
              </h3>
              <button onClick={() => setReviewModalApp(null)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleReviewSubmit} className="space-y-4 text-xs">
              <div>
                <p className="text-xs text-stone-500 mb-2">
                  Treatment: <strong className="text-stone-900">{reviewModalApp.service?.name}</strong> 
                </p>
                <label className="block font-semibold uppercase text-stone-700 mb-1.5">Rating (1 to 5 Stars)</label>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer focus:outline-none"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= reviewRating
                            ? 'text-amber-500 fill-amber-500'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">Your Review & Comments *</label>
                <textarea
                  rows="4"
                  required
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details about the service, salon care, and results..."
                  className="w-full p-3 rounded-lg border border-stone-300 text-xs focus:outline-stone-500"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setReviewModalApp(null)}
                  className="px-4 py-2 rounded-lg border border-stone-300 text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReview}
                  className="px-6 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-semibold shadow-xs disabled:opacity-50 transition-colors"
                >
                  {isSubmittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
