import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
export type CalcInput = {
  hours: number;           // e.g., 42
  ratePerHour: number;     // e.g., 65
  fixedCosts: number;      // e.g., 300 (software, tooling)
  overheadPct: number;     // e.g., 15 (%)
  taxPct: number;          // e.g., 20 (%)
  discountPct: number;     // e.g., 10 (%)
};

export type CalcOutput = {
  subtotal: number;
  discount: number;
  preTaxTotal: number;
  tax: number;
  grandTotal: number;
  breakEvenHours: number; // hours needed to cover fixedCosts + overhead
};

export function compute(input: CalcInput): CalcOutput {
  const { hours, ratePerHour, fixedCosts, overheadPct, taxPct, discountPct } = input;

  const labor = hours * ratePerHour;
  const overhead = (labor + fixedCosts) * (overheadPct / 100);
  const subtotal = labor + fixedCosts + overhead;

  const discount = subtotal * (discountPct / 100);
  const preTaxTotal = Math.max(0, subtotal - discount);

  const tax = preTaxTotal * (taxPct / 100);
  const grandTotal = preTaxTotal + tax;

  // break-even: find h where h*rate >= fixedCosts + overhead(h)
  // approximate by solving h = (fixedCosts) / (rate - rate*overheadPct/100)
  const effectiveRate = ratePerHour * (1 - overheadPct / 100);
  const breakEvenHours =
    effectiveRate > 0 ? Math.max(0, fixedCosts / effectiveRate) : Infinity;

  const round2 = (n: number) => Math.round(n * 100) / 100;
  return {
    subtotal: round2(subtotal),
    discount: round2(discount),
    preTaxTotal: round2(preTaxTotal),
    tax: round2(tax),
    grandTotal: round2(grandTotal),
    breakEvenHours: round2(breakEvenHours),
  };
}