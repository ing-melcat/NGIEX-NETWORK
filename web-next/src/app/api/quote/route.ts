import { NextResponse } from "next/server";

interface QuoteRow {
  label: string;
  value: string;
}

interface QuotePayload {
  division?: string;
  subject?: string;
  rows?: QuoteRow[];
  plainText?: string;
  timestamp?: string;
}

export async function POST(request: Request) {
  let body: QuotePayload;
  try {
    body = (await request.json()) as QuotePayload;
  } catch {
    return NextResponse.json(
      { ok: false, error: "JSON inválido en solicitud de cotización." },
      { status: 400 }
    );
  }

  const division = body.division === "cloud" || body.division === "customs" ? body.division : null;
  if (!division || !Array.isArray(body.rows) || body.rows.length === 0 || !body.plainText?.trim()) {
    return NextResponse.json(
      { ok: false, error: "Faltan campos requeridos (division, rows, plainText)." },
      { status: 400 }
    );
  }

  const stamp = Date.now().toString(36).toUpperCase().slice(-5);
  const prefix = division === "cloud" ? "CLD" : "CST";
  const quoteId = `NGX-${prefix}-${stamp}`;

  return NextResponse.json({
    ok: true,
    quoteId,
    division,
    receivedAt: new Date().toISOString()
  });
}
