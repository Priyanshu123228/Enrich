export const DEFAULT_COSMETIC_PLACEHOLDER = 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&auto=format&fit=crop&q=75';
export const DEFAULT_SALON_PLACEHOLDER = 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=75';
export const DEFAULT_AVATAR_PLACEHOLDER = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=75';

/**
 * Optimizes Cloudinary / Unsplash image URLs for faster mobile loading
 */
export const getOptimizedImageUrl = (url, { width = 600, quality = 75 } = {}) => {
  if (!url || typeof url !== 'string') return url;
  const cleanUrl = url.trim();

  if (cleanUrl.includes('res.cloudinary.com') && cleanUrl.includes('/image/upload/')) {
    if (!cleanUrl.includes('/f_auto') && !cleanUrl.includes('/q_auto')) {
      return cleanUrl.replace(
        '/image/upload/',
        `/image/upload/f_auto,q_auto:good,w_${width},c_limit/`
      );
    }
  }

  if (cleanUrl.includes('images.unsplash.com')) {
    let next = cleanUrl;
    next = next.includes('w=') ? next.replace(/w=\d+/, `w=${width}`) : `${next}${next.includes('?') ? '&' : '?'}w=${width}`;
    next = next.includes('q=') ? next.replace(/q=\d+/, `q=${quality}`) : `${next}&q=${quality}`;
    return next;
  }

  return cleanUrl;
};

/**
 * Derives a compressed poster image URL for any video object or URL.
 * Ensures mobile home & gallery pages never fetch video files or metadata before tap-to-play.
 */
export const getVideoPosterUrl = (video, fallback = DEFAULT_SALON_PLACEHOLDER, { width = 540 } = {}) => {
  if (!video) return getOptimizedImageUrl(fallback, { width });

  const isVideoFile = (str) => /\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i.test(str);
  const thumb = typeof video.thumbnail === 'string' ? video.thumbnail.trim() : '';
  const rawVideoUrl = typeof (video.url || video.videoUrl) === 'string'
    ? (video.url || video.videoUrl).trim()
    : '';

  // 1. Explicit image thumbnail (not a video file)
  if (thumb && !isVideoFile(thumb)) {
    return getOptimizedImageUrl(resolveImageUrl(thumb, fallback), { width });
  }

  // 2. Cloudinary video URL -> extract compressed JPG/WebP frame poster at 1s
  const cloudinaryVideo =
    (rawVideoUrl.includes('res.cloudinary.com') && rawVideoUrl.includes('/video/upload/'))
      ? rawVideoUrl
      : (thumb.includes('res.cloudinary.com') && thumb.includes('/video/upload/'))
        ? thumb
        : '';

  if (cloudinaryVideo) {
    const transformed = /\/video\/upload\/(?:[^/]+\/)?v\d+\//.test(cloudinaryVideo)
      ? cloudinaryVideo.replace(
          /\/video\/upload\/(?:[^/]+\/)?(v\d+\/)/,
          `/video/upload/so_1,f_auto,q_auto:good,w_${width},c_limit/$1`
        )
      : cloudinaryVideo.replace(
          '/video/upload/',
          `/video/upload/so_1,f_auto,q_auto:good,w_${width},c_limit/`
        );
    return transformed.replace(/\.(mp4|webm|mov|m4v|ogg)(\?.*)?$/i, '.jpg');
  }

  // 3. Safe compressed image fallback for local/untagged MP4s
  return getOptimizedImageUrl(fallback, { width });
};

/**
 * Universal Image & Video URL resolver
 * Handles Objects ({ url }), Strings, Cloudinary, local disk uploads (/uploads/),
 * local public assets (/images/), blob/data URLs, and ensures robust fallback.
 */
export const resolveImageUrl = (input, fallback = DEFAULT_SALON_PLACEHOLDER) => {
  if (!input) return fallback;

  let url = input;
  // If an object with .url or .secure_url was passed
  if (typeof input === 'object') {
    if (input.url) url = input.url;
    else if (input.secure_url) url = input.secure_url;
    else if (input.thumbnail) url = input.thumbnail;
    else if (Array.isArray(input) && input.length > 0) {
      return resolveImageUrl(input[0], fallback);
    } else {
      return fallback;
    }
  }

  if (typeof url !== 'string' || !url.trim()) return fallback;
  const cleanUrl = url.trim();

  // 1. Data URLs and Blob Object URLs (instant upload previews)
  if (cleanUrl.startsWith('blob:') || cleanUrl.startsWith('data:')) return cleanUrl;

  // 2. Local public static assets (/images/..., /favicon..., /hero...)
  if (cleanUrl.startsWith('/images') || cleanUrl.startsWith('/favicon') || cleanUrl.startsWith('/hero')) {
    return cleanUrl;
  }

  // 3. Extract configured server host or dynamically use LAN IP on mobile devices
  const apiBase = (() => {
    if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) {
      return import.meta.env.VITE_API_BASE_URL;
    }
    if (typeof window !== 'undefined') {
      const host = window.location?.hostname || '';
      const isLocalOrLan =
        host === 'localhost' ||
        host === '127.0.0.1' ||
        host.startsWith('192.168.') ||
        host.startsWith('10.');
      if (isLocalOrLan) {
        return `${window.location.protocol}//${host}:5000/api/v1`;
      }
      return 'https://enrich-ffzg.onrender.com/api/v1';
    }
    return 'http://localhost:5000/api/v1';
  })();
  const serverHost = apiBase.replace(/\/api\/v1\/?$/, '').replace(/\/+$/, '') || 'http://localhost:5000';

  // 4. Full HTTP / HTTPS URLs
  if (cleanUrl.startsWith('http://') || cleanUrl.startsWith('https://')) {
    if (cleanUrl.includes('localhost:5000') && serverHost && !serverHost.includes('localhost:5000')) {
      return cleanUrl.replace('http://localhost:5000', serverHost);
    }
    // Replace known dead Unsplash stock photo IDs stored in legacy DB records
    if (cleanUrl.includes('photo-1512290900672-1f4a434b971a') || cleanUrl.includes('photo-1512290900672-1f5be6f9e0eb')) {
      return fallback;
    }
    return cleanUrl;
  }

  // 5. Local backend uploads (/uploads/file_... or uploads/file_...)
  if (cleanUrl.startsWith('/uploads') || cleanUrl.startsWith('uploads/')) {
    const cleanPath = cleanUrl.startsWith('/') ? cleanUrl : '/' + cleanUrl;
    return serverHost + cleanPath;
  }

  // 6. If it's a relative path starting with /
  if (cleanUrl.startsWith('/')) {
    return cleanUrl;
  }

  return cleanUrl;
};

export const handleImageError = (event, fallback = DEFAULT_SALON_PLACEHOLDER) => {
  if (event?.target) {
    event.target.onerror = null;
    event.target.src = fallback;
  }
};
