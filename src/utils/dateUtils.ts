// Utility functions for safe date handling without timezone offsets or glitches

export const addDaysToDateStr = (dateStr: string, daysToAdd: number): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const dt = new Date(Date.UTC(y, m - 1, d + daysToAdd, 12, 0, 0));
      const resY = dt.getUTCFullYear();
      const resM = String(dt.getUTCMonth() + 1).padStart(2, '0');
      const resD = String(dt.getUTCDate()).padStart(2, '0');
      return `${resY}-${resM}-${resD}`;
    }
  }
  return dateStr;
};

// Returns current date in Europe/Rome timezone (YYYY-MM-DD)
export const getTodayDateStr = (): string => {
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Europe/Rome',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return formatter.format(new Date());
  } catch (e) {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
};

export const getMondayOfWeek = (dateStr?: string): string => {
  const baseStr = dateStr || getTodayDateStr();
  const parts = baseStr.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      const dayOfWeek = dt.getUTCDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday
      const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
      return addDaysToDateStr(baseStr, diffToMonday);
    }
  }
  return baseStr;
};

export const getItalianDayName = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  const days = ['Domenica', 'Lunedì', 'Martedì', 'Mercoledì', 'Giovedì', 'Venerdì', 'Sabato'];
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      return days[dt.getUTCDay()] || '';
    }
  }
  try {
    const dt = new Date(dateStr + (dateStr.includes('T') ? '' : 'T12:00:00Z'));
    return days[dt.getUTCDay()] || '';
  } catch (e) {
    return '';
  }
};

export const formatItalianDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      return dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' });
    }
  }
  try {
    const dt = new Date(dateStr + (dateStr.includes('T') ? '' : 'T12:00:00Z'));
    return dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', timeZone: 'UTC' });
  } catch (e) {
    return dateStr;
  }
};

export const formatItalianShortDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      return dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });
    }
  }
  try {
    const dt = new Date(dateStr + (dateStr.includes('T') ? '' : 'T12:00:00Z'));
    return dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  } catch (e) {
    return dateStr;
  }
};

export const formatItalianDateWithYear = (dateStr: string): string => {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      return dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
    }
  }
  try {
    const dt = new Date(dateStr + (dateStr.includes('T') ? '' : 'T12:00:00Z'));
    return dt.toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  } catch (e) {
    return dateStr;
  }
};

export const formatItalianFullDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const dayName = getItalianDayName(dateStr);
  const formatted = formatItalianDate(dateStr);
  return `${dayName} ${formatted}`;
};

export const formatItalianMonth = (ymStr: string): string => {
  if (!ymStr) return '';
  const [y, m] = ymStr.split('-');
  const months = ['Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno', 'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'];
  const monthIdx = parseInt(m, 10) - 1;
  return `${months[monthIdx] || m} ${y}`;
};

export const parseBookingSlotId = (slotId: string): { type: 'viso' | 'corpo'; date: string; time: string } => {
  const parts = (slotId || '').split('_');
  const type = (parts[0] === 'corpo' ? 'corpo' : 'viso') as 'viso' | 'corpo';
  const date = parts[1] || '';
  const time = parts[2] || '00:00';
  return { type, date, time };
};

export const getNextTuesday = (baseDateStr?: string): string => {
  const baseStr = baseDateStr || getTodayDateStr();
  const parts = baseStr.split('-');
  if (parts.length === 3) {
    const [y, m, d] = parts.map(Number);
    if (!isNaN(y) && !isNaN(m) && !isNaN(d)) {
      const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
      const dayOfWeek = dt.getUTCDay(); // 0: Dom, 1: Lun, 2: Mar, 3: Mer, 4: Gio, 5: Ven, 6: Sab
      // Se oggi è martedì viene mostrato il martedì odierno, dal mercoledì scatta il martedì successivo
      const diff = (2 - dayOfWeek + 7) % 7;
      return addDaysToDateStr(baseStr, diff);
    }
  }
  return baseStr;
};

export const getWeekDates = (mondayStr: string): string[] => {
  if (!mondayStr) return [];
  const dates: string[] = [];
  for (let i = 0; i < 7; i++) {
    dates.push(addDaysToDateStr(mondayStr, i));
  }
  return dates;
};
