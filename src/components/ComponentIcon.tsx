import React from 'react';

interface Props {
  typeId: string;
  className?: string;
}

export const ComponentIcon: React.FC<Props> = ({ typeId, className = 'w-10 h-10' }) => {
  switch (typeId) {
    case 'bld_townhouse':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M10 22L24 11L38 22V39H10V22Z" fill="#C45D47" stroke="#334155" strokeWidth="1.6" />
          <path d="M8 23L24 10L40 23" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="20" y="28" width="8" height="11" rx="1" fill="#334155" />
          <rect x="14" y="21" width="5" height="5" rx="0.8" fill="#E2E8F0" />
          <rect x="29" y="21" width="5" height="5" rx="0.8" fill="#E2E8F0" />
          <rect x="30" y="10" width="4" height="7" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'bld_cafe':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="9" y="13" width="30" height="26" rx="1.5" fill="#F3EFE6" stroke="#334155" strokeWidth="1.6" />
          <path d="M7 24H41L38 30H10L7 24Z" fill="#D97706" stroke="#334155" strokeWidth="1.5" />
          <path d="M14 24L13 30M21 24V30M27 24V30M34 24L35 30" stroke="#FFFBEB" strokeWidth="2" />
          <rect x="14" y="16" width="6" height="5" rx="0.8" fill="#64748B" />
          <rect x="28" y="16" width="6" height="5" rx="0.8" fill="#64748B" />
          <rect x="18" y="31" width="12" height="8" fill="#93C5FD" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'bld_apartment':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="12" y="9" width="24" height="31" rx="1.5" fill="#E2DED5" stroke="#334155" strokeWidth="1.6" />
          <rect x="16" y="13" width="5" height="4" fill="#475569" />
          <rect x="27" y="13" width="5" height="4" fill="#475569" />
          <rect x="16" y="20" width="5" height="4" fill="#475569" />
          <rect x="27" y="20" width="5" height="4" fill="#475569" />
          <rect x="16" y="27" width="5" height="4" fill="#475569" />
          <rect x="27" y="27" width="5" height="4" fill="#475569" />
          <rect x="20" y="34" width="8" height="6" fill="#334155" />
          <rect x="15" y="6" width="9" height="3" fill="#94A3B8" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'bld_office':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <line x1="24" y1="4" x2="24" y2="11" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <rect x="17" y="11" width="14" height="10" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.5" />
          <rect x="13" y="21" width="22" height="19" fill="#3B82F6" stroke="#1E3A8A" strokeWidth="1.5" />
          <path d="M18 21V40M24 11V40M30 21V40" stroke="#DBEAFE" strokeWidth="1.2" />
          <path d="M13 28H35M13 34H35" stroke="#DBEAFE" strokeWidth="1.2" />
        </svg>
      );
    case 'bld_civic':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M16 18C16 12.5 32 12.5 32 18" fill="#4B9384" stroke="#1E293B" strokeWidth="1.5" />
          <line x1="24" y1="8" x2="24" y2="13" stroke="#1E293B" strokeWidth="1.6" />
          <rect x="9" y="18" width="30" height="4" fill="#E6E0D4" stroke="#334155" strokeWidth="1.4" />
          <rect x="11" y="22" width="26" height="15" fill="#F1EBE0" stroke="#334155" strokeWidth="1.4" />
          <line x1="15" y1="22" x2="15" y2="37" stroke="#64748B" strokeWidth="2" />
          <line x1="21" y1="22" x2="21" y2="37" stroke="#64748B" strokeWidth="2" />
          <line x1="27" y1="22" x2="27" y2="37" stroke="#64748B" strokeWidth="2" />
          <line x1="33" y1="22" x2="33" y2="37" stroke="#64748B" strokeWidth="2" />
          <rect x="7" y="37" width="34" height="3" fill="#CBD5E1" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'bld_tech':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="9" y="22" width="30" height="17" rx="1.5" fill="#F1F5F9" stroke="#334155" strokeWidth="1.5" />
          <path d="M8 22L24 14L40 22" fill="#9B6B43" stroke="#334155" strokeWidth="1.5" />
          <rect x="13" y="12" width="11" height="7" transform="rotate(-12 13 12)" fill="#1E40AF" stroke="#93C5FD" strokeWidth="1.2" />
          <rect x="26" y="12" width="11" height="7" transform="rotate(-12 26 12)" fill="#1E40AF" stroke="#93C5FD" strokeWidth="1.2" />
          <rect x="14" y="26" width="20" height="8" rx="1" fill="#38BDF8" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'bld_hospital':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="9" y="12" width="30" height="27" rx="1.5" fill="#F8FAFC" stroke="#334155" strokeWidth="1.6" />
          <rect x="14" y="8" width="20" height="5" rx="1" fill="#CBD5E1" stroke="#334155" strokeWidth="1.3" />
          <path d="M24 16V26M19 21H29" stroke="#DC2626" strokeWidth="3.2" strokeLinecap="round" />
          <rect x="13" y="30" width="6" height="9" fill="#475569" />
          <rect x="29" y="30" width="6" height="9" fill="#475569" />
          <rect x="21" y="31" width="6" height="8" fill="#93C5FD" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'bld_school':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="21" width="32" height="17" rx="1" fill="#C45D47" stroke="#334155" strokeWidth="1.5" />
          <path d="M6 21L24 12L42 21H6Z" fill="#3B4554" stroke="#1E293B" strokeWidth="1.4" />
          <rect x="21" y="7" width="6" height="6" fill="#E2E8F0" stroke="#334155" strokeWidth="1.2" />
          <rect x="19" y="25" width="10" height="13" fill="#E6E0D4" stroke="#334155" strokeWidth="1.3" />
          <rect x="12" y="25" width="4" height="5" fill="#93C5FD" />
          <rect x="32" y="25" width="4" height="5" fill="#93C5FD" />
        </svg>
      );
    case 'bld_firestation':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="10" y="10" width="8" height="29" fill="#B95A46" stroke="#334155" strokeWidth="1.4" />
          <rect x="18" y="18" width="20" height="21" fill="#C45D47" stroke="#334155" strokeWidth="1.5" />
          <circle cx="14" cy="14" r="2" fill="#EF4444" />
          <rect x="21" y="27" width="6" height="12" rx="0.8" fill="#DC2626" stroke="#1E293B" strokeWidth="1.2" />
          <rect x="29" y="27" width="6" height="12" rx="0.8" fill="#DC2626" stroke="#1E293B" strokeWidth="1.2" />
          <rect x="21" y="21" width="14" height="4" fill="#93C5FD" />
        </svg>
      );
    case 'bld_police':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="10" y="16" width="28" height="23" rx="1.5" fill="#E6E0D4" stroke="#334155" strokeWidth="1.5" />
          <rect x="10" y="19" width="28" height="4" fill="#1D4ED8" />
          <line x1="31" y1="8" x2="31" y2="16" stroke="#334155" strokeWidth="1.8" />
          <circle cx="31" cy="8" r="2" fill="#3B82F6" />
          <rect x="19" y="29" width="10" height="10" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.2" />
          <rect x="13" y="26" width="4" height="5" fill="#475569" />
          <rect x="31" y="26" width="4" height="5" fill="#475569" />
        </svg>
      );
    case 'bld_library':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="12" y="26" width="24" height="12" fill="#60A5FA" stroke="#1E3A8A" strokeWidth="1.4" />
          <rect x="7" y="14" width="34" height="12" rx="1" fill="#F1EBE0" stroke="#334155" strokeWidth="1.5" />
          <rect x="7" y="12" width="34" height="3" fill="#4D8F4F" />
          <path d="M13 15V25M19 15V25M25 15V25M31 15V25M37 15V25" stroke="#9B6B43" strokeWidth="1.8" />
          <rect x="10" y="37" width="28" height="3" fill="#CBD5E1" />
        </svg>
      );
    case 'bld_hotel':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <line x1="24" y1="5" x2="24" y2="11" stroke="#D4A853" strokeWidth="2" />
          <rect x="17" y="11" width="14" height="7" fill="#E6E0D4" stroke="#334155" strokeWidth="1.4" />
          <rect x="13" y="18" width="22" height="21" fill="#E6E0D4" stroke="#334155" strokeWidth="1.5" />
          <path d="M18 18V36M24 18V36M30 18V36" stroke="#D4A853" strokeWidth="2" />
          <rect x="18" y="34" width="12" height="5" fill="#DC2626" />
        </svg>
      );
    case 'bld_market':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M9 24C9 14 39 14 39 24" fill="#93C5FD" stroke="#334155" strokeWidth="1.6" />
          <rect x="9" y="24" width="30" height="10" fill="#B95A46" stroke="#334155" strokeWidth="1.5" />
          <rect x="11" y="33" width="11" height="5" fill="#D97706" stroke="#334155" strokeWidth="1.2" />
          <rect x="26" y="33" width="11" height="5" fill="#16A34A" stroke="#334155" strokeWidth="1.2" />
        </svg>
      );
    case 'road_street':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="12" width="32" height="24" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
          <rect x="8" y="16" width="32" height="16" fill="#3B424C" />
          <line x1="12" y1="24" x2="18" y2="24" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
          <line x1="22" y1="24" x2="26" y2="24" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
          <line x1="30" y1="24" x2="36" y2="24" stroke="#F8FAFC" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'road_avenue':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="10" width="32" height="28" rx="2" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
          <rect x="8" y="13" width="32" height="22" fill="#334155" />
          <rect x="10" y="22" width="28" height="4" rx="2" fill="#4D8F4F" stroke="#E2E8F0" strokeWidth="1" />
        </svg>
      );
    case 'road_roundabout':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="8" width="32" height="32" rx="3" fill="#CBD5E1" stroke="#475569" strokeWidth="1.4" />
          <circle cx="24" cy="24" r="13" fill="#3B424C" />
          <rect x="20" y="6" width="8" height="8" fill="#3B424C" />
          <rect x="20" y="34" width="8" height="8" fill="#3B424C" />
          <rect x="6" y="20" width="8" height="8" fill="#3B424C" />
          <rect x="34" y="20" width="8" height="8" fill="#3B424C" />
          <circle cx="24" cy="24" r="6" fill="#4D8F4F" stroke="#E2E8F0" strokeWidth="1.4" />
        </svg>
      );
    case 'road_plaza':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="10" width="32" height="28" rx="2" fill="#D4D0C7" stroke="#64748B" strokeWidth="1.5" />
          <path d="M18 10V38M30 10V38M8 20H40M8 28H40" stroke="#94A3B8" strokeWidth="1" />
          <circle cx="24" cy="24" r="5" fill="#4D8F4F" stroke="#475569" strokeWidth="1.4" />
        </svg>
      );
    case 'nat_oak':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="22" y="27" width="4" height="13" rx="1" fill="#78533A" />
          <circle cx="24" cy="19" r="10" fill="#4D8F4F" stroke="#2D5A31" strokeWidth="1.5" />
          <circle cx="17" cy="22" r="6.5" fill="#3B7440" />
          <circle cx="31" cy="22" r="6" fill="#5BA45E" />
        </svg>
      );
    case 'nat_pine':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="22" y="32" width="4" height="8" fill="#78533A" />
          <path d="M24 8L34 21H14L24 8Z" fill="#3B7440" stroke="#1E4624" strokeWidth="1.3" />
          <path d="M24 15L36 28H12L24 15Z" fill="#2D6443" stroke="#1E4624" strokeWidth="1.3" />
          <path d="M24 22L38 34H10L24 22Z" fill="#255438" stroke="#1E4624" strokeWidth="1.3" />
        </svg>
      );
    case 'nat_cherry':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M23 40L21 27L27 21" stroke="#6B4C38" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="18" r="9" fill="#F19CB8" stroke="#BE185D" strokeWidth="1.3" />
          <circle cx="16" cy="22" r="6" fill="#F8C3D5" />
          <circle cx="31" cy="21" r="6.5" fill="#F19CB8" />
        </svg>
      );
    case 'nat_park':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="8" width="32" height="32" rx="3" fill="#6AA86A" stroke="#2D5A31" strokeWidth="1.5" />
          <path d="M24 8V40M8 24H40" stroke="#E6E0D4" strokeWidth="4" />
          <circle cx="24" cy="24" r="7" fill="#38BDF8" stroke="#E6E0D4" strokeWidth="2" />
          <circle cx="24" cy="24" r="2.2" fill="#F8FAFC" />
        </svg>
      );
    case 'nat_pond':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="8" y="8" width="32" height="32" rx="3" fill="#6AA86A" stroke="#2D5A31" strokeWidth="1.5" />
          <ellipse cx="22" cy="25" rx="11" ry="9" fill="#0EA5E9" stroke="#E2E8F0" strokeWidth="1.5" />
          <rect x="25" y="22" width="12" height="5" rx="1" fill="#9B6B43" stroke="#451A03" strokeWidth="1.1" />
          <circle cx="17" cy="23" r="2.3" fill="#2D6443" />
        </svg>
      );
    case 'inf_turbine':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <line x1="24" y1="20" x2="24" y2="40" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <path d="M24 20L15 10M24 20L36 16M24 20L21 32" stroke="#334155" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="20" r="3" fill="#94A3B8" stroke="#1E293B" strokeWidth="1.4" />
          <rect x="18" y="38" width="12" height="3" rx="1" fill="#94A3B8" />
        </svg>
      );
    case 'inf_water_tower':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M18 25L14 40M30 25L34 40M24 25V40" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
          <path d="M16 33H32" stroke="#334155" strokeWidth="1.6" />
          <rect x="15" y="14" width="18" height="12" rx="1.5" fill="#CBD5E1" stroke="#334155" strokeWidth="1.6" />
          <path d="M14 14L24 7L34 14H14Z" fill="#4B9384" stroke="#334155" strokeWidth="1.5" />
        </svg>
      );
    case 'inf_clocktower':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M18 15L24 6L30 15H18Z" fill="#4B9384" stroke="#1E293B" strokeWidth="1.5" />
          <rect x="17" y="15" width="14" height="9" fill="#E6E0D4" stroke="#334155" strokeWidth="1.5" />
          <circle cx="24" cy="19.5" r="3" fill="#FFFBEB" stroke="#334155" strokeWidth="1.2" />
          <rect x="18" y="24" width="12" height="16" fill="#C45D47" stroke="#334155" strokeWidth="1.5" />
        </svg>
      );
    case 'inf_metro':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="10" y="32" width="28" height="7" rx="1.5" fill="#CBD5E1" stroke="#334155" strokeWidth="1.4" />
          <path d="M13 32C13 21 35 21 35 32" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="1.8" />
          <line x1="36" y1="13" x2="36" y2="33" stroke="#334155" strokeWidth="2" />
          <rect x="32" y="11" width="8" height="6" rx="1" fill="#2563EB" stroke="#1E3A8A" strokeWidth="1.2" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="12" y="12" width="24" height="24" rx="3" fill="#94A3B8" />
        </svg>
      );
  }
};
