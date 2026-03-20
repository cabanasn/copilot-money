export const Colors = {
  light: {
    // ── Structural ────────────────────────────────────────────────────────────
    headerBg: '#4A7FE5',
    activeTabBg: '#FFFFFF',
    activeTabText: '#4A7FE5',
    inactiveTabText: '#FFFFFF',
    overflowTabText: 'rgba(255,255,255,0.4)',
    background: '#F5F7FA',
    text: '#555555',
    iconColor: 'rgba(255,255,255,0.75)',

    // ── Surfaces ──────────────────────────────────────────────────────────────
    cardBg: '#FFFFFF',
    shadowColor: '#000000',

    // ── Text scale ────────────────────────────────────────────────────────────
    textStrong: '#1A1A1A',   // headings, prominent values
    textMuted: '#999999',    // labels, secondary info

    // ── Semantic: positive (up, gain, low utilization) ────────────────────────
    positiveColor: '#27AE60',
    positiveBg: '#E8F8F1',

    // ── Semantic: negative (down, loss, high utilization) ─────────────────────
    negativeColor: '#E74C3C',
    negativeBg: '#FDEDEC',

    // ── Semantic: utilization scale ───────────────────────────────────────────
    warningColor: '#E67E22',   // 63–90%
    cautionColor: '#F1C40F',   // 34–62%

    // ── Text on colored surfaces ───────────────────────────────────────────────
    textOnColor: '#FFFFFF',
    // ── Bot message bubble ─────────────────────────────────────────────────────
    bubbleBgBot: '#FFFFFF',
  },
  dark: {
    // ── Structural ────────────────────────────────────────────────────────────
    headerBg: '#0D1B2D',
    activeTabBg: '#2B5F99',
    activeTabText: '#E8F4FF',
    inactiveTabText: '#5B9BD5',
    overflowTabText: 'rgba(91,155,213,0.4)',
    background: '#111827',
    text: '#AAAAAA',
    iconColor: '#5B9BD5',

    // ── Surfaces ──────────────────────────────────────────────────────────────
    cardBg: '#1E2A3A',
    shadowColor: '#000000',

    // ── Text scale ────────────────────────────────────────────────────────────
    textStrong: '#F0F0F0',
    textMuted: '#666666',

    // ── Semantic: positive ────────────────────────────────────────────────────
    positiveColor: '#27AE60',
    positiveBg: '#1A3329',

    // ── Semantic: negative ────────────────────────────────────────────────────
    negativeColor: '#E74C3C',
    negativeBg: '#3A1A1A',

    // ── Semantic: utilization scale ───────────────────────────────────────────
    warningColor: '#E67E22',
    cautionColor: '#F1C40F',

    // ── Text on colored surfaces ───────────────────────────────────────────────
    textOnColor: '#FFFFFF',
    // ── Bot message bubble ─────────────────────────────────────────────────────
    bubbleBgBot: '#1F2937',
  },
} as const;

export type ColorScheme = {
  // Structural
  headerBg: string;
  activeTabBg: string;
  activeTabText: string;
  inactiveTabText: string;
  overflowTabText: string;
  background: string;
  text: string;
  iconColor: string;
  // Surfaces
  cardBg: string;
  shadowColor: string;
  // Text scale
  textStrong: string;
  textMuted: string;
  // Semantic: positive
  positiveColor: string;
  positiveBg: string;
  // Semantic: negative
  negativeColor: string;
  negativeBg: string;
  // Semantic: utilization
  warningColor: string;
  cautionColor: string;
  // Text on colored surfaces
  textOnColor: string;
  // Bot message bubble
  bubbleBgBot: string;
};
