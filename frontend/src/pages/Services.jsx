import SEO from '../components/common/SEO';
import { useState, useEffect } from 'react';
import { serviceService } from '../services/service.service';
import ServiceCard from '../components/services/ServiceCard';
import { SALON_CONFIG } from '../config/salonConfig';
import { Search, Phone, MessageCircle } from 'lucide-react';

export default function Services() {
  const [services, setServices] = useState(() => SALON_CONFIG.defaultServices || []);
  const [categories, setCategories] = useState([
    { name: 'All', count: SALON_CONFIG.defaultServices?.length || 0 },
    { name: 'Bridal', count: 0 },
    { name: 'Makeup', count: 0 },
    { name: 'Hair', count: 0 },
    { name: 'Skin', count: 0 },
    { name: 'Waxing', count: 0 },
    { name: 'Nails', count: 0 },
    { name: 'Spa', count: 0 }
  ]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Fetch Categories
  const fetchCategories = async () => {
    try {
      const res = await serviceService.getCategories();
      if (res?.data) {
        const totalCount = res.data.reduce((sum, item) => sum + item.count, 0);
        setCategories([{ name: 'All', count: totalCount }, ...res.data]);
      }
    } catch (err) {
      console.error('Failed to load categories:', err.message);
    }
  };

  // Fetch Services with query parameters
  const fetchServices = async () => {
    const params = {
      category: selectedCategory === 'All' ? undefined : selectedCategory,
      search: searchQuery.trim() || undefined
    };

    try {
      const res = await serviceService.getServices(params);
      const apiServices = res?.data?.services || [];
      
      // Combine API services with master defaultServices so all requested treatments always show
      const existingNames = new Set(apiServices.map(s => (s.name || '').toLowerCase().trim()));
      const fallbackFiltered = (SALON_CONFIG.defaultServices || []).filter(s => {
        const matchesCategory = !params.category || s.category.toLowerCase() === params.category.toLowerCase();
        const matchesSearch = !params.search || 
          s.name.toLowerCase().includes(params.search.toLowerCase()) || 
          (s.description || '').toLowerCase().includes(params.search.toLowerCase());
        const notInApi = !existingNames.has(s.name.toLowerCase().trim());
        return matchesCategory && matchesSearch && notInApi;
      });

      const combined = [...apiServices, ...fallbackFiltered];
      setServices(combined);
    } catch {
      // Graceful offline fallback
      const fallback = (SALON_CONFIG.defaultServices || []).filter(s => {
        const matchesCat = !params.category || s.category.toLowerCase() === params.category.toLowerCase();
        const matchesQuery = !params.search ||
          s.name.toLowerCase().includes(params.search.toLowerCase()) ||
          (s.description || '').toLowerCase().includes(params.search.toLowerCase());
        return matchesCat && matchesQuery;
      });
      setServices(fallback);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      fetchServices();
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [selectedCategory, searchQuery]);

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-6 sm:space-y-8">
      <SEO
        title="Beauty & Salon Services Menu | Enrich Ladies Beauty Parlor Sikar"
        description="Browse hair styling, keratin treatment, hydrafacial, skin brightening, waxing, manicure, and bridal makeup services in Sikar with typical durations and 1-tap WhatsApp booking."
        url="/services"
      />

      {/* Simplified, Short Header with 1-Tap Direct Help */}
      <div className="text-center max-w-xl mx-auto space-y-2 pt-2">
        <h1 className="text-2xl sm:text-4xl font-serif font-bold text-[#1C1917] tracking-tight">
          Beauty &amp; Salon Services
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Explore our treatments and typical durations. Tap <strong>Book Now</strong> on any service to confirm your visit directly on WhatsApp.
        </p>

        {/* 1-Tap Quick Action Row */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          <a
            href={`https://wa.me/919667900313?text=${encodeURIComponent('Hi Enrich Salon! I would like to inquire about treatment details and appointment availability.\nPreferred Date: [Enter Date]')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-2xs transition-all active:scale-95"
          >
            <MessageCircle className="w-3.5 h-3.5 fill-current" />
            <span>Inquire on WhatsApp</span>
          </a>

          <a
            href="tel:+919667900313"
            className="min-h-[44px] inline-flex items-center gap-1.5 py-2 px-4 rounded-xl bg-[#900C3F] hover:bg-[#750932] text-white font-bold text-xs shadow-2xs transition-all active:scale-95"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Call: 96679 00313</span>
          </a>
        </div>
      </div>

      {/* Compact Search & Category Filter */}
      <div className="space-y-3">
        {/* Search Input */}
        <div className="relative max-w-md mx-auto">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-stone-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search hair, facial, bridal, nails, waxing..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-stone-200 bg-white focus:outline-none focus:border-rose-700 text-xs sm:text-sm shadow-2xs"
          />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none justify-start sm:justify-center">
          {categories.map((cat) => (
            <button
              key={cat.name}
              type="button"
              onClick={() => setSelectedCategory(cat.name)}
              className={`min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                selectedCategory === cat.name
                  ? 'bg-[#900C3F] text-white shadow-xs font-bold'
                  : 'bg-white text-[#1C1917] hover:bg-stone-50 border border-[#C6A76A]/40'
              }`}
            >
              <span>{cat.name}</span>
              {cat.count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    selectedCategory === cat.name
                      ? 'bg-white/20 text-white'
                      : 'bg-stone-100 text-stone-600'
                  }`}
                >
                  {cat.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Services Grid */}
      {services.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {services.map((service) => (
            <ServiceCard key={service._id} service={service} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-3xl border border-[#C6A76A]/30 p-8 space-y-4 max-w-md mx-auto">
          <p className="text-xs sm:text-sm text-stone-600">
            No matching service found. Chat with us directly on WhatsApp to ask about any treatment.
          </p>
          <a
            href="https://wa.me/919667900313?text=Hi%20Enrich%20Salon!%20I%20would%20like%20to%20inquire%20about%20booking%20a%20service."
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs"
          >
            <MessageCircle className="w-4 h-4 fill-current" />
            <span>Chat on WhatsApp Directly</span>
          </a>
        </div>
      )}

    </div>
  );
}
