import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db, schema } from '../../../db/client'

/**
 * Public endpoint behind the booking form. Writes into `cms.bookings`.
 * The mail send is awaited on purpose: a response that returns first lets the
 * serverless function freeze, and most notification emails never leave.
 */
export const maxDuration = 20

export async function POST(request: Request) {
  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'invalid body' }, { status: 400 })
  }

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const phone = typeof body.phone === 'string' ? body.phone.trim() : ''

  if (name.length < 2 || name.length > 120) {
    return NextResponse.json({ error: 'invalid name' }, { status: 400 })
  }
  if (!/^[\d\s+()-]{6,24}$/.test(phone)) {
    return NextResponse.json({ error: 'invalid phone' }, { status: 400 })
  }

  const email = typeof body.email === 'string' && body.email.includes('@') ? body.email.trim() : null
  const message = typeof body.message === 'string' ? body.message.slice(0, 2000) : null
  const locale = typeof body.locale === 'string' ? body.locale.slice(0, 5) : null
  const sourcePath = typeof body.sourcePath === 'string' ? body.sourcePath.slice(0, 300) : null

  // Accept either a slug string or a legacy numeric id (ignored — slug only).
  let serviceSlug: string | null = null
  if (typeof body.service === 'string' && body.service.trim()) {
    serviceSlug = body.service.trim().slice(0, 120)
  }

  try {
    await db().insert(schema.bookings).values({
      name,
      phone,
      email,
      message,
      locale,
      sourcePath,
      serviceSlug,
      status: 'new',
    })

    await notifyBooking({ name, phone, email, message, serviceSlug, locale, sourcePath })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'could not save' }, { status: 500 })
  }
}

async function notifyBooking(payload: {
  name: string
  phone: string
  email: string | null
  message: string | null
  serviceSlug: string | null
  locale: string | null
  sourcePath: string | null
}) {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) return

  const to = await notifyRecipients()
  if (to.length === 0) return

  const from = process.env.BOOKING_NOTIFY_FROM || 'Dream Dental <onboarding@resend.dev>'
  const lines = [
    `სახელი: ${payload.name}`,
    `ტელეფონი: ${payload.phone}`,
    payload.email ? `ელფოსტა: ${payload.email}` : null,
    payload.serviceSlug ? `სერვისი: ${payload.serviceSlug}` : null,
    payload.locale ? `ენა: ${payload.locale}` : null,
    payload.sourcePath ? `გვერდი: ${payload.sourcePath}` : null,
    payload.message ? `შეტყობინება:\n${payload.message}` : null,
  ].filter(Boolean)

  const messageBody = {
    from,
    to,
    subject: `ახალი ჯავშანი — ${payload.name}`,
    text: lines.join('\n'),
  }

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(messageBody),
      })
      if (response.ok) return
      const detail = await response.text()
      console.error('booking notify failed', response.status, detail.slice(0, 300))
      if (response.status < 500 && response.status !== 429) return
    } catch (error) {
      console.error('booking notify failed', error instanceof Error ? error.message : 'network')
    }
    if (attempt === 1) await new Promise((resolve) => setTimeout(resolve, 700))
  }
}

/** Clinic address from the admin, plus the backup address, both on every booking. */
async function notifyRecipients(): Promise<string[]> {
  let notify = ''
  let clinicEmail = ''
  try {
    const rows = await db()
      .select({ data: schema.singletons.data })
      .from(schema.singletons)
      .where(eq(schema.singletons.key, 'settings'))
      .limit(1)
    const contact = rows[0]?.data?.contact
    if (contact && typeof contact === 'object') {
      if ('bookingNotifyEmail' in contact && typeof contact.bookingNotifyEmail === 'string') {
        notify = contact.bookingNotifyEmail
      }
      if ('email' in contact && typeof contact.email === 'string') {
        clinicEmail = contact.email
      }
    }
  } catch {
    notify = ''
    clinicEmail = ''
  }

  const raw = [notify, clinicEmail, process.env.BOOKING_NOTIFY_TO || ''].join(',')
  const seen = new Set<string>()
  for (const part of raw.split(/[,;]+/)) {
    const email = part.trim().toLowerCase()
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) seen.add(email)
  }
  return [...seen]
}
