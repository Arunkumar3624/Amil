import React, { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  Menu,
  X,
  MapPin,
  ArrowUpRight,
  Phone,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import {
  HOTEL_CONTACT,
  INITIAL_ROOMS,
  type FacilityWizardItem,
  loadStoredRooms,
  saveStoredRooms,
} from './data/hotelData';
import type { BookingDraft, Room } from './types/room';
import { HotelAmilLogo } from './components/HotelAmilLogo';
import { HotelAmilIntro } from './components/HotelAmilIntro';
import { AdminTourManager } from './components/AdminTourManager';
import { BookingModal, addDaysISO } from './components/BookingModal';
import { LocationsRoadMap } from './components/LocationsRoadMap';
import { FacilitiesWizard } from './components/FacilitiesWizard';
import { SaffronDiningWizard } from './components/SaffronDiningWizard';
import { ExploreCollageSection } from './components/ExploreCollageSection';
import { FAQSection } from './components/FAQSection';

const RoomVirtualTour = lazy(() =>
  import('./components/virtual-tour/RoomVirtualTour').then((module) => ({
    default: module.RoomVirtualTour,
  }))
);

interface LightboxState {
  roomName: string;
  photos: { url: string; caption: string }[];
  index: number;
}

function formatISO(d: Date) {
  return d.toISOString().split('T')[0];
}

function shouldShowInitialIntro(): boolean {
  if (typeof window === 'undefined') return false;
  return !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [tourRoomId, setTourRoomId] = useState<string | null>(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [bookingDraft, setBookingDraft] = useState<BookingDraft | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState | null>(null);

  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const [checkIn, setCheckIn] = useState(formatISO(today));
  const [checkOut, setCheckOut] = useState(formatISO(tomorrow));
  const [selectedRoomId, setSelectedRoomId] = useState('deluxe-balcony');
  const [guests, setGuests] = useState('2 Adults');

  const lightboxCloseRef = useRef<HTMLButtonElement>(null);
  const lightboxOpenerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setShowIntro(shouldShowInitialIntro());
    setRooms(loadStoredRooms());
  }, []);

  const dismissIntro = () => {
    setShowIntro(false);
  };

  useEffect(() => {
    if (!lightbox) {
      if (lightboxOpenerRef.current) {
        lightboxOpenerRef.current.focus();
        lightboxOpenerRef.current = null;
      }
      return;
    }
    lightboxOpenerRef.current = (document.activeElement as HTMLElement) ?? null;
    requestAnimationFrame(() => lightboxCloseRef.current?.focus());

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightbox(null);
      } else if (e.key === 'ArrowRight') {
        setLightbox((prev) =>
          prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null
        );
      } else if (e.key === 'ArrowLeft') {
        setLightbox((prev) =>
          prev
            ? { ...prev, index: (prev.index - 1 + prev.photos.length) % prev.photos.length }
            : null
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('.reveal-sheet'));
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('reveal-enabled');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );

    els.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove('reveal-enabled');
    };
  }, [rooms]);

  const handleUpdateRooms = (nextRooms: Room[]) => {
    setRooms(nextRooms);
    saveStoredRooms(nextRooms);
  };

  const openBookingForRoom = (room: Room) => {
    setTourRoomId(null);
    setBookingDraft({
      roomId: room.id,
      roomName: room.name,
      pricePerNight: room.pricePerNight,
      checkIn,
      checkOut,
      guests,
    });
  };

  const handleQuickBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const safeOut = checkOut > checkIn ? checkOut : addDaysISO(checkIn, 1);
    if (safeOut !== checkOut) {
      setCheckOut(safeOut);
    }
    const room = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0];
    setTourRoomId(null);
    setBookingDraft({
      roomId: room.id,
      roomName: room.name,
      pricePerNight: room.pricePerNight,
      checkIn,
      checkOut: safeOut,
      guests,
    });
  };

  const handleFacilityAction = (facility: FacilityWizardItem) => {
    if (facility.actionType === 'banquet') {
      setBookingDraft({
        roomId: 'banquet-hall',
        roomName: 'Amil Banquet & Meeting Hall',
        pricePerNight: 0,
        checkIn,
        checkOut,
        guests: '50–60+ Guests',
      });
      return;
    }
    const targetId =
      facility.actionType === 'dining'
        ? '#dining'
        : facility.actionType === 'roadmap'
        ? '#explore'
        : '#suites';
    document.querySelector(targetId)?.scrollIntoView({ behavior: 'smooth' });
  };

  const activeTourRoom = rooms.find((r) => r.id === tourRoomId) ?? null;

  return (
    <>
      <HotelAmilIntro visible={showIntro} onComplete={dismissIntro} />
      <a className="skip-link" href="#main-content">Skip to main content</a>

      {/* Header Navigation */}
      <header className={`site-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="container nav-inner">
          <div className="nav-brand-group">
            <a href="#hero" className="brand-lockup" aria-label="Hotel Amil Home">
              <HotelAmilLogo variant="compact" tone="gold" className="brand-header-svg" />
            </a>
            <div className="nav-loc-chip hide-md">
              <MapPin size={12} />
              <span>Rajapalayam · NH-744</span>
            </div>
          </div>

          <nav
            id="primary-nav"
            className={`nav-links nav-links-pill ${mobileNavOpen ? 'open' : ''}`}
            aria-label="Primary Navigation"
          >
            <div className="mobile-nav-head">
              <span>Quick Menu</span>
              <span className="num">NH-744 · 24 Hr Desk</span>
            </div>

            <a href="#facilities" onClick={() => setMobileNavOpen(false)}>
              <span>Facilities</span>
              <ChevronRight size={16} className="mobile-nav-chevron" aria-hidden="true" />
            </a>
            <a href="#suites" onClick={() => setMobileNavOpen(false)}>
              <span>Rooms</span>
              <ChevronRight size={16} className="mobile-nav-chevron" aria-hidden="true" />
            </a>
            <a href="#dining" onClick={() => setMobileNavOpen(false)}>
              <span>Dining &amp; Bar</span>
              <ChevronRight size={16} className="mobile-nav-chevron" aria-hidden="true" />
            </a>
            <a href="#explore" onClick={() => setMobileNavOpen(false)}>
              <span>Road Map</span>
              <ChevronRight size={16} className="mobile-nav-chevron" aria-hidden="true" />
            </a>
            <a href="#destinations" onClick={() => setMobileNavOpen(false)}>
              <span>Hotspots</span>
              <ChevronRight size={16} className="mobile-nav-chevron" aria-hidden="true" />
            </a>

            <div className="mobile-nav-footer">
              <p className="mobile-nav-address">
                <MapPin size={13} aria-hidden="true" />
                <span>259-A Madurai – Tenkasi Main Rd, Rajapalayam</span>
              </p>
              <div className="mobile-nav-ctas mobile-nav-ctas-single">
                <a
                  href={`tel:${HOTEL_CONTACT.phoneDesk.replace(/\s+/g, '')}`}
                  className="btn-outline btn-sm"
                  onClick={() => setMobileNavOpen(false)}
                >
                  <Phone size={14} />
                  <span>Call Front Desk</span>
                </a>
              </div>
            </div>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className={`mobile-menu-btn ${mobileNavOpen ? 'is-open' : ''}`}
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label={mobileNavOpen ? 'Close Menu' : 'Open Menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="primary-nav"
            >
              {mobileNavOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </header>

      {mobileNavOpen && (
        <div
          className="mobile-nav-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Hero with Layered Photography */}
      <main id="main-content">
      <section id="hero" className="hero">
        <div className="hero-bg-art" aria-hidden="true">
          <div className="hero-glow hero-glow-1" />
          <div className="hero-glow hero-glow-2" />
        </div>

        <div className="container hero-stage">
          <div className="hero-copy">
            <span className="eyebrow">Rajapalayam · NH-744 Madurai–Tenkasi Road</span>
            <h1>
              Hotel Amil in<br />
              <em>Rajapalayam</em>
            </h1>
            <p className="hero-lead">
              A 3-star hotel on <strong>NH-744 in Rajapalayam, Virudhunagar District</strong>, with air-conditioned rooms, an outdoor pool, Saffron Restaurant, Amil Bakery, Kings Bar, and banquet facilities.
            </p>
            <div className="hero-cta-row">
              <button
                type="button"
                className="btn-gold"
                onClick={() => {
                  const room = rooms.find((r) => r.id === selectedRoomId) ?? rooms[0];
                  openBookingForRoom(room);
                }}
              >
                Book Stay
              </button>
            </div>
          </div>

          <div className="hero-visual-stack">
            <div className="hero-photo-primary">
              <img
                src="/images/lifestyle/suite-flagship.jpg"
                alt="Hotel Amil Rajapalayam Air-Conditioned Wooden Room"
              />
            </div>
            <div className="hero-photo-overlap">
              <img
                src="/images/lifestyle/pool-twilight.jpg"
                alt="Hotel Amil Outdoor Pool at Twilight"
              />
              <span className="overlap-caption">Outdoor Pool &amp; Foothill Views</span>
            </div>
          </div>
        </div>
      </section>

      {/* Overlapping Ivory Direct Booking Sheet */}
      <section className="reservation-overlap-band" aria-label="Quick Room Booking">
        <div className="container">
          <div className="reservation-sheet reveal-sheet">
            <div className="res-sheet-head">
              <div>
                <span className="eyebrow dark">Direct Reservations</span>
                <h2>Reserve Your Stay at Best Direct Tariff</h2>
              </div>
              <p className="res-policy num">
                Check-In {HOTEL_CONTACT.checkInTime} · Check-Out {HOTEL_CONTACT.checkOutTime}
              </p>
            </div>

            <form className="res-bar-form" onSubmit={handleQuickBookingSubmit}>
              <div className="res-field">
                <label htmlFor="checkin-date">Check-In</label>
                <input
                  id="checkin-date"
                  className="num"
                  type="date"
                  value={checkIn}
                  min={formatISO(today)}
                  onChange={(e) => {
                    const nextIn = e.target.value;
                    setCheckIn(nextIn);
                    if (checkOut <= nextIn) {
                      setCheckOut(addDaysISO(nextIn, 1));
                    }
                  }}
                  required
                />
              </div>
              <div className="res-field">
                <label htmlFor="checkout-date">Check-Out</label>
                <input
                  id="checkout-date"
                  className="num"
                  type="date"
                  value={checkOut}
                  min={addDaysISO(checkIn, 1)}
                  onChange={(e) => setCheckOut(e.target.value)}
                  required
                />
              </div>
              <div className="res-field">
                <label htmlFor="room-select">Room Type</label>
                <select
                  id="room-select"
                  value={selectedRoomId}
                  onChange={(e) => setSelectedRoomId(e.target.value)}
                >
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name} — ₹{r.pricePerNight.toLocaleString('en-IN')}+
                    </option>
                  ))}
                </select>
              </div>
              <div className="res-field">
                <label htmlFor="guest-count">Guests</label>
                <select
                  id="guest-count"
                  value={guests}
                  onChange={(e) => setGuests(e.target.value)}
                >
                  <option value="1 Adult">1 Adult</option>
                  <option value="2 Adults">2 Adults</option>
                  <option value="2 Adults, 1 Child">2 Adults, 1 Child</option>
                  <option value="Family (4+)">Family (4+)</option>
                </select>
              </div>
              <button type="submit" className="btn-gold res-submit-btn">
                Book Now
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Section 2: 6 Facilities Interactive Wizard (Multi-POV Showcase) */}
      <FacilitiesWizard onAction={handleFacilityAction} />

      {/* Section 3: Rooms — Overlapping Visual & Spec Sheets */}
      <section id="suites" className="section section-dark">
        <div className="container">
          <div className="section-header reveal-sheet">
            <h2>
              Our Rooms &amp;<br />
              <em>3D Room Views</em>
            </h2>
            <p className="section-sub">
              Compare room tariffs, preview interior photos, or step inside interactive 3D walkthroughs before reserving.
            </p>
          </div>

          <div className="suites-overlap-list">
            {rooms.map((room, idx) => {
              const isReversed = idx % 2 === 1;
              return (
                <article
                  key={room.id}
                  className={`suite-overlap-row ${isReversed ? 'is-reversed' : ''} reveal-sheet`}
                >
                  <div className="suite-media-plane">
                    <img src={room.heroImage} alt={room.name} loading="lazy" />
                  </div>

                  <div className="suite-detail-sheet">
                    <div className="suite-sheet-top suite-sheet-top-clean">
                      <h3>{room.name}</h3>
                      <div className="suite-rate">
                        <span className="rate-num num">
                          ₹{room.pricePerNight.toLocaleString('en-IN')}
                        </span>
                        <span className="rate-unit">/ night</span>
                      </div>
                    </div>

                    <div className="suite-meta-line num">
                      <span>{room.sizeSqFt} sq.ft</span>
                      <span>{room.bedType}</span>
                      <span>Up to {room.maxGuests} {room.maxGuests === 1 ? 'Guest' : 'Guests'}</span>
                    </div>

                    <p className="suite-desc">{room.description}</p>

                    {/* Clickable room photo gallery — opens selected photo */}
                    <div className="suite-real-thumbs">
                      {room.galleryImages.slice(0, 3).map((g, gIdx) => (
                        <button
                          key={g.caption}
                          type="button"
                          className="real-thumb-btn"
                          title={`View: ${g.caption}`}
                          aria-label={`View ${room.name} image: ${g.caption}`}
                          onClick={() =>
                            setLightbox({
                              roomName: room.name,
                              photos: room.galleryImages,
                              index: gIdx,
                            })
                          }
                        >
                          <img src={g.url} alt={g.caption} loading="lazy" />
                        </button>
                      ))}
                      <span className="real-thumb-label">Room Photos</span>
                    </div>

                    <div className="suite-sheet-actions">
                      <button
                        type="button"
                        className="btn-gold btn-sm"
                        onClick={() => setTourRoomId(room.id)}
                      >
                        {room.virtualTour.enabled ? 'See Room in 3D' : 'View Photo Gallery'}
                      </button>
                      <button
                        type="button"
                        className="btn-outline btn-sm"
                        onClick={() => openBookingForRoom(room)}
                      >
                        Book Room
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4: Animated Saffron Dining, Amil Bakery, Kings Bar, Banquet & Pool Wizard */}
      <SaffronDiningWizard />

      {/* Section 5: Interactive NH-744 Highway Road Map & Hotel Amil Popups */}
      <LocationsRoadMap onLaunch3D={() => setTourRoomId('deluxe-balcony')} />

      {/* Section 6: Multi-Photo Story Frames — Hotel Amil, Bakery & Nearby Hotspots */}
      <ExploreCollageSection />
      <FAQSection />
      </main>

      {/* Architectural Luxury Footer */}
      <footer id="contact" className="site-footer">
        <div className="footer-watermark" aria-hidden="true">
          <HotelAmilLogo variant="full" tone="gold" />
        </div>

        <div className="container footer-inner">
          <div className="footer-grid">
            <div className="footer-brand-col">
              <HotelAmilLogo variant="full" tone="gold" className="footer-logo-svg" />
              <p className="footer-address num">
                {HOTEL_CONTACT.street},<br />
                {HOTEL_CONTACT.locality},<br />
                {HOTEL_CONTACT.district}
              </p>
              <a
                href={HOTEL_CONTACT.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-map-link"
              >
                <MapPin size={14} />
                <span>Directions on Google Maps</span>
                <ArrowUpRight size={14} />
              </a>
            </div>

            <div className="footer-col">
              <h4>Reception &amp; Reservations</h4>
              <ul>
                <li>
                  <span>24-Hr Front Desk &amp; Kitchen</span>
                  <a className="num" href="tel:+914563233600">{HOTEL_CONTACT.phoneDesk}</a>
                </li>
                <li>
                  <span>Room Reservations</span>
                  <a className="num" href="tel:+917867094947">{HOTEL_CONTACT.phoneReservations}</a>
                </li>
                <li>
                  <span>Guest Support</span>
                  <a className="num" href="tel:+918111007108">{HOTEL_CONTACT.phoneGrievance}</a>
                </li>
                <li>
                  <span>Email</span>
                  <a href={`mailto:${HOTEL_CONTACT.emailReservations}`}>{HOTEL_CONTACT.emailReservations}</a>
                </li>
              </ul>
            </div>

            <div className="footer-col">
              <h4>Timings &amp; Rail / Airport</h4>
              <ul>
                <li>
                  <span>Check-In / Check-Out</span>
                  <strong className="num">{HOTEL_CONTACT.checkInTime} / {HOTEL_CONTACT.checkOutTime}</strong>
                </li>
                <li>
                  <span>Madurai Airport (IXM)</span>
                  <strong className="num">93 km · ~1.5–2 hrs via NH-744</strong>
                </li>
                <li>
                  <span>Rajapalayam Railway Stn</span>
                  <strong className="num">4 km · 8 mins away</strong>
                </li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p>© <span className="num">2026</span> {HOTEL_CONTACT.legalName}, Rajapalayam · All Rights Reserved.</p>
            <div className="footer-utility-links">
              <button type="button" className="footer-subtle-link" onClick={() => setShowIntro(true)}>
                Replay Welcome Screen
              </button>
              <span aria-hidden="true">·</span>
              <button type="button" className="footer-subtle-link" onClick={() => setAdminOpen(true)}>
                3D Room Manager
              </button>
            </div>
            <p className="footer-tagline-italic">For Your Comfort...</p>
          </div>
        </div>
      </footer>

      {/* Property Image Lightbox */}
      {lightbox && (
        <div
          className="lightbox-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`${lightbox.roomName} Photo Viewer`}
          onClick={() => setLightbox(null)}
        >
          <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
            <button
              ref={lightboxCloseRef}
              type="button"
              className="lightbox-close"
              onClick={() => setLightbox(null)}
              aria-label="Close photo viewer"
            >
              <X size={20} />
            </button>

            <div className="lightbox-stage">
              <button
                type="button"
                className="lightbox-nav prev"
                aria-label="Previous photo"
                onClick={() =>
                  setLightbox((prev) =>
                    prev
                      ? { ...prev, index: (prev.index - 1 + prev.photos.length) % prev.photos.length }
                      : null
                  )
                }
              >
                <ChevronLeft size={22} />
              </button>
              <img
                src={lightbox.photos[lightbox.index].url}
                alt={lightbox.photos[lightbox.index].caption}
              />
              <button
                type="button"
                className="lightbox-nav next"
                aria-label="Next photo"
                onClick={() =>
                  setLightbox((prev) =>
                    prev ? { ...prev, index: (prev.index + 1) % prev.photos.length } : null
                  )
                }
              >
                <ChevronRight size={22} />
              </button>
            </div>

            <div className="lightbox-caption-bar">
              <div>
                <small>{lightbox.roomName}</small>
                <strong>{lightbox.photos[lightbox.index].caption}</strong>
              </div>
              <span className="num">
                {lightbox.index + 1} / {lightbox.photos.length}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 3D Interactive Room Modal */}
      {activeTourRoom && (
        <Suspense fallback={<div className="tour-load-status" role="status">Loading the room tour…</div>}>
          <RoomVirtualTour
            room={activeTourRoom}
            onClose={() => setTourRoomId(null)}
            onReserveRoom={openBookingForRoom}
          />
        </Suspense>
      )}

      {/* Admin CMS for 3D Models & Hotspots */}
      <AdminTourManager
        open={adminOpen}
        rooms={rooms}
        onUpdateRooms={handleUpdateRooms}
        onPreviewRoom={(room) => setTourRoomId(room.id)}
        onClose={() => setAdminOpen(false)}
      />

      {/* Direct Booking Confirmation Modal */}
      <BookingModal draft={bookingDraft} onClose={() => setBookingDraft(null)} />
    </>
  );
};

export default App;
