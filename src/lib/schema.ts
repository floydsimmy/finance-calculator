import { z } from "zod";

export const CalcInputSchema = z.object({
  hours: z.coerce.number().min(0).max(10000),
  ratePerHour: z.coerce.number().min(0).max(100000),
  fixedCosts: z.coerce.number().min(0).max(1_000_000),
  overheadPct: z.coerce.number().min(0).max(100),
  taxPct: z.coerce.number().min(0).max(100),
  discountPct: z.coerce.number().min(0).max(100),
  currency: z.enum(["GBP", "EUR", "USD"]).default("GBP"),
});
export type CalcInputDTO = z.infer<typeof CalcInputSchema>;