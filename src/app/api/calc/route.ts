import { NextResponse } from "next/server";

import { CalcInputSchema } from "@/lib/schema";
import { compute } from "@/lib/calc";

export const runtime = "edge";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = CalcInputSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.issues }, { status: 400 });
  }

  const { currency, ...calcInput } = parsed.data;
  const result = compute(calcInput);

  return NextResponse.json({ currency, input: parsed.data, result }, { status: 200 });
}
