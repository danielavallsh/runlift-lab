import React from 'react';
import { IllustrationKey } from '../types/workout';

interface Props {
  type: IllustrationKey;
  className?: string;
}

export const ExerciseIllustration: React.FC<Props> = ({ type, className = 'w-full h-36' }) => {
  return (
    <div className={`relative flex items-center justify-center rounded-xl bg-slate-900/90 border border-slate-800 overflow-hidden ${className}`}>
      <svg viewBox="0 0 240 140" className="w-full h-full max-w-[240px]">
        {/* Línea de suelo */}
        <line x1="20" y1="122" x2="220" y2="122" stroke="#334155" strokeWidth="2" strokeLinecap="round" />

        {type === 'squat' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="115" cy="34" r="10" fill="#60a5fa" />
            <path d="M115 46 L102 78 L132 82 L124 120" />
            <path d="M102 78 L88 96 L94 120" stroke="#3b82f6" />
            <path d="M112 54 L132 60 L132 48" />
            {/* Mancuerna Goblet */}
            <rect x="128" y="42" width="12" height="18" rx="3" fill="#10b981" stroke="none" />
          </g>
        )}

        {(type === 'rdl' || type === 'single_leg_rdl') && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="152" cy="54" r="10" fill="#60a5fa" />
            <path d="M142 58 L98 68 L104 120" />
            {type === 'single_leg_rdl' && <path d="M98 68 L68 118" stroke="#3b82f6" strokeDasharray="4 4" />}
            <path d="M135 60 L135 95" />
            {/* Barra / Discos */}
            <circle cx="135" cy="98" r="9" fill="#10b981" stroke="none" />
            <line x1="122" y1="98" x2="148" y2="98" stroke="#34d399" strokeWidth="3" />
          </g>
        )}

        {type === 'lunge' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="118" cy="32" r="10" fill="#60a5fa" />
            <path d="M118 44 L118 78 L150 82 L150 120" />
            <path d="M118 78 L86 98 L68 98" stroke="#3b82f6" />
            <path d="M118 52 L118 82" />
            <rect x="111" y="80" width="14" height="8" rx="2" fill="#10b981" stroke="none" />
          </g>
        )}

        {type === 'glute_bridge' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="56" cy="112" r="9" fill="#60a5fa" />
            <path d="M66 116 L124 84 L164 88 L174 120" />
            {/* Barra en cadera */}
            <circle cx="124" cy="78" r="8" fill="#10b981" stroke="none" />
          </g>
        )}

        {type === 'calf_raise' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="120" cy="24" r="10" fill="#60a5fa" />
            <path d="M120 36 L120 74 L120 112 L132 120" />
            <path d="M120 46 L120 76" />
            <rect x="113" y="75" width="14" height="8" rx="2" fill="#10b981" stroke="none" />
            <path d="M145 110 L145 95" stroke="#10b981" strokeWidth="2.5" />
          </g>
        )}

        {(type === 'plank' || type === 'side_plank') && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="62" cy="84" r="9" fill="#60a5fa" />
            <path d="M72 88 L182 114" />
            <path d="M82 91 L82 118 L98 118" />
            <line x1="182" y1="114" x2="182" y2="120" />
          </g>
        )}

        {type === 'row' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="148" cy="48" r="10" fill="#60a5fa" />
            <path d="M138 54 L100 72 L106 120" />
            <path d="M130 58 L116 74 L128 84" />
            <rect x="122" y="80" width="14" height="8" rx="2" fill="#10b981" stroke="none" />
          </g>
        )}

        {type === 'shoulder_press' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="120" cy="42" r="10" fill="#60a5fa" />
            <path d="M120 54 L120 88 L112 120" />
            <path d="M120 88 L128 120" />
            <path d="M104 60 L104 28" />
            <path d="M136 60 L136 28" />
            <rect x="97" y="22" width="14" height="7" rx="2" fill="#10b981" stroke="none" />
            <rect x="129" y="22" width="14" height="7" rx="2" fill="#10b981" stroke="none" />
          </g>
        )}

        {type === 'floor_press' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="58" cy="112" r="9" fill="#60a5fa" />
            <path d="M68 117 L135 117 L158 92 L176 120" />
            <path d="M92 117 L92 78" />
            <rect x="84" y="72" width="16" height="7" rx="2" fill="#10b981" stroke="none" />
          </g>
        )}

        {(type === 'bicep_curl' || type === 'tricep_ext') && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="120" cy="34" r="10" fill="#60a5fa" />
            <path d="M120 46 L120 84 L114 120" />
            <path d="M120 84 L126 120" />
            {type === 'bicep_curl' ? (
              <path d="M120 54 L122 76 L138 62" />
            ) : (
              <path d="M120 52 L124 24 L112 36" />
            )}
            <rect
              x={type === 'bicep_curl' ? '132' : '104'}
              y={type === 'bicep_curl' ? '56' : '32'}
              width="14"
              height="7"
              rx="2"
              fill="#10b981"
              stroke="none"
            />
          </g>
        )}

        {type === 'bird_dog' && (
          <g stroke="#60a5fa" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <circle cx="88" cy="76" r="8" fill="#60a5fa" />
            <path d="M96 80 L146 80" />
            {/* Brazo y pierna extendidos */}
            <path d="M98 80 L54 74" stroke="#10b981" />
            <path d="M146 80 L194 74" stroke="#10b981" />
            {/* Apoyos */}
            <path d="M102 80 L102 120" />
            <path d="M142 80 L142 120 L156 120" />
          </g>
        )}
      </svg>
      <span className="absolute bottom-2 right-2.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 bg-slate-950/70 px-2 py-0.5 rounded">
        Esquema técnico
      </span>
    </div>
  );
};
