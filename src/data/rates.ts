// Public guest rates in USD per night, per house. Single source for the rates page and the fact sheet.
// Row: [guests, bed & breakfast, half board, full board]
export const RATES = {
  main: { label: 'Main house', maxGuests: 4, rows: [[1, 200, 210, 220], [2, 210, 220, 240], [3, 220, 230, 260], [4, 230, 240, 280]] },
  annex: { label: 'Annex', maxGuests: 2, rows: [[1, 60, 70, 80], [2, 80, 100, 120]] },
};
export const TRANSFER_USD = 150; // Muheza to lodge, per vehicle
export const CRUISER_USD = 250; // Land Cruiser with driver, per day
