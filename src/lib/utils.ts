import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const getCookie = (key: string): string | null => {
  if (typeof document === 'undefined') return null;
  return document.cookie
    .split('; ')
    .map((entry) => entry.split(/=(.*)/s).map(decodeURIComponent))
    .reduce<Record<string, string>>((acc, [name, value = '']) => {
      if (name) acc[name] = value;
      return acc;
    }, {})[key] ?? null;
};
