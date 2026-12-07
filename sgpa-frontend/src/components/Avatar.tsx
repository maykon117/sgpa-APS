import React from 'react';
import { initials } from '@/utils/format';

interface AvatarProps {
  name: string;
  avatarUrl?: string | null;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses: Record<NonNullable<AvatarProps['size']>, string> = {
  sm: 'h-8 w-8 text-[11px] rounded-full',
  md: 'h-12 w-12 text-sm rounded-xl',
  lg: 'h-16 w-16 text-lg rounded-2xl',
  xl: 'h-24 w-24 text-2xl rounded-2xl',
};

/**
 * Avatar do usuário (RF19 — foto de perfil).
 * Mostra a foto cadastrada quando existir; caso contrário, cai de volta
 * para o círculo de iniciais já usado em todo o app (mesmo visual de antes).
 */
export function Avatar({ name, avatarUrl, size = 'md', className = '' }: AvatarProps) {
  const base = `flex flex-shrink-0 items-center justify-center font-bold text-white ${sizeClasses[size]} ${className}`;

  if (avatarUrl) {
    return (
      <img
        src={avatarUrl}
        alt={`Foto de perfil de ${name}`}
        className={`${base} bg-slate-100 object-cover`}
      />
    );
  }

  return (
    <span className={`${base} bg-primary-600`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
