// Days the owner has said are full. The forms take no request for these days.
// Add or remove a day here as 'YYYY-MM-DD'. This is never filled from the calendar.
const FULL_DATES: readonly string[] = ['2026-12-29', '2027-01-16'];

export const isFullDate = (date: string) => FULL_DATES.includes(date);

export const fullDateText = (fi: boolean) => (fi
  ? 'Tämä päivä ei ole varattavissa. Valitse toinen päivä.'
  : 'This day is not available. Please choose another day.');
