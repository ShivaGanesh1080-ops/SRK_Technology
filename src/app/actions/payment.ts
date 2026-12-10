'use server'

import { prisma } from "@/lib/prisma"
import Razorpay from 'razorpay'
import crypto from 'crypto'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_placeholder',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'placeholder_secret'
})

function verifyHmacSha256(payload: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(payload).digest('hex')
  const a = Buffer.from(expected, 'utf8')
  const b = Buffer.from(signature || '', 'utf8')
  if (a.length !== b.length) return false
  return crypto.timingSafeEqual(a, b)
}

export async function createRazorpayOrder(workshopId: string, certificateName?: string) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Unauthorized. Please log in first.' }

    const dbUser = await prisma.user.findUnique({ where: { supabaseAuthId: user.id } })
    if (!dbUser) return { error: 'User profile not found in database. Please complete setup.' }

    const workshop = await prisma.workshop.findUnique({
      where: { id: workshopId },
      include: {
        _count: {
          select: { registrations: { where: { status: { in: ['CONFIRMED', 'PENDING_REVIEW', 'COMPLETED'] } } } }
        }
      }
    })

    if (!workshop) return { error: 'Workshop not found' }
    if (workshop.price <= 0) return { error: 'Workshop is free' }
    if (workshop.status !== 'PUBLISHED') return { error: 'Workshop is not available' }
    if (new Date(workshop.registrationDeadline) < new Date()) return { error: 'Registration deadline has passed' }
    if (workshop._count.registrations >= workshop.capacity) return { error: 'Workshop is full' }

    const existingReg = await prisma.registration.findUnique({
      where: {
        userId_workshopId: {
          userId: dbUser.id,
          workshopId: workshop.id
        }
      }
    })

    if (existingReg && (existingReg.status === 'CONFIRMED' || existingReg.status === 'COMPLETED')) {
      return { error: 'You are already registered and confirmed for this workshop.' }
    }

    const options = {
      amount: Math.round(workshop.price * 100), // amount in paise
      currency: "INR",
      receipt: `receipt_ws_${workshop.id.substring(0, 8)}_${Date.now()}`,
      notes: {
        userId: dbUser.id,
        workshopId: workshop.id,
        certificateName: (certificateName || '').trim()
      }
    }

    const order = await razorpay.orders.create(options)
    return {
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id: process.env.RAZORPAY_KEY_ID
    }
  } catch (error: any) {
    console.error("Razorpay order creation failed:", error)
    return { error: error?.message || 'Failed to create payment order' }
  }
}

export async function verifyRazorpayPayment(
  razorpay_payment_id: string,
  razorpay_order_id: string,
  razorpay_signature: string,
  workshopId: string,
  certificateName: string
) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Unauthorized' }

    const dbUser = await prisma.user.findUnique({ where: { supabaseAuthId: user.id } })
    if (!dbUser) return { error: 'User not found in database' }

    const secret = process.env.RAZORPAY_KEY_SECRET
    if (!secret) {
      return { error: 'Server payment secret is not configured.' }
    }

    const text = `${razorpay_order_id}|${razorpay_payment_id}`
    if (!verifyHmacSha256(text, razorpay_signature, secret)) {
      return { error: 'Payment verification failed. Invalid signature.' }
    }

    let alreadyConfirmed = false

    const registration = await prisma.$transaction(async (tx) => {
      const lockedWorkshop = await tx.$queryRaw<Array<{ id: string; status: string; capacity: number; slug: string; title: string; price: number }>>`
        SELECT id, status, capacity, slug, title, price
        FROM "Workshop"
        WHERE id = ${workshopId}
        FOR UPDATE
      `

      if (!lockedWorkshop || lockedWorkshop.length === 0) {
        throw new Error('Workshop not found.')
      }

      const ws = lockedWorkshop[0]
      const existing = await tx.registration.findUnique({
        where: {
          userId_workshopId: {
            userId: dbUser.id,
            workshopId: workshopId
          }
        },
        include: { workshop: true }
      })

      if (existing && (existing.status === 'CONFIRMED' || existing.status === 'COMPLETED')) {
        alreadyConfirmed = true
        return existing
      }

      const activeCount = await tx.registration.count({
        where: {
          workshopId: ws.id,
          status: { in: ['CONFIRMED', 'PENDING_REVIEW', 'COMPLETED'] }
        }
      })

      // Only enforce capacity if this user wasn't already holding a PENDING_REVIEW slot
      if (!existing && activeCount >= ws.capacity) {
        throw new Error('This workshop reached full capacity. Contact support with your payment ID for a refund.')
      }

      return await tx.registration.upsert({
        where: {
          userId_workshopId: {
            userId: dbUser.id,
            workshopId: workshopId
          }
        },
        update: {
          status: 'CONFIRMED',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          certificateName: certificateName.trim() || undefined
        },
        create: {
          userId: dbUser.id,
          workshopId: workshopId,
          status: 'CONFIRMED',
          razorpayOrderId: razorpay_order_id,
          razorpayPaymentId: razorpay_payment_id,
          razorpaySignature: razorpay_signature,
          certificateName: certificateName.trim() || null
        },
        include: {
          workshop: true
        }
      })
    }, {
      maxWait: 5000,
      timeout: 10000
    })

    if (!alreadyConfirmed) {
      try {
        const { sendApprovalEmail } = await import('@/lib/email')
        const host = process.env.NEXT_PUBLIC_SITE_URL || 'https://srktechnology.in'
        const demoUrl = `${host}/student/certificate/demo`
        const receiptUrl = `${host}/student/receipt/${registration.id}`
        const dashboardUrl = `${host}/student`

        const studentProfile = await prisma.studentProfile.findUnique({ where: { userId: dbUser.id } })
        const studentName = registration.certificateName || studentProfile?.fullName || user.email || 'Student'

        await sendApprovalEmail(
          user.email || dbUser.email,
          studentName,
          registration.workshop.title,
          demoUrl,
          {
            receiptNumber: `REC-${registration.id.slice(0, 8).toUpperCase()}`,
            amountPaid: `₹${registration.workshop.price.toFixed(2)}`,
            paymentMethod: 'Razorpay Online Payment',
            razorpayPaymentId: razorpay_payment_id,
            razorpayOrderId: razorpay_order_id,
            paidAt: new Date(registration.updatedAt).toLocaleString('en-IN', {
              timeZone: 'Asia/Kolkata',
              dateStyle: 'medium',
              timeStyle: 'short'
            }),
            receiptUrl,
            dashboardUrl
          }
        )
      } catch (e) {
        console.error("Failed to send approval receipt email after payment:", e)
      }
    }

    revalidatePath('/student')
    revalidatePath('/admin/applications')
    revalidatePath(`/workshops/${registration.workshop.slug}`)

    return { success: true, registrationId: registration.id }
  } catch (err: any) {
    console.error("Critical error in verifyRazorpayPayment:", err)
    return { error: err.message || "An unexpected server error occurred." }
  }
}
