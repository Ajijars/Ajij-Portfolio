import React from 'react';
import { ProjectThumbnailVariant } from '../../data/projects';

interface ProjectThumbnailProps {
  variant: ProjectThumbnailVariant;
  className?: string;
}

export const ProjectThumbnail: React.FC<ProjectThumbnailProps> = ({
  variant,
  className = '',
}) => {
  switch (variant) {
    case 'vyapaar':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          <rect x="26" y="24" width="228" height="132" rx="14" fill="var(--color-surface)" stroke="var(--color-border-emerald)" strokeWidth="1.8" />
          <rect x="40" y="38" width="94" height="22" rx="6" fill="var(--color-mint)" />
          <rect x="48" y="46" width="52" height="6" rx="3" fill="var(--color-primary)" />
          <rect x="148" y="38" width="90" height="22" rx="6" fill="#10B981" fillOpacity="0.16" />
          <rect x="158" y="46" width="46" height="6" rx="3" fill="#059669" />
          {/* Predictive Trend + AI Insight Panel */}
          <path d="M44 128 L76 106 L108 114 L142 84 L176 92 L220 66" stroke="#087443" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M176 92 L236 60" stroke="#34D399" strokeWidth="2.5" strokeDasharray="5 4" strokeLinecap="round" />
          <circle cx="142" cy="84" r="4.5" fill="#10B981" />
          <circle cx="220" cy="66" r="5" fill="#087443" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="40" y="138" width="110" height="6" rx="3" fill="var(--color-mint)" />
        </svg>
      );

    case 'eurekax':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          <rect x="26" y="22" width="228" height="136" rx="14" fill="#064E3B" />
          {/* Multi-agent & RAG vector graph */}
          <path d="M84 90 L140 52 M84 90 L140 128 M140 52 L196 90 M140 128 L196 90" stroke="#34D399" strokeWidth="2.2" strokeDasharray="4 3" />
          <rect x="56" y="70" width="56" height="40" rx="10" fill="#0D2E22" stroke="#34D399" strokeWidth="1.6" />
          <rect x="66" y="82" width="36" height="5" rx="2.5" fill="#6EE7B7" />
          <rect x="70" y="92" width="28" height="4" rx="2" fill="#A7F3D0" fillOpacity="0.7" />
          <circle cx="140" cy="52" r="14" fill="#10B981" fillOpacity="0.25" stroke="#6EE7B7" strokeWidth="1.8" />
          <circle cx="140" cy="52" r="5" fill="#34D399" />
          <circle cx="140" cy="128" r="14" fill="#10B981" fillOpacity="0.25" stroke="#6EE7B7" strokeWidth="1.8" />
          <circle cx="140" cy="128" r="5" fill="#34D399" />
          <rect x="172" y="68" width="60" height="44" rx="10" fill="#0D2E22" stroke="#10B981" strokeWidth="1.8" />
          <rect x="182" y="80" width="40" height="5" rx="2.5" fill="#FFFFFF" fillOpacity="0.9" />
          <rect x="182" y="90" width="28" height="5" rx="2.5" fill="#34D399" />
          <rect x="182" y="100" width="34" height="4" rx="2" fill="#6EE7B7" fillOpacity="0.6" />
        </svg>
      );

    case 'aqi':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          <circle cx="96" cy="90" r="46" stroke="var(--color-mint)" strokeWidth="10" />
          <path d="M56 114 A46 46 0 1 1 136 114" stroke="#10B981" strokeWidth="10" strokeLinecap="round" />
          <circle cx="96" cy="90" r="24" fill="var(--color-surface)" stroke="var(--color-border-emerald)" strokeWidth="1.5" />
          <rect x="82" y="86" width="28" height="8" rx="4" fill="var(--color-primary)" />
          {/* Time-series regression card */}
          <rect x="158" y="42" width="96" height="96" rx="12" fill="var(--color-surface)" stroke="var(--color-border-emerald)" strokeWidth="1.8" />
          <path d="M170 112 Q188 86 206 96 T242 66" stroke="#087443" strokeWidth="2.8" strokeLinecap="round" fill="none" />
          <rect x="170" y="122" width="48" height="5" rx="2.5" fill="var(--color-mint)" />
        </svg>
      );

    case 'travel':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <defs>
            <linearGradient id="bg-travel" x1="0" y1="0" x2="280" y2="180" gradientUnits="userSpaceOnUse">
              <stop stopColor="var(--color-section-bg)" />
              <stop offset="1" stopColor="var(--color-mint)" />
            </linearGradient>
          </defs>
          <rect width="280" height="180" rx="16" fill="url(#bg-travel)" />
          <path d="M0 132 Q70 96 142 124 T280 112 L280 180 L0 180 Z" fill="#10B981" fillOpacity="0.22" />
          <path d="M0 148 Q90 122 180 144 T280 136 L280 180 L0 180 Z" fill="#087443" fillOpacity="0.26" />
          {/* Curved Geolocation Route */}
          <path
            d="M52 118 C82 54 148 134 218 52"
            stroke="#087443"
            strokeWidth="3"
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
          {/* Start Pin */}
          <circle cx="52" cy="118" r="10" fill="#FFFFFF" stroke="#087443" strokeWidth="3" />
          <circle cx="52" cy="118" r="4" fill="#10B981" />
          {/* Destination Map Pin */}
          <path
            d="M218 28 C207 28 198 37 198 48 C198 63 218 82 218 82 C218 82 238 63 238 48 C238 37 229 28 218 28 Z"
            fill="#087443"
          />
          <circle cx="218" cy="48" r="7" fill="#FFFFFF" />
          {/* Card Window */}
          <rect x="86" y="42" width="102" height="62" rx="10" fill="var(--color-surface)" fillOpacity="0.96" stroke="var(--color-border-emerald)" strokeWidth="1" />
          <rect x="96" y="54" width="48" height="7" rx="3.5" fill="var(--color-primary)" />
          <rect x="96" y="67" width="76" height="5" rx="2.5" fill="#94A3B8" fillOpacity="0.5" />
          <rect x="96" y="78" width="60" height="5" rx="2.5" fill="#94A3B8" fillOpacity="0.35" />
          <rect x="96" y="89" width="32" height="8" rx="4" fill="#D1FAE5" />
        </svg>
      );

    case 'mentor':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          <circle cx="140" cy="90" r="68" fill="var(--color-mint)" fillOpacity="0.65" />
          {/* Connecting Network Lines */}
          <path d="M140 90 L70 48" stroke="#087443" strokeWidth="2.2" strokeDasharray="4 4" />
          <path d="M140 90 L212 52" stroke="#087443" strokeWidth="2.2" strokeDasharray="4 4" />
          <path d="M140 90 L66 132" stroke="#10B981" strokeWidth="2.2" strokeDasharray="4 4" />
          <path d="M140 90 L214 130" stroke="#10B981" strokeWidth="2.2" strokeDasharray="4 4" />
          {/* Central Node */}
          <rect x="106" y="62" width="68" height="56" rx="12" fill="#064E3B" />
          <rect x="114" y="70" width="52" height="30" rx="6" fill="#10B981" fillOpacity="0.25" />
          <path d="M126 84 L140 77 L154 84 L140 91 Z" fill="#FFFFFF" />
          <rect x="122" y="106" width="36" height="4" rx="2" fill="#34D399" />
          {/* Satellite Profile Chips */}
          {[
            { cx: 70, cy: 48, fill: '#087443' },
            { cx: 212, cy: 52, fill: '#10B981' },
            { cx: 66, cy: 132, fill: '#059669' },
            { cx: 214, cy: 130, fill: '#047857' },
          ].map((node, idx) => (
            <g key={idx}>
              <circle cx={node.cx} cy={node.cy} r="17" fill="var(--color-surface)" stroke="var(--color-border-emerald)" strokeWidth="2" />
              <circle cx={node.cx} cy={node.cy - 3} r="5" fill={node.fill} />
              <path
                d={`M${node.cx - 8} ${node.cy + 10} C${node.cx - 6} ${node.cy + 4} ${node.cx + 6} ${node.cy + 4} ${node.cx + 8} ${node.cy + 10}`}
                stroke={node.fill}
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      );

    case 'movie':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          {/* Monitor Frame */}
          <rect x="28" y="24" width="224" height="132" rx="14" fill="#064E3B" />
          <rect x="36" y="32" width="208" height="116" rx="9" fill="#0B2E22" />
          {/* Header KPI Strip */}
          <rect x="46" y="42" width="54" height="22" rx="6" fill="#10B981" fillOpacity="0.22" />
          <rect x="52" y="48" width="24" height="4" rx="2" fill="#6EE7B7" />
          <rect x="52" y="55" width="38" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.8" />
          <rect x="108" y="42" width="54" height="22" rx="6" fill="#10B981" fillOpacity="0.22" />
          <rect x="114" y="48" width="28" height="4" rx="2" fill="#FBBF24" />
          <rect x="114" y="55" width="34" height="4" rx="2" fill="#FFFFFF" fillOpacity="0.8" />
          {/* Bar Chart */}
          {[28, 46, 36, 54, 42, 60].map((h, i) => (
            <rect
              key={i}
              x={50 + i * 18}
              y={136 - h}
              width="11"
              height={h}
              rx="3"
              fill={i === 5 ? '#34D399' : i % 2 === 0 ? '#10B981' : '#FBBF24'}
            />
          ))}
          {/* Film & Donut Widget */}
          <circle cx="204" cy="96" r="24" stroke="#10B981" strokeWidth="8" strokeOpacity="0.25" />
          <path
            d="M204 72 A24 24 0 1 1 182 106"
            stroke="#34D399"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <polygon points="200,89 213,96 200,103" fill="#FFFFFF" />
        </svg>
      );

    case 'queue':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          {/* Service Kiosk Card */}
          <rect x="34" y="34" width="120" height="112" rx="14" fill="var(--color-surface)" stroke="var(--color-border-emerald)" strokeWidth="2" />
          <rect x="48" y="48" width="52" height="8" rx="4" fill="var(--color-primary)" />
          <rect x="48" y="64" width="92" height="28" rx="8" fill="var(--color-section-bg)" stroke="var(--color-border-emerald)" strokeWidth="1.5" />
          <rect x="58" y="74" width="36" height="8" rx="4" fill="#064E3B" />
          <circle cx="124" cy="78" r="5" fill="#10B981" />
          <rect x="48" y="102" width="92" height="12" rx="6" fill="#E5E7EB" fillOpacity="0.7" />
          <rect x="48" y="122" width="68" height="12" rx="6" fill="#D1FAE5" />
          {/* Token Badge */}
          <rect x="174" y="38" width="74" height="50" rx="12" fill="#087443" />
          <rect x="186" y="50" width="28" height="5" rx="2.5" fill="#A7F3D0" />
          <rect x="186" y="62" width="48" height="12" rx="4" fill="#FFFFFF" />
          {/* Flow Dots */}
          <circle cx="186" cy="126" r="10" fill="#10B981" />
          <circle cx="212" cy="126" r="10" fill="#34D399" />
          <circle cx="238" cy="126" r="10" fill="#A7F3D0" />
        </svg>
      );

    case 'pollution':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          {/* IoT Signal Arcs */}
          <path d="M104 42 C118 28 142 28 156 42" stroke="#10B981" strokeWidth="3" strokeLinecap="round" />
          <path d="M114 52 C123 43 137 43 146 52" stroke="#087443" strokeWidth="3" strokeLinecap="round" />
          {/* Sensor Pole + Solar Module */}
          <rect x="125" y="68" width="10" height="78" rx="4" fill="#064E3B" />
          <rect x="96" y="58" width="68" height="22" rx="6" fill="#087443" />
          <rect x="108" y="88" width="44" height="32" rx="8" fill="var(--color-surface)" stroke="#10B981" strokeWidth="2" />
          <circle cx="130" cy="104" r="7" fill="var(--color-mint)" />
          <circle cx="130" cy="104" r="3" fill="var(--color-primary)" />
          {/* Telemetry Card */}
          <rect x="176" y="88" width="76" height="54" rx="12" fill="var(--color-surface)" stroke="var(--color-border-emerald)" strokeWidth="2" />
          <path
            d="M188 124 L200 112 L212 118 L226 102 L240 108"
            stroke="var(--color-primary)"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="188" y="130" width="42" height="4" rx="2" fill="#A7F3D0" />
        </svg>
      );

    case 'marketplace':
      return (
        <svg viewBox="0 0 280 180" fill="none" className={`h-full w-full ${className}`} aria-hidden="true">
          <rect width="280" height="180" rx="16" fill="var(--color-section-bg)" />
          {/* Storefront Card */}
          <rect x="56" y="34" width="168" height="114" rx="14" fill="var(--color-surface)" stroke="var(--color-border-emerald)" strokeWidth="2" />
          {/* Awning Stripes */}
          <path d="M56 34 H224 V56 H56 Z" fill="#087443" />
          <rect x="74" y="34" width="22" height="22" fill="#10B981" />
          <rect x="118" y="34" width="22" height="22" fill="#10B981" />
          <rect x="162" y="34" width="22" height="22" fill="#10B981" />
          {/* Product Tiles */}
          <rect x="72" y="70" width="60" height="62" rx="10" fill="var(--color-section-bg)" stroke="var(--color-border-emerald)" strokeWidth="1.5" />
          <rect x="82" y="80" width="40" height="26" rx="6" fill="#10B981" fillOpacity="0.25" />
          <rect x="82" y="114" width="32" height="6" rx="3" fill="var(--color-primary)" />
          <rect x="148" y="70" width="60" height="62" rx="10" fill="var(--color-section-bg)" stroke="var(--color-border-emerald)" strokeWidth="1.5" />
          <circle cx="178" cy="93" r="13" fill="#087443" fillOpacity="0.22" />
          <rect x="158" y="114" width="40" height="6" rx="3" fill="#10B981" />
        </svg>
      );
  }
};
