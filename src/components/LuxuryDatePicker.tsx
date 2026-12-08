import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';

interface LuxuryDatePickerProps {
  id: string;
  value: string;
  min?: string;
  onChange: (isoDate: string) => void;
  ariaLabel?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

function parseISO(iso: string): { year: number; month: number; day: number } {
  const parts = iso.split('-').map(Number);
  if (parts.length === 3 && parts.every((n) => !Number.isNaN(n))) {
    return { year: parts[0], month: parts[1] - 1, day: parts[2] };
  }
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth(), day: now.getDate() };
}

function toISO(year: number, month: number, day: number): string {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatDisplay(iso: string): string {
  const { year, month, day } = parseISO(iso);
  return `${String(day).padStart(2, '0')}-${String(month + 1).padStart(2, '0')}-${year}`;
}

export const LuxuryDatePicker: React.FC<LuxuryDatePickerProps> = ({
  id,
  value,
  min,
  onChange,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const initial = parseISO(value);
  const [viewYear, setViewYear] = useState(initial.year);
  const [viewMonth, setViewMonth] = useState(initial.month);
  const wrapRef = useRef<HTMLDivElement>(null);
  const popupId = useId();

  useEffect(() => {
    const parsed = parseISO(value);
    setViewYear(parsed.year);
    setViewMonth(parsed.month);
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    return cells;
  }, [viewYear, viewMonth]);

  const stepMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  return (
    <div ref={wrapRef} className={`lux-picker ${open ? 'is-open' : ''}`}>
      <button
        id={id}
        type="button"
        className="lux-picker-trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={popupId}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="lux-picker-val num">{formatDisplay(value)}</span>
        <Calendar size={15} className="lux-picker-icon" aria-hidden="true" />
      </button>

      {open && (
        <div
          id={popupId}
          role="dialog"
          aria-label="Choose date"
          className="lux-popover lux-calendar-pop"
        >
          <div className="lux-cal-head">
            <button
              type="button"
              className="lux-cal-nav"
              onClick={() => stepMonth(-1)}
              aria-label="Previous month"
            >
              <ChevronLeft size={15} />
            </button>
            <strong className="num">
              {MONTHS[viewMonth]} {viewYear}
            </strong>
            <button
              type="button"
              className="lux-cal-nav"
              onClick={() => stepMonth(1)}
              aria-label="Next month"
            >
              <ChevronRight size={15} />
            </button>
          </div>

          <div className="lux-cal-weekdays">
            {WEEKDAYS.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>

          <div className="lux-cal-grid">
            {calendarCells.map((day, idx) => {
              if (!day) return <span key={`e-${idx}`} className="lux-cal-empty" />;
              const iso = toISO(viewYear, viewMonth, day);
              const disabled = Boolean(min && iso < min);
              const selected = iso === value;
              return (
                <button
                  key={iso}
                  type="button"
                  disabled={disabled}
                  className={`lux-cal-day num ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    onChange(iso);
                    setOpen(false);
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
