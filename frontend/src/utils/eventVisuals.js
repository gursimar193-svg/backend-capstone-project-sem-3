export const CATEGORY_GRADIENTS = {
  'Stand-Up Comedy': 'linear-gradient(135deg, #be123c 0%, #f97316 100%)',
  Movies: 'linear-gradient(135deg, #0f172a 0%, #7c3aed 100%)',
  'Music & Concerts': 'linear-gradient(135deg, #4f46e5 0%, #ec4899 100%)',
  'Tech & Workshops': 'linear-gradient(135deg, #0f172a 0%, #2563eb 100%)',
  'Arts & Culture': 'linear-gradient(135deg, #7c3aed 0%, #f59e0b 100%)',
  'Sports & Fitness': 'linear-gradient(135deg, #059669 0%, #0284c7 100%)',
  'Business & Networking': 'linear-gradient(135deg, #1e293b 0%, #475569 100%)',
  'Food & Comedy': 'linear-gradient(135deg, #e11d48 0%, #f97316 100%)',
};

export const getCategoryGradient = (category) =>
  CATEGORY_GRADIENTS[category] || 'linear-gradient(135deg, #312e81 0%, #4f46e5 100%)';

export const formatDate = (isoDate) => {
  if (!isoDate) return 'TBD';
  return new Date(isoDate).toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatPrice = (amount) => {
  if (amount === 0 || amount === '0') return 'Free';
  return `₹${Number(amount || 0).toLocaleString('en-IN')}`;
};

/**
 * Generates a deterministic 9x9 QR-like matrix from a booking code string
 * so every E-Ticket Pass displays a unique scannable-style pattern without external APIs.
 */
export const generateQrMatrix = (code = 'EP-000000') => {
  const size = 9;
  const grid = [];
  let seed = 0;
  for (let i = 0; i < code.length; i += 1) {
    seed = (seed * 31 + code.charCodeAt(i)) % 1000003;
  }

  for (let r = 0; r < size; r += 1) {
    const row = [];
    for (let c = 0; c < size; c += 1) {
      const isCorner =
        (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
      if (isCorner) {
        const inBorder =
          r === 0 || c === 0 || r === size - 1 || c === size - 1 || r === 2 || c === 2 || r === size - 3 || c === size - 3;
        row.push(inBorder || (r === 1 && c === 1) || (r === 1 && c === size - 2) || (r === size - 2 && c === 1));
      } else {
        seed = (seed * 1103515245 + 12345) & 0x7fffffff;
        row.push(seed % 2 === 0);
      }
    }
    grid.push(row);
  }
  return grid;
};
