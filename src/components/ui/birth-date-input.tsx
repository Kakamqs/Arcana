'use client';

import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';

interface BirthDateInputProps {
  id?: string;
  value: string; // 'YYYY-MM-DD' or ''
  onChange: (isoDate: string) => void;
  className?: string;
}

function isoToBr(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return '';
  return `${match[3]}/${match[2]}/${match[1]}`;
}

function brDigitsToIso(digits: string): string | null {
  if (digits.length !== 8) return null;
  const day = Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const year = Number(digits.slice(4, 8));

  if (year < 1900 || year > new Date().getFullYear()) return null;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() + 1 !== month ||
    probe.getUTCDate() !== day
  ) {
    return null;
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function formatMaskedBr(digits: string): string {
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4, 8)}`;
}

export function BirthDateInput({
  id,
  value,
  onChange,
  className,
}: BirthDateInputProps) {
  const [display, setDisplay] = useState<string>(() => isoToBr(value));

  useEffect(() => {
    const formatted = isoToBr(value);
    if (formatted) {
      setDisplay(formatted);
    } else if (!value && display.replace(/\D/g, '').length === 8) {
      setDisplay('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 8);
    setDisplay(formatMaskedBr(digits));

    if (digits.length === 0) {
      onChange('');
      return;
    }

    const iso = brDigitsToIso(digits);
    if (iso) {
      onChange(iso);
    }
  };

  return (
    <Input
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="bday"
      placeholder="DD/MM/AAAA"
      maxLength={10}
      value={display}
      onChange={handleChange}
      className={className}
    />
  );
}
