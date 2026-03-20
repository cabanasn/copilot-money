import { Svg, Circle, G } from 'react-native-svg';
import { useTheme } from '../../../hooks/useTheme';

interface ProgressRingProps {
  progress: number;   // 0–100
  size: number;
  strokeWidth: number;
}

export function ProgressRing({ progress, size, strokeWidth }: ProgressRingProps) {
  const colors = useTheme();

  const cx = size / 2;
  const cy = size / 2;
  const r = (size / 2) - (strokeWidth / 2);
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - Math.min(Math.max(progress, 0), 100) / 100);

  return (
    <Svg width={size} height={size}>
      {/* Track */}
      <Circle
        cx={cx}
        cy={cy}
        r={r}
        stroke={colors.textMuted + '55'}
        strokeWidth={strokeWidth}
        fill="none"
      />
      {/* Fill — rotated -90° around center so arc starts at 12 o'clock */}
      <G transform={`rotate(-90, ${cx}, ${cy})`}>
        <Circle
          cx={cx}
          cy={cy}
          r={r}
          stroke={colors.positiveColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </G>
    </Svg>
  );
}
