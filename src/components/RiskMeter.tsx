import React from 'react';
import { RiskLevel } from '../types/index.ts';

interface RiskMeterProps {
  score: number;
  riskLevel: RiskLevel;
  size?: 'sm' | 'md' | 'lg';
}

export const RiskMeter: React.FC<RiskMeterProps> = ({ score, riskLevel, size = 'md' }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const radius = size === 'sm' ? 38 : size === 'lg' ? 68 : 54;
  const strokeWidth = size === 'sm' ? 6 : size === 'lg' ? 9 : 8;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.75;
  const arcLength = circumference * arcFraction;
  const filledLength = arcLength * (clamped / 100);
  const svgSize = (radius + strokeWidth) * 2 + 8;
  const center = svgSize / 2;

  const palette =
    riskLevel === 'HIGH'
      ? {
          stroke: '#B4433B',
          text: 'text-[#9E2F2A]',
          label: 'Malicious / High Risk',
          border: 'border-[#D99B94]',
          bg: 'bg-[#FBEEEC]',
        }
      : riskLevel === 'SUSPICIOUS'
        ? {
            stroke: '#D99B50',
            text: 'text-[#8E5A16]',
            label: 'Suspicious Risk',
            border: 'border-[#D99B50]/60',
            bg: 'bg-[#FBF3E5]',
          }
        : {
            stroke: '#3E6B47',
            text: 'text-[#264D32]',
            label: 'Verified Low Risk',
            border: 'border-[#B5C99A]',
            bg: 'bg-[#EFF4E8]',
          };

  return (
    <div className="flex flex-col items-center justify-center select-none">
      <div className="relative" style={{ width: svgSize, height: svgSize }}>
        <svg width={svgSize} height={svgSize} viewBox={`0 0 ${svgSize} ${svgSize}`}>
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke="#E2DDD0"
            strokeWidth={strokeWidth}
            strokeDasharray={`${arcLength} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(135 ${center} ${center})`}
          />
          <circle
            cx={center}
            cy={center}
            r={radius}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={`${filledLength} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(135 ${center} ${center})`}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span
            className={`font-bold font-mono tabular-nums tracking-tight ${palette.text} ${
              size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-4xl' : 'text-3xl'
            }`}
          >
            {clamped}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-[0.14em] text-[#5C6B62]">
            / 100 Risk
          </span>
        </div>
      </div>

      <span
        className={`mt-1 px-2.5 py-1 rounded-md border text-[11px] font-mono font-semibold uppercase tracking-wider ${palette.bg} ${palette.border} ${palette.text}`}
      >
        {palette.label}
      </span>
    </div>
  );
};
