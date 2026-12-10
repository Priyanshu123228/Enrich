import { useState, useEffect, useMemo } from 'react';
import { mediaService } from '../../services/media.service';
import {
  Camera,
  Video,
  Plus,
  Trash2,
  Edit2,
  Eye,
  Star,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Search,
  Filter,
  X,
  UploadCloud,
  Layers,
  Clock,
  Sparkles,
  Crown,
  Maximize2,
  UserCheck,
  PenSquare
} from 'lucide-react';
import ImageUpload from '../../components/common/ImageUpload';
import { resolveImageUrl, handleImageError, DEFAULT_SALON_PLACEHOLDER } from '../../utils/imageUrl';
import { SALON_CONFIG } from '../../config/salonConfig';

export default function AdminGallery() {
  const [mediaList, setMediaList] = useState([]);
  const [categories, setCategories] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMedia, setEditingMedia] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [imageFit, setImageFit] = useState('contain'); // 'contain' displays complete uncropped photo, 'cover' fills card
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'photo',
    category: 'Salon Interior',
    url: '',
    thumbnail: '',
    duration: '',
    displayOrder: 0,
    isFeatured: false,
    isTop4kSpotlight: false,
    isHeroPhoto: false,
    isOwnerPhoto: false,
    isActive: true,
    beforeUrl: '',
    afterUrl: ''
  });
  const [isSaving, setIsSaving] = useState(false);
  const [isHeroUploading, setIsHeroUploading] = useState(false);
  const [isOwnerUploading, setIsOwnerUploading] = useState(false);
  const [isOwnerEditModalOpen, setIsOwnerEditModalOpen] = useState(false);
  const [ownerEditData, setOwnerEditData] = useState({ title: '', description: '' });

  const photoCategories = [
    'Salon Interior',
    'Salon Exterior',
    'Hair',
    'Makeup',
    'Nails',
    'Skin Care',
    'Bridal',
    'About Me',
    'Before & After',
    'Events',
    'Offers'
  ];

  const videoCategories = [
    'Salon Tour',
    'Hair Transformation',
    'Nail Art',
    'Customer Experience',
    'Behind the Scenes'
  ];

  const fetchAdminMedia = async () => {
    setIsLoading(true);
    try {
      const [mediaRes, catRes] = await Promise.all([
        mediaService.adminGetAllMedia({
          type: typeFilter,
          category: categoryFilter,
          status: statusFilter,
          search: searchQuery
        }),
        mediaService.getCategories()
      ]);

      if (mediaRes?.data?.media) {
        setMediaList(mediaRes.data.media);
      }
      if (catRes?.data) {
        setCategories(catRes.data);
      }
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to fetch media assets' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminMedia();
  }, [typeFilter, categoryFilter, statusFilter, searchQuery]);

  // Dynamically calculate the single TRUE Top 4K video so only ONE card gets highlighted
  const top4kVideo = useMemo(() => {
    const videos = mediaList.filter((m) => m.type === 'video' && m.isActive !== false);
    if (videos.length === 0) return null;
    const featured = videos.filter((v) => v.isFeatured);
    if (featured.length > 0) {
      return [...featured].sort((a, b) => {
        const orderDiff = (a.displayOrder || 0) - (b.displayOrder || 0);
        if (orderDiff !== 0) return orderDiff;
        return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      })[0];
    }
    return [...videos].sort((a, b) => {
      const orderDiff = (a.displayOrder || 0) - (b.displayOrder || 0);
      if (orderDiff !== 0) return orderDiff;
      return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
    })[0];
  }, [mediaList]);

  const handleOpenModal = (media = null) => {
    if (media) {
      setEditingMedia(media);
      const isTop = top4kVideo && media._id === top4kVideo._id;
      setFormData({
        title: media.title,
        description: media.description || '',
        type: media.type,
        category: media.category,
        url: media.url || '',
        thumbnail: media.thumbnail || '',
        duration: media.duration || '',
        displayOrder: media.displayOrder || 0,
        isFeatured: media.isFeatured || false,
        isTop4kSpotlight: Boolean(isTop),
        isHeroPhoto: Boolean(media.isHero),
        isActive: media.isActive !== false,
        beforeUrl: media.beforeAfter?.beforeUrl || '',
        afterUrl: media.beforeAfter?.afterUrl || ''
      });
    } else {
      setEditingMedia(null);
      setFormData({
        title: '',
        description: '',
        type: 'photo',
        category: 'Salon Interior',
        url: '',
        thumbnail: '',
        duration: '',
        displayOrder: 0,
        isFeatured: false,
        isTop4kSpotlight: false,
        isHeroPhoto: false,
        isActive: true,
        beforeUrl: '',
        afterUrl: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback({ type: '', message: '' });

    try {
      const effectiveUrl = formData.url || formData.beforeUrl || formData.afterUrl;
      const displayOrderNum = formData.isTop4kSpotlight ? 0 : Number(formData.displayOrder) || 0;
      const featuredVal = (formData.isTop4kSpotlight || formData.isHeroPhoto) ? true : formData.isFeatured;

      const payload = {
        title: formData.title,
        description: formData.description,
        type: formData.type,
        category: formData.category,
        url: effectiveUrl,
        thumbnail: formData.type === 'video'
          ? (formData.thumbnail && !formData.thumbnail.includes('.mp4') ? formData.thumbnail : effectiveUrl)
          : effectiveUrl,
        duration: formData.duration ? Number(formData.duration) : 0,
        displayOrder: displayOrderNum,
        isFeatured: featuredVal,
        isHero: formData.isHeroPhoto,
        isActive: formData.isActive,
        beforeUrl: formData.beforeUrl,
        afterUrl: formData.afterUrl
      };

      if (editingMedia) {
        await mediaService.updateMedia(editingMedia._id, payload);
        if (formData.isTop4kSpotlight) {
          try {
            await mediaService.setTop4kVideo(editingMedia._id);
          } catch (_) {}
        }
        if (formData.isHeroPhoto) {
          try {
            await mediaService.setHeroPhoto(editingMedia._id);
          } catch (_) {}
        }
        setFeedback({ type: 'success', message: 'Media asset updated successfully.' });
      } else {
        const createRes = await mediaService.createMedia(payload);
        const newId = createRes?.data?._id || createRes?.data?.media?._id;
        if (formData.isTop4kSpotlight && newId) {
          try {
            await mediaService.setTop4kVideo(newId);
          } catch (_) {}
        }
        if (formData.isHeroPhoto && newId) {
          try {
            await mediaService.setHeroPhoto(newId);
          } catch (_) {}
        }
        setFeedback({ type: 'success', message: 'New media asset uploaded successfully.' });
      }

      setIsModalOpen(false);
      await fetchAdminMedia();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to save media asset' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleFeatured = async (id, currentVal) => {
    try {
      const newVal = !currentVal;
      await mediaService.updateMedia(id, { isFeatured: newVal });
      setMediaList((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isFeatured: newVal } : item))
      );
      setFeedback({
        type: 'success',
        message: newVal ? 'Added to Homepage Featured Showcase.' : 'Removed from Homepage (still in Gallery).'
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to update featured status' });
    }
  };

  // 1-Click action to designate a video as the unique Top 4K Spotlight Hero video
  const handleSetTop4kVideo = async (id, title) => {
    try {
      if (typeof mediaService.setTop4kVideo === 'function') {
        await mediaService.setTop4kVideo(id);
      } else {
        await mediaService.updateMedia(id, { isFeatured: true, displayOrder: 0 });
      }

      setMediaList((prev) =>
        prev.map((item) => {
          if (item._id === id) {
            return { ...item, isFeatured: true, displayOrder: 0, updatedAt: new Date().toISOString() };
          }
          if (item.type === 'video') {
            return { ...item, displayOrder: (item.displayOrder || 0) + 1 };
          }
          return item;
        })
      );

      setFeedback({
        type: 'success',
        message: '🌟 "' + title + '" is now the active Top 4K Spotlight Hero video in the Gallery portfolio!'
      });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to set top 4K video' });
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      await mediaService.toggleMediaStatus(id);
      setMediaList((prev) =>
        prev.map((item) => (item._id === id ? { ...item, isActive: !item.isActive } : item))
      );
      setFeedback({ type: 'success', message: 'Status updated.' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to toggle status' });
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm('Are you sure you want to permanently delete "' + title + '"?')) return;

    try {
      await mediaService.deleteMedia(id);
      setMediaList((prev) => prev.filter((item) => item._id !== id));
      setFeedback({ type: 'success', message: 'Deleted "' + title + '".' });
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to delete media' });
    }
  };

  const handleSeed = async () => {
    if (!window.confirm('Seed curated HD gallery images and videos?')) return;
    setIsLoading(true);
    try {
      await mediaService.seedDefaultMedia();
      setFeedback({ type: 'success', message: 'Curated salon showcase media loaded successfully.' });
      await fetchAdminMedia();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'Failed to seed sample media' });
    } finally {
      setIsLoading(false);
    }
  };

  // Dynamically identify the designated Homepage Hero Cover Photo
  const currentHeroPhoto = useMemo(() => {
    return mediaList.find((m) => m.isHero && m.type === 'photo');
  }, [mediaList]);


  // Dynamically identify the designated Homepage Owner / About Me Photo
  const currentOwnerPhoto = useMemo(() => {
    return mediaList.find((m) => m.isOwner && m.type === 'photo');
  }, [mediaList]);

  // Open Edit Modal for Owner Bio & Name
  const handleOpenOwnerEditModal = () => {
    setOwnerEditData({
      title: currentOwnerPhoto?.title || 'Crafting Confidence, Redefining Elegance',
      description: currentOwnerPhoto?.description || 'Welcome to Enrich Beauty Parlour & Cosmetics. Founded with an unwavering commitment to combining modern hair design, high-definition bridal artistry, and personalized skincare...'
    });
    setIsOwnerEditModalOpen(true);
  };

  // Save Owner Bio & Name
  const handleSaveOwnerDetails = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback({ type: '', message: '' });

    try {
      if (currentOwnerPhoto) {
        await mediaService.updateMedia(currentOwnerPhoto._id, {
          title: ownerEditData.title,
          description: ownerEditData.description,
          category: 'About Me',
          isOwner: true
        });
      } else {
        await mediaService.createMedia({
          title: ownerEditData.title,
          description: ownerEditData.description,
          type: 'photo',
          category: 'About Me',
          url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=85',
          thumbnail: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1000&q=85',
          isOwner: true,
          isActive: true
        });
      }

      setFeedback({
        type: 'success',
        message: 'Founder bio, headline, and details saved successfully!'
      });
      setIsOwnerEditModalOpen(false);
      await fetchAdminMedia();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to update owner profile details'
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Close full-resolution lightbox on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setPreviewItem(null);
    };
    if (previewItem) {
      window.addEventListener('keydown', handleKeyDown);
      return () => window.removeEventListener('keydown', handleKeyDown);
    }
  }, [previewItem]);

  // Direct 1-Click Upload for Owner / About Me Photo
  const handleDirectOwnerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsOwnerUploading(true);
    setFeedback({ type: '', message: '' });

    try {
      // 1. Upload to Cloudinary
      const uploadRes = await mediaService.uploadFile(file);
      const uploadedUrl = uploadRes?.data?.url || uploadRes?.data?.secure_url;
      if (!uploadedUrl) {
        throw new Error('Failed to retrieve uploaded image URL');
      }

      // 2. Create or update media entry designated as Owner Photo
      const payload = {
        title: currentOwnerPhoto?.title || 'Crafting Confidence, Redefining Elegance',
        description: currentOwnerPhoto?.description || 'Welcome to Enrich Beauty Parlour & Cosmetics. Founded with an unwavering commitment to combining modern hair design, high-definition bridal artistry, and personalized skincare, my mission has always been to elevate personal confidence.',
        type: 'photo',
        category: 'About Me',
        url: uploadedUrl,
        thumbnail: uploadedUrl,
        isOwner: true,
        isFeatured: true,
        isActive: true,
        displayOrder: 0
      };

      const createRes = await mediaService.createMedia(payload);
      const newId = createRes?.data?._id || createRes?.data?.media?._id;
      if (newId) {
        await mediaService.setOwnerPhoto(newId);
      }

      setFeedback({
        type: 'success',
        message: 'Owner photo uploaded and updated on Home & About successfully!'
      });
      await fetchAdminMedia();
    } catch (err) {
      console.error('Owner direct upload failed:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to upload owner image'
      });
    } finally {
      setIsOwnerUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  // 1-Click Action to designate any existing gallery photo as Owner Photo
  const handleSetOwnerPhoto = async (id, title) => {
    try {
      await mediaService.setOwnerPhoto(id);
      setFeedback({
        type: 'success',
        message: '"' + title + '" is now designated as the Owner / About Me Photo on Home & About!'
      });
      await fetchAdminMedia();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to designate owner photo'
      });
    }
  };

  // Direct 1-Click Upload for Homepage Hero Photo
  const handleDirectHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsHeroUploading(true);
    setFeedback({ type: '', message: '' });

    try {
      // 1. Upload directly to Cloudinary
      const uploadRes = await mediaService.uploadFile(file);
      const uploadedUrl = uploadRes?.data?.url || uploadRes?.data?.secure_url;
      if (!uploadedUrl) {
        throw new Error('Failed to retrieve uploaded image URL');
      }

      // 2. Create media entry designated as Homepage Hero
      const payload = {
        title: file.name.replace(/\.[^/.]+$/, '').replace(/[-_]/g, ' ') || 'Homepage Hero Cover Photo',
        description: 'Designated Homepage Hero Cover Photo for Enrich Beauty Atelier',
        type: 'photo',
        category: 'Bridal',
        url: uploadedUrl,
        thumbnail: uploadedUrl,
        isHero: true,
        isFeatured: true,
        isActive: true,
        displayOrder: 0
      };

      const createRes = await mediaService.createMedia(payload);
      const newId = createRes?.data?._id || createRes?.data?.media?._id;
      if (newId) {
        await mediaService.setHeroPhoto(newId);
      }

      setFeedback({
        type: 'success',
        message: '🎉 New Homepage Hero Cover Photo uploaded and activated successfully!'
      });
      await fetchAdminMedia();
    } catch (err) {
      console.error('Hero direct upload failed:', err);
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || err.message || 'Failed to upload hero image'
      });
    } finally {
      setIsHeroUploading(false);
      if (e.target) e.target.value = '';
    }
  };

  // 1-Click Action to designate any existing gallery photo as Homepage Hero
  const handleSetHeroPhoto = async (id, title) => {
    try {
      await mediaService.setHeroPhoto(id);
      setFeedback({
        type: 'success',
        message: `"${title}" is now designated as the Homepage Hero Cover Photo!`
      });
      await fetchAdminMedia();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.response?.data?.message || 'Failed to designate hero photo'
      });
    }
  };

  // Stats KPI counts
  const totalPhotos = mediaList.filter((m) => m.type === 'photo').length;
  const totalVideos = mediaList.filter((m) => m.type === 'video').length;
  const totalFeatured = mediaList.filter((m) => m.isFeatured).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8 pb-10">
      
      {/* Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="inline-flex items-center space-x-2 px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 text-xs font-semibold uppercase tracking-wider mb-2 border border-stone-200">
            <span>Asset Studio</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
            Media Gallery Management
          </h1>
          <p className="text-xs sm:text-sm text-stone-500 mt-1">
            Choose your <strong>Top 4K Spotlight Hero Video</strong>, upload client transformations, and curate the portfolio.
          </p>
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handleSeed}
            className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-50 text-stone-700 text-xs font-semibold cursor-pointer text-center"
          >
            Seed Sample Media
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="flex-1 sm:flex-none inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4 mr-1.5" />
            Upload Media
          </button>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">Total Assets</span>
          <p className="text-2xl font-serif font-bold text-stone-900">{mediaList.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center">
            <Camera className="w-3.5 h-3.5 mr-1 text-stone-500" /> Photos
          </span>
          <p className="text-2xl font-serif font-bold text-stone-900">{totalPhotos}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider flex items-center">
            <Video className="w-3.5 h-3.5 mr-1 text-stone-500" /> Videos
          </span>
          <p className="text-2xl font-serif font-bold text-stone-900">{totalVideos}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider flex items-center">
            <Star className="w-3.5 h-3.5 mr-1 fill-amber-500 text-amber-500" /> Featured Work
          </span>
          <p className="text-2xl font-serif font-bold text-stone-900">{totalFeatured}</p>
        </div>
      </div>

      {/* Homepage Hero Cover Photo Management Banner */}
      <div className="bg-gradient-to-r from-rose-50 via-rose-100/60 to-amber-50 border border-rose-300/80 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start sm:items-center gap-3.5 w-full min-w-0">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-rose-300 shadow-sm shrink-0 bg-stone-900">
            <img
              src={resolveImageUrl(
                currentHeroPhoto?.url || SALON_CONFIG.hero?.imageUrl || SALON_CONFIG.defaultMedia.photos[1]?.url,
                DEFAULT_SALON_PLACEHOLDER
              )}
              alt="Current Hero Cover"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-1 left-1 bg-rose-600 text-white p-0.5 rounded-md shadow-xs">
              <Sparkles className="w-3 h-3" />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-rose-800">
                Homepage Hero Cover Photo
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-200/90 text-rose-950 font-mono shrink-0">
                Active on Home &amp; About
              </span>
            </div>
            <h4 className="font-bold text-stone-900 text-sm break-words line-clamp-2">
              {currentHeroPhoto?.title || 'Default Enrich Bridal Artistry'}
            </h4>
            <p className="text-xs text-stone-600 font-light leading-relaxed">
              This photo is displayed prominently in the first screen hero section on your home page.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold shadow-md shadow-rose-900/15 transition-all cursor-pointer w-full sm:w-auto disabled:opacity-50">
            {isHeroUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading to Cloudinary...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>Upload & Set Hero Photo</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleDirectHeroUpload}
              disabled={isHeroUploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Founder & About Me Photo Management Banner */}
      <div className="bg-gradient-to-r from-amber-50 via-rose-50 to-orange-50 border border-amber-300/80 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-start sm:items-center gap-3.5 w-full min-w-0">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden border border-amber-300 shadow-sm shrink-0 bg-stone-900">
            <img
              src={resolveImageUrl(
                currentOwnerPhoto?.url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
                DEFAULT_SALON_PLACEHOLDER
              )}
              alt="Current Owner Portrait"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-1 left-1 bg-amber-600 text-white p-0.5 rounded-md shadow-xs">
              <UserCheck className="w-3 h-3" />
            </div>
          </div>

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900">
                Founder & About Me Photo
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200/90 text-amber-950 font-mono shrink-0">
                Active on Home &amp; About
              </span>
            </div>
            <h4 className="font-bold text-stone-900 text-sm break-words line-clamp-2">
              {currentOwnerPhoto?.title || 'Anu Saini • Founder & Lead Cosmetologist'}
            </h4>
            <p className="text-xs text-stone-600 font-light line-clamp-2 leading-relaxed">
              {currentOwnerPhoto?.description || 'Crafting Confidence, Redefining Elegance - Displayed in the About the Founder section.'}
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={handleOpenOwnerEditModal}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 text-stone-800 text-xs font-semibold shadow-xs transition-all cursor-pointer w-full sm:w-auto"
          >
            <PenSquare className="w-3.5 h-3.5 text-stone-600" />
            <span>Edit Story & Name</span>
          </button>

          <label className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-900/15 transition-all cursor-pointer w-full sm:w-auto disabled:opacity-50">
            {isOwnerUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Uploading to Cloudinary...</span>
              </>
            ) : (
              <>
                <UploadCloud className="w-4 h-4" />
                <span>Upload & Set Owner Photo</span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleDirectOwnerUpload}
              disabled={isOwnerUploading}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Active Top 4K Hero Banner Reminder */}
      {top4kVideo && (
        <div className="bg-gradient-to-r from-amber-50 via-amber-100/60 to-rose-50 border border-amber-300/80 p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
          <div className="flex items-start sm:items-center gap-3 w-full min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center shadow-md shrink-0">
              <Crown className="w-5 h-5 fill-stone-950" />
            </div>
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                  Current Top 4K Spotlight Hero
                </span>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-amber-200 text-amber-950 text-[10px] font-mono font-bold shrink-0">
                  Active in Gallery
                </span>
              </div>
              <h4 className="font-serif font-bold text-stone-900 text-sm sm:text-base line-clamp-1 break-words">
                {top4kVideo.title}
              </h4>
            </div>
          </div>

          <button
            onClick={() => handleOpenModal(top4kVideo)}
            className="w-full sm:w-auto inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold cursor-pointer shrink-0 shadow-xs"
          >
            Edit Top 4K Video
          </button>
        </div>
      )}

      {/* Global Feedback Alert */}
      {feedback.message && (
        <div
          className={'p-4 rounded-xl flex items-center justify-between text-xs sm:text-sm ' + (
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
              : 'bg-red-50 border border-red-200 text-red-800'
          )}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
            )}
            <span className="font-medium">{feedback.message}</span>
          </div>
          <button onClick={() => setFeedback({ type: '', message: '' })} className="text-stone-400 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row gap-3 justify-between items-center text-xs">
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-300 text-xs focus:outline-stone-500"
          />
        </div>

        {/* Filter Dropdowns & Display Mode */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          {/* Display Mode Toggle (Complete uncropped vs Fill) */}
          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl border border-stone-200 shrink-0">
            <button
              type="button"
              onClick={() => setImageFit('contain')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                imageFit === 'contain'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
              title="Show complete uncropped photos"
            >
              <Maximize2 className="w-3.5 h-3.5 text-stone-600" />
              <span>Complete Photo</span>
            </button>
            <button
              type="button"
              onClick={() => setImageFit('cover')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                imageFit === 'cover'
                  ? 'bg-white text-stone-900 shadow-xs'
                  : 'text-stone-500 hover:text-stone-900'
              }`}
              title="Fill card (crop to grid)"
            >
              <Layers className="w-3.5 h-3.5 text-stone-600" />
              <span>Fill Card</span>
            </button>
          </div>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="photo">Photos Only</option>
            <option value="video">Videos Only</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white cursor-pointer max-w-[160px]"
          >
            <option value="all">All Categories</option>
            {[...photoCategories, ...videoCategories].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-stone-300 text-xs bg-white cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
        </div>
      </div>

      {/* Media Grid Showcase */}
      {isLoading ? (
        <div className="p-20 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-stone-700 animate-spin mb-2" />
          <p className="text-xs text-stone-500">Loading media inventory...</p>
        </div>
      ) : mediaList.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {mediaList.map((item) => {
            const isTopSpotlight = item.type === 'video' && top4kVideo && item._id === top4kVideo._id;

            return (
              <div
                key={item._id}
                className={'bg-white rounded-2xl border overflow-hidden shadow-xs transition-all flex flex-col justify-between ' + (
                  isTopSpotlight
                    ? 'ring-2 ring-amber-500 border-amber-400 shadow-md'
                    : 'border-stone-200 hover:border-stone-300'
                )}
              >
                {/* Thumbnail Container */}
                <div
                  onClick={() => setPreviewItem(item)}
                  className="relative h-64 sm:h-72 w-full bg-stone-950 overflow-hidden flex items-center justify-center cursor-pointer group select-none"
                  title="Click to view full uncropped photo"
                >
                  {/* Ambient Blurred Backdrop so portrait & landscape photos blend with no harsh blank space */}
                  <img
                    src={resolveImageUrl(item.type === "photo" ? (item.url || item.thumbnail) : (item.thumbnail || item.url), DEFAULT_SALON_PLACEHOLDER)}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-35 pointer-events-none transition-transform duration-500 group-hover:scale-125"
                  />

                  {/* Complete, 100% Uncropped Media */}
                  {item.type === 'video' && (!item.thumbnail || item.thumbnail.includes('.mp4') || item.thumbnail.includes('.webm') || item.thumbnail === item.url) ? (
                    <video
                      src={resolveImageUrl(item.url)}
                      preload="metadata"
                      muted
                      playsInline
                      className={`relative z-0 max-h-full max-w-full ${imageFit === 'contain' ? 'object-contain' : 'w-full h-full object-cover object-center'} pointer-events-none drop-shadow-md`}
                    />
                  ) : (
                    <img
                      src={resolveImageUrl(item.type === "photo" ? (item.url || item.thumbnail) : (item.thumbnail || item.url), DEFAULT_SALON_PLACEHOLDER)}
                      alt={item.title}
                      className={`relative z-0 max-h-full max-w-full ${imageFit === 'contain' ? 'object-contain' : 'w-full h-full object-cover object-center'} transition-transform duration-300 group-hover:scale-102 drop-shadow-md`}
                      onError={(e) => handleImageError(e, DEFAULT_SALON_PLACEHOLDER)}
                    />
                  )}

                  {/* Quick View Full Indicator */}
                  <div className="absolute bottom-2.5 right-2.5 z-10 opacity-0 group-hover:opacity-100 transition-opacity bg-stone-900/85 hover:bg-stone-900 text-white px-2 py-1 rounded-lg backdrop-blur-xs shadow-md flex items-center gap-1 text-[11px] font-medium">
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>View Full</span>
                  </div>

                  {/* Top Badges (Clean, non-truncating layout) */}
                  <div className="absolute top-2.5 left-2.5 flex flex-wrap items-center gap-1.5 z-10 max-w-[75%]">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-stone-950/90 text-white shadow-xs">
                      {item.type}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-white/95 text-stone-900 shadow-xs line-clamp-1 max-w-[110px]">
                      {item.category}
                    </span>
                    {isTopSpotlight && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500 text-stone-950 flex items-center gap-1 shadow-md">
                        <Crown className="w-3 h-3 fill-stone-950" />
                        Top 4K
                      </span>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleFeatured(item._id, item.isFeatured);
                    }}
                    className={'absolute top-2.5 right-2.5 p-1.5 rounded-lg transition-all shadow-md cursor-pointer z-10 ' + (
                      item.isFeatured
                        ? 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                        : 'bg-stone-900/80 text-stone-300 hover:text-white hover:bg-stone-900'
                    )}
                    title={item.isFeatured ? 'Featured on Homepage (Click to toggle)' : 'Click to feature on Homepage'}
                  >
                    <Star className={'w-3.5 h-3.5 ' + (item.isFeatured ? 'fill-current' : '')} />
                  </button>
                </div>

                {/* Info & Admin Controls */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3 className="font-serif font-bold text-sm text-stone-900 line-clamp-1">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-[11px] text-stone-500 line-clamp-2 mt-0.5 font-light leading-relaxed">
                        {item.description}
                      </p>
                    )}
                  </div>

                  {/* 1-Click Top 4K Spotlight Hero Selector for Videos */}
                  {item.type === 'video' && (
                    <div className="pt-1">
                      {isTopSpotlight ? (
                        <div className="w-full py-2 px-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold flex items-center justify-between shadow-2xs">
                          <span className="flex items-center gap-1.5">
                            <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500 shrink-0" />
                            <span>Active Top 4K Hero</span>
                          </span>
                          <span className="text-[10px] bg-amber-200/90 text-amber-950 px-2 py-0.5 rounded-full font-mono font-bold">
                            #1 in Gallery
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetTop4kVideo(item._id, item.title)}
                          className="w-full py-2 px-3 rounded-xl bg-stone-100 hover:bg-amber-100 text-stone-700 hover:text-amber-950 border border-stone-200 hover:border-amber-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer group/btn"
                          title="Click to place this video as the 100% wide 4K hero at the top of the Gallery"
                        >
                          <Crown className="w-3.5 h-3.5 text-stone-400 group-hover/btn:text-amber-600 group-hover/btn:fill-amber-500 transition-colors" />
                          <span>Set as Top 4K Hero</span>
                        </button>
                      )}
                    </div>
                  )}

                  {item.type === 'photo' && (
                    <div className="pt-2">
                      {item.isHero ? (
                        <div className="w-full py-2 px-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-bold flex items-center justify-between shadow-2xs">
                          <span className="flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-rose-600 fill-rose-500 shrink-0" />
                            <span>Active Hero Cover</span>
                          </span>
                          <span className="text-[10px] bg-rose-200/90 text-rose-950 px-2 py-0.5 rounded-full font-mono font-bold">
                            Homepage
                          </span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSetHeroPhoto(item._id, item.title)}
                          className="w-full py-2 px-3 rounded-xl bg-stone-100 hover:bg-rose-50 text-stone-700 hover:text-rose-900 border border-stone-200 hover:border-rose-300 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer group/btn"
                          title="Place this photo as the Homepage Hero Cover Photo"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-stone-400 group-hover/btn:text-rose-600 transition-colors" />
                          <span>Set as Homepage Hero</span>
                        </button>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 text-[11px] text-stone-500">
                    <span className="font-mono">Order: {item.displayOrder || 0}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(item._id)}
                      className={'px-2 py-0.5 rounded-md font-semibold cursor-pointer ' + (
                        item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-stone-100 text-stone-500'
                      )}
                    >
                      {item.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </div>

                  <div className="flex items-center justify-end space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleOpenModal(item)}
                      className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors cursor-pointer"
                      title="Edit details"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item._id, item.title)}
                      className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      title="Delete asset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200 p-12 text-center max-w-md mx-auto space-y-3">
          <Layers className="w-10 h-10 text-stone-400 mx-auto" />
          <h3 className="font-serif font-bold text-stone-900 text-base">No Media Assets Found</h3>
          <p className="text-xs text-stone-500">No media matches the selected filters.</p>
        </div>
      )}

      {/* Upload / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-6">
            
            <div className="flex items-center justify-between pb-4 border-b border-stone-100">
              <h2 className="text-lg font-serif font-bold text-stone-900">
                {editingMedia ? 'Edit Media Showcase' : 'Upload New Media Asset'}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="text-stone-400 hover:text-stone-600 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Media Type Tabs */}
              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1.5">Asset Type</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'photo', category: 'Salon Interior' })}
                    className={'py-2 rounded-xl border font-semibold flex items-center justify-center gap-1.5 cursor-pointer ' + (
                      formData.type === 'photo'
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    )}
                  >
                    <Camera className="w-3.5 h-3.5" /> Photo Showcase
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, type: 'video', category: 'Salon Tour' })}
                    className={'py-2 rounded-xl border font-semibold flex items-center justify-center gap-1.5 cursor-pointer ' + (
                      formData.type === 'video'
                        ? 'bg-stone-900 text-white border-stone-900'
                        : 'border-stone-200 text-stone-600 hover:bg-stone-50'
                    )}
                  >
                    <Video className="w-3.5 h-3.5" /> Video Story / Reel
                  </button>
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">Title *</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Royal Rajasthani Bridal Makeover"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">Category *</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-stone-300 text-xs bg-white cursor-pointer"
                >
                  {(formData.type === 'photo' ? photoCategories : videoCategories).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              {/* Upload Section */}
              {formData.category === 'Before & After' ? (
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-4">
                  <span className="font-bold text-stone-800 uppercase tracking-wide block text-[11px]">
                    Before / After Transformation Photos
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <ImageUpload
                      value={formData.beforeUrl}
                      onChange={(url) =>
                        setFormData((prev) => ({
                          ...prev,
                          beforeUrl: url,
                          url: prev.url || url
                        }))
                      }
                      label="1. Before Transformation"
                      type="image"
                      accept="image/*"
                      aspectRatio="aspect-square"
                      helpText="Upload client before photo"
                    />
                    <ImageUpload
                      value={formData.afterUrl}
                      onChange={(url) =>
                        setFormData((prev) => ({
                          ...prev,
                          afterUrl: url,
                          url: prev.url || url
                        }))
                      }
                      label="2. After Transformation"
                      type="image"
                      accept="image/*"
                      aspectRatio="aspect-square"
                      helpText="Upload finished makeover photo"
                    />
                  </div>
                </div>
              ) : formData.type === 'video' ? (
                <div className="p-4 bg-stone-50 rounded-2xl border border-stone-200 space-y-4">
                  <span className="font-bold text-stone-800 uppercase tracking-wide block text-[11px]">
                    Video Reel & Custom Thumbnail Cover
                  </span>

                  <ImageUpload
                    value={formData.url}
                    onChange={(url) => setFormData((prev) => ({ ...prev, url }))}
                    label="1. Video File (MP4 / WEBM)"
                    type="video"
                    accept="video/*"
                    aspectRatio="aspect-video"
                    helpText="Upload MP4/WEBM reel or paste local path (e.g. /images/videos/...)"
                  />

                  <ImageUpload
                    value={formData.thumbnail && !formData.thumbnail.includes('.mp4') && !formData.thumbnail.includes('.webm') ? formData.thumbnail : ''}
                    onChange={(url) => setFormData((prev) => ({ ...prev, thumbnail: url }))}
                    label="2. Custom Video Thumbnail / Cover Poster Photo (Optional)"
                    type="image"
                    accept="image/*"
                    aspectRatio="aspect-video"
                    helpText="Choose a custom cover photo or leave empty to auto-use video's first frame"
                  />
                </div>
              ) : (
                <div>
                  <ImageUpload
                    value={formData.url}
                    onChange={(url) => setFormData((prev) => ({ ...prev, url, thumbnail: url }))}
                    label="Upload Showcase Photo"
                    type="image"
                    accept="image/*"
                    aspectRatio="aspect-video"
                    helpText="Upload PNG, JPG, WEBP photo (up to 25MB) or paste path (e.g. /images/bridal/...)"
                  />
                </div>
              )}

              {/* Description */}
              <div>
                <label className="block font-semibold uppercase text-stone-700 mb-1">Description</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Short caption or stylist notes..."
                  className="w-full p-2.5 rounded-xl border border-stone-300 text-xs"
                />
              </div>

              {/* Top 4K Spotlight & Featured Toggles for Video */}
              {formData.type === 'video' && (
                <div className="p-3.5 bg-amber-50/80 rounded-2xl border border-amber-200 space-y-2">
                  <label className="flex items-center space-x-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isTop4kSpotlight}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isTop4kSpotlight: e.target.checked,
                          isFeatured: e.target.checked ? true : formData.isFeatured,
                          displayOrder: e.target.checked ? 0 : formData.displayOrder
                        })
                      }
                      className="rounded border-amber-300 text-amber-600 focus:ring-amber-500 w-4 h-4"
                    />
                    <span className="font-bold text-amber-900 flex items-center gap-1.5">
                      <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
                      Set as Primary Top 4K Spotlight Video in Gallery
                    </span>
                  </label>
                  <p className="text-[11px] text-amber-800/80 pl-6">
                    This video will appear as the 100% wide 4K cinematic hero at the top of the Portfolio page.
                  </p>
                </div>
              )}

              {/* Homepage Hero Cover Toggle for Photos */}
              {formData.type === 'photo' && (
                <div className="p-3.5 bg-rose-50/80 rounded-2xl border border-rose-200 space-y-2">
                  <label className="flex items-center space-x-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isHeroPhoto}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isHeroPhoto: e.target.checked,
                          isFeatured: e.target.checked ? true : formData.isFeatured
                        })
                      }
                      className="rounded border-rose-300 text-rose-600 focus:ring-rose-500 w-4 h-4"
                    />
                    <span className="font-bold text-rose-900 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                      Set as Homepage Hero Cover Photo
                    </span>
                  </label>
                  <p className="text-[11px] text-rose-800/80 pl-6">
                    This photo will be displayed in the first screen hero section on the homepage.
                  </p>
                </div>
              )}

              {/* Duration & Display Order */}
              <div className="grid grid-cols-2 gap-3">
                {formData.type === 'video' && (
                  <div>
                    <label className="block font-semibold uppercase text-stone-700 mb-1">Duration (Seconds)</label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="45"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
                    />
                  </div>
                )}
                <div>
                  <label className="block font-semibold uppercase text-stone-700 mb-1">Display Order</label>
                  <input
                    type="number"
                    value={formData.displayOrder}
                    onChange={(e) => setFormData({ ...formData, displayOrder: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs"
                  />
                </div>
              </div>

              {/* Featured & Active Toggles */}
              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="rounded border-stone-300 text-stone-900 focus:ring-stone-500"
                  />
                  <span className="font-semibold text-stone-700">Feature on Homepage</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    className="rounded border-stone-300 text-stone-900 focus:ring-stone-500"
                  />
                  <span className="font-semibold text-stone-700">Active (Visible)</span>
                </label>
              </div>

              {/* Submit / Cancel Buttons */}
              <div className="pt-4 flex justify-end space-x-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-stone-300 text-stone-700 hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
                >
                  {isSaving ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-rose-300" />
                      Saving & Updating...
                    </span>
                  ) : (
                    editingMedia ? 'Save Changes' : 'Upload Asset'
                  )}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}


      {/* Full-Screen High-Resolution Lightbox Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-stone-950/95 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-in fade-in duration-200"
          onClick={() => setPreviewItem(null)}
        >
          {/* Top Bar with Title and Close */}
          <div
            className="w-full max-w-5xl flex items-center justify-between text-white shrink-0 py-2 border-b border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="min-w-0 flex-1 pr-4">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-600 text-white">
                  {previewItem.type}
                </span>
                <span className="text-xs text-stone-300 font-medium">
                  {previewItem.category}
                </span>
                {previewItem.isFeatured && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-400 text-stone-950 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-current" /> Featured
                  </span>
                )}
              </div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-white truncate mt-1">
                {previewItem.title}
              </h3>
            </div>
            <button
              onClick={() => setPreviewItem(null)}
              className="p-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white cursor-pointer transition-colors shrink-0"
              aria-label="Close preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Center Full-Res Media */}
          <div
            className="relative flex-1 w-full max-w-5xl my-4 flex items-center justify-center overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {previewItem.type === 'video' ? (
              <video
                src={resolveImageUrl(previewItem.url)}
                controls
                autoPlay
                className="max-h-[75vh] max-w-full rounded-2xl object-contain shadow-2xl"
              />
            ) : (
              <img
                src={resolveImageUrl(previewItem.url || previewItem.thumbnail, DEFAULT_SALON_PLACEHOLDER)}
                alt={previewItem.title}
                className="max-h-[75vh] max-w-full rounded-2xl object-contain shadow-2xl drop-shadow-2xl"
              />
            )}
          </div>

          {/* Bottom Caption & Actions */}
          <div
            className="w-full max-w-5xl flex flex-col sm:flex-row items-center justify-between gap-3 text-stone-300 text-xs shrink-0 pt-2 border-t border-white/10"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="line-clamp-2 max-w-2xl font-light text-center sm:text-left">
              {previewItem.description || 'Full-resolution uncropped asset preview from Enrich salon media library.'}
            </p>
            <div className="flex items-center gap-2">
              <a
                href={resolveImageUrl(previewItem.url || previewItem.thumbnail)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <span>Open Raw File</span>
              </a>
              <button
                onClick={() => setPreviewItem(null)}
                className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Edit Owner Story, Name & Headline */}
      {isOwnerEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-5 border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
                  <UserCheck className="w-4 h-4" />
                </div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  Edit Founder & About Me Section
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsOwnerEditModalOpen(false)}
                className="text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveOwnerDetails} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                  Headline / Main Title
                </label>
                <input
                  type="text"
                  required
                  value={ownerEditData.title}
                  onChange={(e) => setOwnerEditData({ ...ownerEditData, title: e.target.value })}
                  placeholder="e.g. Crafting Confidence, Redefining Elegance"
                  className="w-full p-3 rounded-xl border border-stone-300 text-xs sm:text-sm font-medium focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 uppercase tracking-wider mb-1.5">
                  Founder Story & Biography Description
                </label>
                <textarea
                  rows={6}
                  required
                  value={ownerEditData.description}
                  onChange={(e) => setOwnerEditData({ ...ownerEditData, description: e.target.value })}
                  placeholder="Write your story, cosmetology expertise, salon mission..."
                  className="w-full p-3 rounded-xl border border-stone-300 text-xs sm:text-sm leading-relaxed focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                />
                <p className="text-[11px] text-stone-500 mt-1">
                  Tip: Use line breaks to separate paragraphs on Home &amp; About.
                </p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-stone-100">
                <button
                  type="button"
                  onClick={() => setIsOwnerEditModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-stone-200 text-stone-600 text-xs font-semibold hover:bg-stone-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-md shadow-amber-900/15 cursor-pointer disabled:opacity-50"
                >
                  {isSaving ? 'Saving Changes...' : 'Save & Publish on Home & About'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
