import React, { useEffect, useRef, useState } from 'react';
import { X, Check, AlertCircle } from 'lucide-react';
import type { BookingDraft } from '../types/room';
import { HOTEL_CONTACT } from '../data/hotelData';
import { LuxuryDatePicker } from './LuxuryDatePicker';

interface BookingModalProps {
  draft: BookingDraft | null;
  onClose: () => void;
}

export function addDaysISO(isoDate: string, days: number): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return isoDate;
  const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + days));
  return d.toISOString().split('T')[0];
}

function diffNights(checkInIso: string, checkOutIso: string): number {
  const start = Date.parse(checkInIso);
  const end = Date.parse(checkOutIso);
  if (Number.isNaN(start) || Number.isNaN(end)) return 0;
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

export const BookingModal: React.FC<BookingModalProps> = ({ draft, onClose }) => {
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [dateError, setDateError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const modalBoxRef = useRef<HTMLDivElement>(null);
  const firstInputRef = useRef<HTMLInputElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const todayIso = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (draft) {
      openerRef.current = (document.activeElement as HTMLElement) ?? null;
      const safeIn = draft.checkIn >= todayIso ? draft.checkIn : todayIso;
      const minOut = addDaysISO(safeIn, 1);
      const safeOut = draft.checkOut > safeIn ? draft.checkOut : minOut;
      setCheckIn(safeIn);
      setCheckOut(safeOut);
      setDateError('');
      setSubmitted(false);

      requestAnimationFrame(() => {
        firstInputRef.current?.focus();
      });
    } else if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
  }, [draft, todayIso]);

  useEffect(() => {
    if (!draft) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === 'Tab' && modalBoxRef.current) {
        const focusables = modalBoxRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [draft, onClose]);

  if (!draft) return null;

  const isEventInquiry = draft.pricePerNight <= 0;
  const nights = diffNights(checkIn, checkOut);
  const validDates = isEventInquiry ? checkOut >= checkIn : nights >= 1;
  const estimatedTotal = !isEventInquiry && nights >= 1 ? nights * draft.pricePerNight : 0;

  const handleCheckInChange = (nextIn: string) => {
    setCheckIn(nextIn);
    setDateError('');
    if (!isEventInquiry && checkOut <= nextIn) {
      setCheckOut(addDaysISO(nextIn, 1));
    } else if (isEventInquiry && checkOut < nextIn) {
      setCheckOut(nextIn);
    }
  };

  const handleCheckOutChange = (nextOut: string) => {
    setCheckOut(nextOut);
    setDateError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validDates) {
      setDateError('Check-out date must be at least one night after check-in.');
      return;
    }
    setDateError('');
    setSubmitted(true);
    requestAnimationFrame(() => closeBtnRef.current?.focus());
  };

  const subject = encodeURIComponent(
    `Room Booking Request: ${draft.roomName} (${draft.roomId}) — ${guestName}`
  );
  const body = encodeURIComponent(
    `Hello Hotel Amil Front Desk,\n\n` +
      `I would like to book or check room availability for:\n` +
      `• Guest Name: ${guestName}\n` +
      `• Phone / WhatsApp: ${guestPhone}\n` +
      `• Room / Hall: ${draft.roomName} (${draft.roomId})\n` +
      `• Guests: ${draft.guests}\n` +
      `• Check-In: ${checkIn} (${HOTEL_CONTACT.checkInTime})\n` +
      `• Check-Out: ${checkOut} (${HOTEL_CONTACT.checkOutTime})\n` +
      (estimatedTotal > 0
        ? `• Stay Duration: ${nights} ${nights === 1 ? 'night' : 'nights'} (Est. ₹${estimatedTotal.toLocaleString('en-IN')}+ taxes)\n\n`
        : `\n`) +
      `Please confirm availability and final price.\nThank you!`
  );

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="booking-modal-title">
      <div className="modal-backdrop" onClick={onClose} />
      <div className="modal-box" ref={modalBoxRef}>
        <button
          ref={closeBtnRef}
          className="modal-close"
          type="button"
          onClick={onClose}
          aria-label="Close booking dialog"
        >
          <X size={20} />
        </button>

        <h2 id="booking-modal-title">Book a Room or Hall</h2>
        <p className="modal-sub">
          <strong>{draft.roomName}</strong>
          {draft.pricePerNight > 0 && ` • From ₹${draft.pricePerNight.toLocaleString('en-IN')}/night`}
        </p>

        {!submitted ? (
          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="form-row form-row-2col-mobile">
              <div className="form-group">
                <label htmlFor="guest-name">Full Name</label>
                <input
                  ref={firstInputRef}
                  id="guest-name"
                  type="text"
                  placeholder="Your name"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="guest-phone">Phone / WhatsApp</label>
                <input
                  id="guest-phone"
                  type="tel"
                  placeholder="+91 98..."
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-row form-row-2col-mobile">
              <div className="form-group">
                <label htmlFor="modal-checkin">Check-In</label>
                <LuxuryDatePicker
                  id="modal-checkin"
                  value={checkIn}
                  min={todayIso}
                  onChange={handleCheckInChange}
                  ariaLabel="Modal Check-In Date"
                />
              </div>
              <div className="form-group">
                <label htmlFor="modal-checkout">Check-Out</label>
                <LuxuryDatePicker
                  id="modal-checkout"
                  value={checkOut}
                  min={isEventInquiry ? checkIn : addDaysISO(checkIn, 1)}
                  onChange={handleCheckOutChange}
                  ariaLabel="Modal Check-Out Date"
                />
              </div>
            </div>

            {dateError && (
              <p className="modal-date-error" role="alert">
                <AlertCircle size={14} /> <span>{dateError}</span>
              </p>
            )}

            {estimatedTotal > 0 && (
              <div className="modal-estimate-bar num">
                <span>
                  {nights} {nights === 1 ? 'Night' : 'Nights'} · {draft.guests}
                </span>
                <strong>Est. Tariff: ₹{estimatedTotal.toLocaleString('en-IN')}</strong>
              </div>
            )}

            <button type="submit" className="btn-coral btn-full">
              Continue to Book
            </button>
          </form>
        ) : (
          <div className="modal-success">
            <div className="success-icon">
              <Check size={24} />
            </div>
            <h3>Your Booking Details Are Ready</h3>
            <p>
              <strong>{guestName}</strong> · {draft.roomName} ({checkIn} to {checkOut}
              {estimatedTotal > 0
                ? `, ${nights} ${nights === 1 ? 'night' : 'nights'}, est. ₹${estimatedTotal.toLocaleString('en-IN')}`
                : ''}
              ). Choose Email or Call below to send your request to our Front Desk (no online payment is charged).
            </p>
            <div className="success-actions">
              <a
                className="btn-coral"
                href={`mailto:${HOTEL_CONTACT.emailReservations}?subject=${subject}&body=${body}`}
              >
                Send via Email
              </a>
              <a className="btn-outline dark" href={`tel:${HOTEL_CONTACT.phoneReservations.replace(/\s+/g, '')}`}>
                Call {HOTEL_CONTACT.phoneReservations}
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
