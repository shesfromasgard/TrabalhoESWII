const tintColorLight = '#e44fc3';
const tintColorDark = '#c45ae4';

export default {
  light: {
    text: '#000',
    mutedText: '#667085',
    background: '#f8fafc',
    card: '#ffffff',
    border: '#e5e7eb',
    tint: tintColorLight,
    onTint: '#ffffff',
    softBg: '#eef2ff',
    softText: '#3730a3',
    warnBg: '#fffbeb',
    warnText: '#92400e',
    dangerBg: '#fef2f2',
    dangerText: '#991b1b',
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: '#fff',
    mutedText: '#94a3b8',
    background: '#0b1220',
    card: '#0f172a',
    border: '#1f2a44',
    tint: tintColorDark,
    onTint: '#06250f',
    softBg: '#1e293b',
    softText: '#e2e8f0',
    warnBg: '#3b2f11',
    warnText: '#fbbf24',
    dangerBg: '#3a1212',
    dangerText: '#fecaca',
    tabIconDefault: '#ccc',
    tabIconSelected: tintColorDark,
  },
};
