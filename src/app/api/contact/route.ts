import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { Resend } from "resend";
import { env, emailIsConfigured } from "@/lib/env";
import { escapeHtml } from "@/lib/escape-html";
import { rateLimit } from "@/lib/rate-limit";
import { contactSchema, flattenContactErrors } from "@/lib/validation";

export const runtime = "nodejs";

export interface ContactSuccessResponse {
  ok: true;
}

export interface ContactErrorResponse {
  ok: false;
  message: string;
  fieldErrors?: Partial<Record<"name" | "email" | "message", string>>;
}

export type ContactResponse = ContactSuccessResponse | ContactErrorResponse;

function clientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0]!.trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(request: NextRequest): Promise<NextResponse<ContactResponse>> {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "That request was not valid JSON." },
      { status: 400 }
    );
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        message: "Please fix the highlighted fields.",
        fieldErrors: flattenContactErrors(parsed.error),
      },
      { status: 400 }
    );
  }
  const data = parsed.data;

  const ip = clientIp(request);
  const limit = await rateLimit(ip);
  if (!limit.ok) {
    return NextResponse.json(
      { ok: false, message: "Too many messages from you recently — please try again in a minute." },
      { status: 429, headers: { "Retry-After": "60" } }
    );
  }

  if (!emailIsConfigured) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Email sending isn't configured on this deployment yet. Please use the mailto link instead.",
      },
      { status: 503 }
    );
  }

  try {
    const resend = new Resend(env.RESEND_API_KEY);
    const { error } = await resend.emails.send({
      from: env.CONTACT_FROM_EMAIL!,
      to: env.CONTACT_TO_EMAIL!,
      replyTo: data.email,
      subject: `Hello from your portfolio — ${escapeHtml(data.name)}`,
      html: `
        <div style="font-family: Georgia, serif; line-height: 1.6; color: #1b1c1f;">
          <p><strong>From:</strong> ${escapeHtml(data.name)} (${escapeHtml(data.email)})</p>
          <p style="white-space: pre-wrap;">${escapeHtml(data.message)}</p>
        </div>
      `,
      text: `From: ${data.name} (${data.email})\n\n${data.message}`,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json(
        {
          ok: false,
          message: "The letter could not be sent. Please try again or email me directly.",
        },
        { status: 502 }
      );
    }
  } catch (error) {
    console.error("Contact send failed:", error);
    return NextResponse.json(
      {
        ok: false,
        message: "The letter could not be sent. Please try again or email me directly.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
