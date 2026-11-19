
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import {
  registerCustomer,
  loginCustomer,
} from "@/lib/auth/auth";

const TICKETS = {
  day: {
    name: "Day Pass",
    description: "One full day of rides, attractions, and adventure.",
    adultPrice: 69,
    childPrice: 59,
    requiresDate: true,
  },
  annual: {
    name: "Annual Pass",
    description: "Come back to Bloom throughout the year.",
    adultPrice: 189,
    childPrice: 159,
    requiresDate: false,
  },
  bundle: {
    name: "Vacation Bundle",
    description: "A getaway package combining admission and a stay.",
    adultPrice: 249,
    childPrice: 219,
    requiresDate: true,
  },
} as const;

const ADD_ONS = {
  hotel: {
    name: "Bloom Resort Stay",
    type: "HOTEL" as const,
    price: 189,
  },
  parking: {
    name: "General Parking",
    type: "PARKING" as const,
    price: 25,
  },
  tram: {
    name: "Park Tram Pass",
    type: "TRAM" as const,
    price: 12,
  },
  afterdark: {
    name: "Bloom After Dark",
    type: "AFTER_DARK" as const,
    price: 15,
  },
} as const;

type AddOnId = keyof typeof ADD_ONS;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      ticketId,
      visitDate,
      adults,
      children,
      addOns = [],
      paymentMethod,
      accountMode,
      customerName,
      customerEmail,
      password,
    } = body;

    // Validate ticket selection.
    if (!(ticketId in TICKETS)) {
      return NextResponse.json(
        { error: "Invalid ticket selection." },
        { status: 400 }
      );
    }

    const ticket = TICKETS[ticketId as keyof typeof TICKETS];

    if (
      !Number.isInteger(adults) ||
      !Number.isInteger(children) ||
      adults < 0 ||
      children < 0 ||
      adults + children < 1 ||
      adults + children > 100
    ) {
      return NextResponse.json(
        { error: "Please enter valid guest quantities." },
        { status: 400 }
      );
    }

    if (ticket.requiresDate) {
      if (
        typeof visitDate !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(visitDate)
      ) {
        return NextResponse.json(
          { error: "Please select a valid visit date." },
          { status: 400 }
        );
      }

      const parsedDate = new Date(`${visitDate}T12:00:00.000Z`);

      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== visitDate
      ) {
        return NextResponse.json(
          { error: "Invalid visit date." },
          { status: 400 }
        );
      }
    }

    if (
      paymentMethod !== "demo" &&
      paymentMethod !== "park"
    ) {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400 }
      );
    }

    // Validate add-ons and calculate their prices on the server.
   // Validate add-ons and calculate their prices on the server.
if (!Array.isArray(addOns) || addOns.length > 4) {
  return NextResponse.json(
    { error: "Invalid add-on selection." },
    { status: 400 }
  );
}

const seenAddOns = new Set<string>();

const validatedAddOns: {
  id: AddOnId;
  name: string;
  quantity: number;
  unitPrice: number;
  total: number;
  type: "HOTEL" | "PARKING" | "TRAM" | "AFTER_DARK";
  details: {
    nights?: number;
    vehicles?: number;
    guests?: number;
  };
}[] = [];

for (const item of addOns) {
  if (
    !item ||
    typeof item.id !== "string" ||
    !(item.id in ADD_ONS) ||
    !Number.isInteger(item.quantity) ||
    item.quantity < 1 ||
    seenAddOns.has(item.id)
  ) {
    return NextResponse.json(
      { error: "Invalid add-on information." },
      { status: 400 }
    );
  }

  seenAddOns.add(item.id);

  const id = item.id as AddOnId;
  const addOn = ADD_ONS[id];
  const quantity = item.quantity;

  if (id === "tram" || id === "afterdark") {
    if (quantity !== adults + children) {
      return NextResponse.json(
        {
          error:
            "Tram and After Dark quantities must match the guest count.",
        },
        { status: 400 }
      );
    }
  }

  const total = addOn.price * quantity;

  validatedAddOns.push({
    id,
    name: addOn.name,
    type: addOn.type,
    quantity,
    unitPrice: addOn.price,
    total,
    details:
      id === "hotel"
        ? { nights: quantity }
        : id === "parking"
          ? { vehicles: quantity }
          : { guests: quantity },
  });
}
    const ticketTotal =
      adults * ticket.adultPrice +
      children * ticket.childPrice;

    const addOnTotal = validatedAddOns.reduce(
      (sum, item) => sum + item.total,
      0
    );

    const grandTotal = ticketTotal + addOnTotal;

    // Register a new customer or authenticate an existing one.
    if (!customerEmail || !password || !accountMode) {
      return NextResponse.json(
        { error: "Please provide your account information." },
        { status: 400 }
      );
    }

    let customer;

    if (accountMode === "register") {
      if (!customerName?.trim()) {
        return NextResponse.json(
          { error: "Please enter your full name." },
          { status: 400 }
        );
      }

      const result = await registerCustomer(
        customerName,
        customerEmail,
        password
      );

      if (!result.success) {
        return NextResponse.json(
          { error: result.message },
          { status: 400 }
        );
      }

      customer = result.user;
    } else if (accountMode === "login") {
      const result = await loginCustomer(
        customerEmail,
        password
      );

      if (!result.success) {
        return NextResponse.json(
          { error: result.message },
          { status: 401 }
        );
      }

      customer = result.user;
    } else {
      return NextResponse.json(
        { error: "Invalid account option." },
        { status: 400 }
      );
    }

    const confirmationNumber =
      `BLOOM-${randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase()}`;

    // Save the complete reservation in one database transaction.
    const booking = await prisma.$transaction(async (tx) => {
      const ticketType = await tx.ticketType.upsert({
        where: { name: ticket.name },
        update: {
          description: ticket.description,
          adultPrice: ticket.adultPrice,
          childPrice: ticket.childPrice,
          active: true,
        },
        create: {
          name: ticket.name,
          description: ticket.description,
          adultPrice: ticket.adultPrice,
          childPrice: ticket.childPrice,
          active: true,
        },
      });

      return tx.booking.create({
        data: {
          confirmationNumber,
          customerId: customer.id,
          status: "CONFIRMED",
          visitDate: ticket.requiresDate
            ? new Date(`${visitDate}T12:00:00.000Z`)
            : null,
          ticketTotal,
          addOnTotal,
          grandTotal,

          items: {
            create: {
              ticketTypeId: ticketType.id,
              adultCount: adults,
              childCount: children,
              adultUnitPrice: ticket.adultPrice,
              childUnitPrice: ticket.childPrice,
              subtotal: ticketTotal,
            },
          },

          addOns: {
            create: validatedAddOns.map((item) => ({
              type: item.type,
              name: item.name,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              total: item.total,
             details: item.details,
            })),
          },

          payment: {
            create: {
              method:
                paymentMethod === "demo"
                  ? "DEMO"
                  : "PAY_AT_PARK",
              status:
                paymentMethod === "demo"
                  ? "SIMULATED_SUCCESS"
                  : "DUE_AT_PARK",
              amount: grandTotal,
              transactionRef:
                paymentMethod === "demo"
                  ? `DEMO-${randomUUID()}`
                  : null,
            },
          },
        },
        select: {
          id: true,
          confirmationNumber: true,
          grandTotal: true,
          status: true,
          visitDate: true,
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: "Your Bloom booking has been confirmed.",
      booking: {
        ...booking,
        grandTotal: Number(booking.grandTotal),
      },
      customer: {
        fullName: customer.fullName,
        email: customer.email,
      },
      paymentStatus:
        paymentMethod === "demo"
          ? "Simulated payment successful"
          : "Payment due at park",
    });
   } catch (error) {
    console.error("Checkout error:", error);

    return NextResponse.json(
      { error: "Something went wrong while processing your booking." },
      { status: 500 }
    );
  }
}