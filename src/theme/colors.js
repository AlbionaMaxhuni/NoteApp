// src/theme/colors.js
export const colors = {
  light: {
    background: '#F2F2F7', // Pak më e hirtë për kontrast më të mirë me kartat e bardha
    card: '#FFFFFF',
    text: '#000000',
    subText: '#8E8E93',
    primary: '#007AFF',
    danger: '#FF3B30',
    border: '#E5E5EA',
    inputBg: '#E9E9EB',
    // Ngjyrat e Kategorive (Pastel tones për light mode)
    categories: {
      work: '#AF52DE',     // Vjollcë
      personal: '#34C759', // E gjelbër
      studies: '#FF9500',  // Portokalli
      ideas: '#5856D6',    // Indigo
      other: '#8E8E93'     // Gri
    }
  },
  dark: {
    background: '#000000',
    card: '#1C1C1E',
    text: '#FFFFFF',
    subText: '#98989D',
    primary: '#0A84FF',
    danger: '#FF453A',
    border: '#38383A',
    inputBg: '#2C2C2E',
    // Ngjyrat e Kategorive (Tones më të ndezura për dark mode)
    categories: {
      work: '#BF5AF2',
      personal: '#30D158',
      studies: '#FF9F0A',
      ideas: '#5E5CE6',
      other: '#98989D'
    }
  },
};