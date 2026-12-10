import { useState } from 'react';
import {
  AlertCircle,
  Car,
  CheckCircle2,
  Clock,
  Compass,
  Loader2,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Send,
  ShieldCheck,
  Sparkles,
  Users
} from 'lucide-react';
import { inquiryService } from '../services/inquiry.service';
import { SALON_CONFIG } from '../config/salonConfig';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { trackContactAction } from '../utils/analytics';
import SEO from '../components/common/SEO';

function WhatsAppIcon({ className = 'w-5 h-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.971.53 1.77.813 2.796.813h.005c3.179 0 5.767-2.587 5.768-5.766.001-3.187-2.575-5.77-5.773-5.771zm3.392 8.244c-.144.405-.837.774-1.17.824-.312.045-.693.075-2.09-.493-1.637-.665-2.73-2.317-2.813-2.427-.082-.11-1.002-1.332-1.002-2.54 0-1.209.636-1.803.86-2.048.225-.246.491-.307.655-.307.164 0 .328.003.47.01.15.008.351-.057.55.421.205.492.697 1.701.758 1.824.061.123.102.266.02.43-.082.163-.123.266-.246.409-.123.143-.258.32-.369.43-.123.122-.251.255-.108.5.144.246.638 1.053 1.37 1.705.942.84 1.737 1.1 1.983 1.223.246.123.389.102.533-.061.143-.164.614-.716.778-.962.164-.246.327-.205.55-.123.224.082 1.413.666 1.659.789.245.123.409.184.47.287.062.102.062.593-.082.998zM12 2C6.477 2 2 6.477 2 12c0 1.891.526 3.66 1.438 5.168L2 22l4.98-1.306A9.957 9.957 0 0012 22c5.523 0 10-4.477 10-10S17.523 2 12 2z" />
    </svg>
  );
}

const QUICK_TOPICS = [
  'Bridal Makeup Packages',
  'Facial & Skin Care',
  'Hair Styling & Spa',
  'Cosmetics & Care Guide'
];

const COMFORT_HIGHLIGHTS = [
  { icon: Users, label: 'All-Female Team', detail: 'Comfortable ladies-only studio' },
  { icon: Sparkles, label: 'Private AC Suite', detail: 'Dedicated bridal dressing room' },
  { icon: ShieldCheck, label: 'Sanitized Kits', detail: 'Fresh single-use disposables' },
  { icon: Clock, label: 'Open Daily', detail: SALON_CONFIG.hours.weekday }
];

export default function Contact() {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedData, setSubmittedData] = useState(null);
  const [formStartTime, setFormStartTime] = useState(() => Date.now());

  const [formData, setFormData] = useState({
    name: null,
    email: null,
    phone: null,
    message: '',
    hp_website: '' // Anti-bot honeypot
  });

  const resolvedName = formData.name ?? (isAuthenticated && user?.name ? user.name : '');
  const resolvedEmail = formData.email ?? (isAuthenticated && user?.email ? user.email : '');
  const resolvedPhone = formData.phone ?? (isAuthenticated && user?.phone ? user.phone : '');

  const validateForm = () => {
    const errors = {};

    if (!resolvedName.trim()) {
      errors.name = 'Please enter your name.';
    }

    const cleanPhone = resolvedPhone.replace(/\D/g, '');
    if (!cleanPhone) {
      errors.phone = 'Please enter your 10-digit mobile number.';
    } else if (cleanPhone.length < 10) {
      errors.phone = 'Mobile number must be at least 10 digits.';
    }

    if (resolvedEmail.trim()) {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(resolvedEmail.trim())) {
        errors.email = 'Please enter a valid email address.';
      }
    }

    if (!formData.message.trim()) {
      errors.message = 'Please write your message or question.';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!validateForm()) {
      return;
    }

    const timeSpentMs = Date.now() - formStartTime;
    if (timeSpentMs < 1000 && !formData.hp_website) {
      await new Promise((r) => setTimeout(r, 600));
    }

    if (formData.hp_website) {
      setFormSubmitted(true);
      return;
    }

    setIsSubmitting(true);

    try {
      const customerEmail = resolvedEmail.trim()
        ? resolvedEmail.trim().toLowerCase()
        : `guest_${resolvedPhone.replace(/\D/g, '') || Date.now()}@enrichparlour.local`;

      const payload = {
        name: resolvedName.trim(),
        email: customerEmail,
        phone: resolvedPhone.trim(),
        message: formData.message.trim(),
        hp_website: formData.hp_website
      };

      const res = await inquiryService.createInquiry(payload);

      if (res && res.success !== false) {
        setSubmittedData({
          name: resolvedName.trim(),
          email: resolvedEmail.trim(),
          phone: resolvedPhone.trim(),
          message: formData.message.trim()
        });
        setFormSubmitted(true);
        toast.success('Inquiry received! Our team will reach out shortly.');
        trackContactAction('contact_form_success');
      } else {
        const err = res?.message || 'Could not send message. Please call or WhatsApp us directly.';
        setErrorMessage(err);
        toast.error(err);
      }
    } catch (err) {
      const errTxt =
        err?.response?.data?.message ||
        err?.message ||
        'Could not send message. Please reach out via WhatsApp or phone.';
      setErrorMessage(errTxt);
      toast.error(errTxt);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openWhatsAppWithTopic = (topic) => {
    trackContactAction('whatsapp');
    const msg = `Hi Enrich Salon! I would like to inquire about ${topic}.`;
    const url = `https://wa.me/919667900313?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="min-h-screen bg-[#F8F4ED] text-[#1C1917] font-sans">
      <SEO
        title="Contact & Visit Us | Enrich Ladies Beauty Parlor Sikar"
        description="Visit Enrich Ladies Beauty Parlor & Cosmetics at First Floor, Sharda Heights, near Ramlila Maidan, Chandpol, Sikar. Call +91 96679 00313 or message on WhatsApp."
        url="/contact"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 space-y-10 sm:space-y-14">
        {/* 1. Editorial Page Header */}
        <header className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-xs font-bold tracking-widest text-[#900C3F] uppercase block">
            Contact &amp; Visit Us
          </span>
          <h1 className="text-[30px] sm:text-4xl lg:text-5xl font-serif font-bold text-[#1C1917] tracking-tight leading-tight">
            Connect With <span className="font-normal italic text-[#900C3F]">Enrich Sikar</span>
          </h1>
          <p className="text-xs sm:text-base text-stone-600 leading-relaxed">
            Reach our desk directly on WhatsApp or phone, visit us at Sharda Heights in Chandpol, or leave an inquiry below.
          </p>
        </header>

        {/* 2. Three Primary Contact Cards (WhatsApp, Call, Direct Directions) */}
        <section aria-label="Direct Contact Options" className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
          {/* Card 1: WhatsApp Concierge */}
          <div className="bg-white rounded-2xl border border-[#C6A76A]/35 p-6 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-emerald-600/10 text-emerald-700 flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-5 h-5" />
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                  Quick Reply
                </span>
              </div>

              <div>
                <h2 className="text-lg font-serif font-bold text-[#1C1917]">
                  Chat on WhatsApp
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                  Share reference looks, ask about bridal trials, or confirm your visit directly in chat.
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">
                  Quick Inquiry Topics
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_TOPICS.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => openWhatsAppWithTopic(topic)}
                      className="min-h-[34px] text-xs font-medium px-2.5 py-1 rounded-lg bg-[#F8F4ED] hover:bg-emerald-50 text-[#1C1917] hover:text-emerald-800 border border-[#C6A76A]/35 hover:border-emerald-300 transition-colors cursor-pointer text-left"
                    >
                      + {topic}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <a
              href="https://wa.me/919667900313?text=Hi%20Enrich%20Salon,%20I%20would%20like%20to%20book%20an%20appointment."
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackContactAction('whatsapp')}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-xs transition-colors"
            >
              <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
              <span>Start WhatsApp Chat</span>
            </a>
          </div>

          {/* Card 2: Direct Call & Email */}
          <div className="bg-white rounded-2xl border border-[#C6A76A]/35 p-6 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-[#900C3F]/10 text-[#900C3F] flex items-center justify-center shrink-0">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F8F4ED] text-[#900C3F] border border-[#C6A76A]/40">
                  Open All 7 Days
                </span>
              </div>

              <div>
                <h2 className="text-lg font-serif font-bold text-[#1C1917]">
                  Call Parlour Desk
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                  Speak directly with our salon team between {SALON_CONFIG.hours.weekday}.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8F4ED] border border-[#C6A76A]/30 space-y-2 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-[#1C1917] font-semibold">
                  <Phone className="w-4 h-4 text-[#900C3F] shrink-0" />
                  <span>{SALON_CONFIG.contact.phoneFormatted}</span>
                </div>
                <a
                  href={SALON_CONFIG.contact.emailMailto}
                  className="flex items-center gap-2 text-stone-600 hover:text-[#900C3F] break-all transition-colors"
                >
                  <Mail className="w-4 h-4 text-[#900C3F] shrink-0" />
                  <span>{SALON_CONFIG.contact.email}</span>
                </a>
              </div>
            </div>

            <a
              href={SALON_CONFIG.contact.phoneTel}
              onClick={() => trackContactAction('phone')}
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#900C3F] hover:bg-[#750932] text-white font-bold text-sm shadow-xs transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" />
              <span>Call {SALON_CONFIG.contact.phone}</span>
            </a>
          </div>

          {/* Card 3: Direct Address & Google Maps */}
          <div className="bg-white rounded-2xl border border-[#C6A76A]/35 p-6 shadow-xs flex flex-col justify-between space-y-5">
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-[#900C3F]/10 text-[#900C3F] flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#F8F4ED] text-[#1C1917] border border-[#C6A76A]/40">
                  Chandpol, Sikar
                </span>
              </div>

              <div>
                <h2 className="text-lg font-serif font-bold text-[#1C1917]">
                  Visit Our Parlour
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">
                  First Floor, Sharda Heights — easily reachable near Ramlila Maidan.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F8F4ED] border border-[#C6A76A]/30 space-y-1.5 text-xs sm:text-sm text-stone-700">
                <p className="font-semibold text-[#1C1917] leading-relaxed">
                  {SALON_CONFIG.contact.address}
                </p>
                <p className="text-xs text-stone-600 flex items-start gap-1.5 pt-0.5">
                  <Car className="w-3.5 h-3.5 text-[#900C3F] shrink-0 mt-0.5" />
                  <span>{SALON_CONFIG.location.parkingHint}</span>
                </p>
              </div>
            </div>

            <a
              href={SALON_CONFIG.location?.googleMapsUrl || SALON_CONFIG.contact.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white hover:bg-stone-50 text-[#1C1917] font-semibold text-sm border border-[#C6A76A]/50 shadow-2xs transition-colors"
            >
              <Compass className="w-4 h-4 text-[#900C3F] shrink-0" />
              <span>Get Directions</span>
            </a>
          </div>
        </section>

        {/* 3. Map Location & Written Inquiry Form Split */}
        <section aria-label="Salon Map and Inquiry Form" className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column: Direct Address Map + Salon Comfort Standards */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-[#C6A76A]/30 overflow-hidden shadow-xs">
            <div className="h-[260px] sm:h-[300px] bg-stone-100 border-b border-stone-200/80">
              <iframe
                title="Enrich Ladies Beauty Parlor & Cosmetics — First Floor, Sharda Heights, Chandpol, Sikar Map"
                src={SALON_CONFIG.location.mapEmbedUrl}
                className="w-full h-full border-0"
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="p-5 sm:p-6 space-y-4">
              <div>
                <span className="text-[11px] font-bold tracking-widest uppercase text-[#900C3F] block">
                  Salon Standards
                </span>
                <h2 className="text-lg font-serif font-bold text-[#1C1917] mt-0.5">
                  Designed for Your Comfort
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {COMFORT_HIGHLIGHTS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="p-3 rounded-xl bg-[#F8F4ED] border border-[#C6A76A]/25 space-y-1"
                    >
                      <Icon className="w-4 h-4 text-[#900C3F]" />
                      <p className="text-xs font-bold text-[#1C1917]">{item.label}</p>
                      <p className="text-[11px] text-stone-600 leading-snug">{item.detail}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Written Inquiry Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-[#C6A76A]/30 p-6 sm:p-8 space-y-6 shadow-xs">
            <div className="border-b border-stone-200/70 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold tracking-widest uppercase text-[#900C3F] block">
                  Written Inquiry
                </span>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#1C1917] mt-0.5">
                  Send Us a Message
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-1">
                  Prefer a callback? Leave your phone number and message below.
                </p>
              </div>

              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F8F4ED] text-stone-700 border border-[#C6A76A]/40 shrink-0 self-start sm:self-center">
                Email Optional
              </span>
            </div>

            {formSubmitted ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg sm:text-xl font-serif font-bold text-[#1C1917]">
                    Thank You{submittedData?.name ? `, ${submittedData.name}` : ''}!
                  </h3>
                  <p className="text-xs sm:text-sm text-stone-600 max-w-md mx-auto leading-relaxed">
                    Your inquiry has been received by our salon desk. We will contact you on{' '}
                    <strong>{submittedData?.phone}</strong> shortly.
                  </p>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
                  <a
                    href={`https://wa.me/919667900313?text=${encodeURIComponent(
                      `Hi Enrich Salon! I just submitted an inquiry (${submittedData?.name || ''}). Please check.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm shadow-xs inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                    <span>Message on WhatsApp Too</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setFormSubmitted(false);
                      setFormStartTime(Date.now());
                      setFormData({ name: '', email: '', phone: '', message: '', hp_website: '' });
                    }}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl border border-[#C6A76A]/50 text-[#1C1917] hover:bg-stone-50 font-semibold text-xs sm:text-sm cursor-pointer transition-colors"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                {/* Anti-Bot Honeypot */}
                <div style={{ display: 'none', position: 'absolute', left: '-9999px' }} aria-hidden="true">
                  <label htmlFor="hp_website">Leave this field blank</label>
                  <input
                    type="text"
                    id="hp_website"
                    name="hp_website"
                    value={formData.hp_website}
                    onChange={handleChange}
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>

                {errorMessage && (
                  <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 text-[#900C3F]" />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="contact-name" className="text-xs font-bold text-[#1C1917] block">
                      Full Name <span className="text-[#900C3F]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      name="name"
                      placeholder="Your name"
                      value={resolvedName}
                      onChange={handleChange}
                      className={`min-h-[44px] w-full px-4 py-2.5 rounded-xl border text-sm text-[#1C1917] bg-[#F8F4ED]/60 focus:bg-white focus:outline-none transition-all ${
                        formErrors.name
                          ? 'border-rose-400 focus:ring-1 focus:ring-rose-400'
                          : 'border-stone-200 focus:border-[#900C3F]'
                      }`}
                    />
                    {formErrors.name && (
                      <p className="text-xs font-medium text-[#900C3F]">{formErrors.name}</p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="contact-phone" className="text-xs font-bold text-[#1C1917] block">
                      Mobile Number <span className="text-[#900C3F]">*</span>
                    </label>
                    <input
                      id="contact-phone"
                      type="tel"
                      name="phone"
                      placeholder="e.g. 98765 43210"
                      value={resolvedPhone}
                      onChange={handleChange}
                      className={`min-h-[44px] w-full px-4 py-2.5 rounded-xl border text-sm text-[#1C1917] bg-[#F8F4ED]/60 focus:bg-white focus:outline-none transition-all ${
                        formErrors.phone
                          ? 'border-rose-400 focus:ring-1 focus:ring-rose-400'
                          : 'border-stone-200 focus:border-[#900C3F]'
                      }`}
                    />
                    {formErrors.phone && (
                      <p className="text-xs font-medium text-[#900C3F]">{formErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="text-xs font-bold text-[#1C1917] flex items-center justify-between">
                    <span>Email Address</span>
                    <span className="text-xs text-stone-500 font-normal">Optional</span>
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    placeholder="name@example.com"
                    value={resolvedEmail}
                    onChange={handleChange}
                    className={`min-h-[44px] w-full px-4 py-2.5 rounded-xl border text-sm text-[#1C1917] bg-[#F8F4ED]/60 focus:bg-white focus:outline-none transition-all ${
                      formErrors.email
                        ? 'border-rose-400 focus:ring-1 focus:ring-rose-400'
                        : 'border-stone-200 focus:border-[#900C3F]'
                    }`}
                  />
                  {formErrors.email && (
                    <p className="text-xs font-medium text-[#900C3F]">{formErrors.email}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-message" className="text-xs font-bold text-[#1C1917] block">
                    Your Message <span className="text-[#900C3F]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    placeholder="Ask about bridal bookings, facials, hairstyling, or cosmetics..."
                    value={formData.message}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 rounded-xl border text-sm text-[#1C1917] bg-[#F8F4ED]/60 focus:bg-white focus:outline-none transition-all resize-none ${
                      formErrors.message
                        ? 'border-rose-400 focus:ring-1 focus:ring-rose-400'
                        : 'border-stone-200 focus:border-[#900C3F]'
                    }`}
                  />
                  {formErrors.message && (
                    <p className="text-xs font-medium text-[#900C3F]">{formErrors.message}</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[48px] w-full py-3 px-6 rounded-xl bg-[#900C3F] hover:bg-[#750932] text-white font-bold text-sm shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Sending Inquiry...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
