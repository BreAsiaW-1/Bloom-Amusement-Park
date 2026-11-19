
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const confirmation = request.nextUrl.searchParams.get("confirmation");

    if (!confirmation) {
      return NextResponse.json(
        { success: false, message: "Confirmation number is required." },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: {
        confirmationNumber: confirmation,
      },
      include: {
        customer: {
          select: {
            fullName: true,
            email: true,
          },
        },
        payment: {
          select: {
            method: true,
            status: true,
            amount: true,
          },
        },
        items: {
          include: {
            ticketType: {
              select: {
                name: true,
              },
            },
          },
        },
        addOns: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { success: false, message: "Booking not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      booking: {
        confirmationNumber: booking.confirmationNumber,
        status: booking.status,
        bookingDate: booking.bookingDate,
        visitDate: booking.visitDate,
        ticketTotal: Number(booking.ticketTotal),
        addOnTotal: Number(booking.addOnTotal),
        grandTotal: Number(booking.grandTotal),

        customer: booking.customer,

        payment: booking.payment
          ? {
              method: booking.payment.method,
              status: booking.payment.status,
              amount: Number(booking.payment.amount),
            }
          : null,

        items: booking.items.map((item) => ({
          ticketName: item.ticketType.name,
          adults: item.adultCount,
          children: item.childCount,
          adultPrice: Number(item.adultUnitPrice),
          childPrice: Number(item.childUnitPrice),
          subtotal: Number(item.subtotal),
        })),

        addOns: booking.addOns.map((item) => ({
          name: item.name,
          type: item.type,
          quantity: item.quantity,
          unitPrice: Number(item.unitPrice),
          total: Number(item.total),
          details: item.details,
        })),
      },
    });
  } catch (error) {
    console.error("Confirmation lookup error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to retrieve booking confirmation." },
      { status: 500 }
    );
  }
}
