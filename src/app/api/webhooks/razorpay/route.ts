import { NextResponse } from 'next/server'
import crypto from 'crypto'
import Razorpay from 'razorpay'
import { prisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret',
})

function verifyWebhookSignature(rawBody: string, signature: string | null, secret: string): boolean {
  if (!signature) return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('hex')
  const a = Buffer.from(expected, 'utf8')
  const b = Buffer.from(signature, 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function POST(request: Request) {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
  if (!webhookSecret) {
    console.error('RAZORPAY_WEBHOOK_SECRET is not configured.')
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 })
  }

  const rawBody = await request.text()
  const signature = request.headers.get('x-razorpay-signature')

  if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 })
  }

  let event: any
  try {
    event = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
  }

  const eventType = event?.event as string | undefined
  if (eventType !== 'payment.captured' && eventType !== 'order.paid') {
    return NextResponse.json({ received: true, ignored: eventType || 'unknown' })
  }

  const paymentEntity = event?.payload?.payment?.entity
  const orderEntity = event?.payload?.order?.entity

  const paymentId = paymentEntity?.id as string | undefined
  const orderId = (paymentEntity?.order_id || orderEntity?.id) as string | undefined

  if (!paymentId || !orderId) {
    return NextResponse.json({ received: true, skipped: 'Missing payment or order ID' })
  }

  let notes: Record<string, string> =
    (paymentEntity?.notes && Object.keys(paymentEntity.notes).length > 0 ? paymentEntity.notes : null) ||
    (orderEntity?.notes && Object.keys(orderEntity.notes).length > 0 ? orderEntity.notes : null) ||
    {}

  // Fallback: fetch order notes directly from Razorpay if not included in webhook payload
  if ((!notes.userId || !notes.workshopId) && orderId) {
    try {
      const fetchedOrder: any = await razorpay.orders.fetch(orderId)
      if (fetchedOrder?.notes) {
        notes = fetchedOrder.notes
      }
    } catch (err) {
      console.error('Failed to fetch Razorpay order for webhook fallback:', err)
    }
  }

  const userId = notes.userId
  const workshopId = notes.workshopId
  const certificateName = notes.certificateName?.trim() || null

  if (!userId || !workshopId) {
    console.warn(`Razorpay webhook ${eventType} missing userId/workshopId in notes for order ${orderId}`)
    return NextResponse.json({ received: true, skipped: 'Missing metadata notes' })
  }

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      include: { studentProfile: true }
    })
    if (!dbUser) {
      return NextResponse.json({ received: true, skipped: 'User not found' })
    }

    const existing = await prisma.registration.findUnique({
      where: {
        userId_workshopId: {
          userId,
          workshopId
        }
      },
      include: { workshop: true }
    })

    if (existing && (existing.status === 'CONFIRMED' || existing.status === 'COMPLETED')) {
      return NextResponse.json({ received: true, status: 'already_confirmed', registrationId: existing.id })
    }

    const registration = await prisma.registration.upsert({
      where: {
        userId_workshopId: {
          userId,
          workshopId
        }
      },
      update: {
        status: 'CONFIRMED',
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        certificateName: certificateName || undefined
      },
      create: {
        userId,
        workshopId,
        status: 'CONFIRMED',
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        certificateName
      },
      include: {
        workshop: true
      }
    })

    // Dispatch verified payment receipt email
    try {
      const { sendApprovalEmail } = await import('@/lib/email')
      const host = process.env.NEXT_PUBLIC_SITE_URL || 'https://srktechnology.in'
      const studentName = registration.certificateName || dbUser.studentProfile?.fullName || dbUser.email
      const amountInRupees = typeof paymentEntity?.amount === 'number'
        ? (paymentEntity.amount / 100).toFixed(2)
        : registration.workshop.price.toFixed(2)

      await sendApprovalEmail(
        dbUser.email,
        studentName,
        registration.workshop.title,
        `${host}/student/certificate/demo`,
        {
          receiptNumber: `REC-${registration.id.slice(0, 8).toUpperCase()}`,
          amountPaid: `₹${amountInRupees}`,
          paymentMethod: 'Razorpay Online Payment',
          razorpayPaymentId: paymentId,
          razorpayOrderId: orderId,
          paidAt: new Date(registration.updatedAt).toLocaleString('en-IN', {
            timeZone: 'Asia/Kolkata',
            dateStyle: 'medium',
            timeStyle: 'short'
          }),
          receiptUrl: `${host}/student/receipt/${registration.id}`,
          dashboardUrl: `${host}/student`
        }
      )
    } catch (emailErr) {
      console.error('Webhook failed to send receipt email:', emailErr)
    }

    revalidatePath('/student')
    revalidatePath('/admin/applications')
    revalidatePath(`/workshops/${registration.workshop.slug}`)

    return NextResponse.json({ received: true, status: 'confirmed', registrationId: registration.id })
  } catch (err) {
    console.error('Error processing Razorpay webhook:', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
