import { format, parseISO } from "date-fns";

export function formatMYR(amount: number): string {
  return `RM ${amount.toFixed(2)}`;
}

export function formatMYRFull(amount: number): string {
  return `RM ${amount.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateMY(isoDate: string): string {
  return format(parseISO(isoDate), "dd/MM/yyyy");
}

export function formatDateTimeMY(isoDate: string): string {
  return format(parseISO(isoDate), "dd/MM/yyyy HH:mm");
}

export function toISODate(date: Date = new Date()): string {
  return format(date, "yyyy-MM-dd");
}

export function toISODateTime(date: Date = new Date()): string {
  return date.toISOString();
}
