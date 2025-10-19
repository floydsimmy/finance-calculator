"use client";

import { useState } from "react";
import type { CalcOutput } from "@/lib/calc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

type Result = CalcOutput | null;

export default function Home() {
  const [form, setForm] = useState({
    hours: "40", ratePerHour: "60", fixedCosts: "250",
    overheadPct: "15", taxPct: "20", discountPct: "0", currency: "GBP",
  });
  const [result, setResult] = useState<Result>(null);
  const [loading, setLoading] = useState(false);

  const onChange = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function calculate() {
    setLoading(true);
    try {
      const res = await fetch("/api/calc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hours: Number(form.hours),
          ratePerHour: Number(form.ratePerHour),
          fixedCosts: Number(form.fixedCosts),
          overheadPct: Number(form.overheadPct),
          taxPct: Number(form.taxPct),
          discountPct: Number(form.discountPct),
          currency: form.currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(JSON.stringify(data));
      if (!data || typeof data !== "object" || !("result" in data)) {
        throw new Error("Malformed response from /api/calc");
      }
      setResult((data as { result: CalcOutput }).result);
    } catch (e) {
      console.error(e);
      setResult(null);
      alert("Invalid input. Check your fields.");
    } finally { setLoading(false); }
  }

  const C = form.currency;

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <Card>
        <CardHeader><CardTitle>Financial Calculator</CardTitle></CardHeader>

        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* make each field a flex row so labels align — adjust w-32 to taste */}
          <div className="flex items-center space-x-3">
            <Label htmlFor="hours" className="w-32 text-right text-sm font-medium">Hours</Label>
            <Input id="hours" value={form.hours} onChange={onChange("hours")} inputMode="numeric" className="flex-1" />
          </div>

          <div className="flex items-center space-x-3">
            <Label htmlFor="rate" className="w-32 text-right text-sm font-medium">Rate per hour</Label>
            <Input id="rate" value={form.ratePerHour} onChange={onChange("ratePerHour")} inputMode="decimal" className="flex-1" />
          </div>

          <div className="flex items-center space-x-3">
            <Label htmlFor="fixed" className="w-32 text-right text-sm font-medium">Fixed costs</Label>
            <Input id="fixed" value={form.fixedCosts} onChange={onChange("fixedCosts")} inputMode="decimal" className="flex-1" />
          </div>

          <div className="flex items-center space-x-3">
            <Label htmlFor="overhead" className="w-32 text-right text-sm font-medium">Overhead %</Label>
            <Input id="overhead" value={form.overheadPct} onChange={onChange("overheadPct")} inputMode="decimal" className="flex-1" />
          </div>

          <div className="flex items-center space-x-3">
            <Label htmlFor="tax" className="w-32 text-right text-sm font-medium">Tax %</Label>
            <Input id="tax" value={form.taxPct} onChange={onChange("taxPct")} inputMode="decimal" className="flex-1" />
          </div>

          <div className="flex items-center space-x-3">
            <Label htmlFor="discount" className="w-32 text-right text-sm font-medium">Discount %</Label>
            <Input id="discount" value={form.discountPct} onChange={onChange("discountPct")} inputMode="decimal" className="flex-1" />
          </div>

          <div className="md:col-span-2 flex items-center space-x-3">
            <Label className="w-32 text-right text-sm font-medium">Currency</Label>
            <div className="flex-1">
              <Select value={form.currency} onValueChange={(v) => setForm(f => ({ ...f, currency: v }))}>
                <SelectTrigger><SelectValue placeholder="Currency" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="GBP">GBP £</SelectItem>
                  <SelectItem value="EUR">EUR €</SelectItem>
                  <SelectItem value="USD">USD $</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="md:col-span-2">
            <Button onClick={calculate} disabled={loading}>{loading ? "Calculating…" : "Calculate"}</Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader><CardTitle>Results</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>Subtotal: {C} {result.subtotal.toLocaleString()}</div>
            <div>Discount: {C} {result.discount.toLocaleString()}</div>
            <div>Pre-Tax: {C} {result.preTaxTotal.toLocaleString()}</div>
            <div>Tax: {C} {result.tax.toLocaleString()}</div>
            <div className="font-semibold">Grand Total: {C} {result.grandTotal.toLocaleString()}</div>
            <div>Break-even Hours: {result.breakEvenHours.toLocaleString()}</div>
          </CardContent>
        </Card>
      )}
    </main>
  );
}
