
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface BookingData {
  confirmationNumber: string;
  status: string;
  bookingDate: string;
  visitDate: string | null;
  ticketTotal: number;
  addOnTotal: number;
  grandTotal: number;
  customer: {
    fullName: string;
    email: string;
  };
  payment: {
    method: string;
    status: string;
    amount: number;
  } | null;
  items: {
    ticketName: string;
    adults: number;
    children: number;
    adultPrice: number;
    childPrice: number;
    subtotal: number;
  }[];
  addOns: {
    name: string;
    type: string;
    quantity: number;
    unitPrice: number;
    total: number;
  }[];
}

export default function ConfirmationPage() {
  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchConfirmation() {
      const params = new URLSearchParams(window.location.search);
      const confirmation = params.get("confirmation");

      if (!confirmation) {
        setError("No confirmation number was provided.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `/api/booking/confirmation?confirmation=${encodeURIComponent(
            confirmation
          )}`,
          { signal: controller.signal }
        );

        const result = await response.json();

        if (!response.ok || !result.success || !result.booking) {
          throw new Error(
            result.message || "We couldn't retrieve your booking."
          );
        }

        setBooking(result.booking);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong retrieving your booking."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchConfirmation();

    return () => controller.abort();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  const formatDate = (date: string | null) => {
    if (!date) return "Not applicable";

    return new Date(date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  if (loading) {
    return (
      <main className="confirmation-page">
        <p>Loading your confirmation...</p>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="confirmation-page">
        <section className="confirmation-card">
          <div className="confirmation-icon">!</div>
          <p className="eyebrow">BLOOM AMUSEMENT PARK</p>
          <h1>No Booking Found</h1>
          <p>
            {error ||
              "We couldn't find your booking. Please start a new reservation to continue."}
          </p>
          <Link href="/booking" className="confirmation-button">
            Start a Booking
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="confirmation-page">
      <section className="confirmation-card">
        <div className="confirmation-check">
          <span>✓</span>
        </div>

        <p className="eyebrow">BLOOM AMUSEMENT PARK</p>

        <h1>Thank You for Booking with Bloom!</h1>

        <p className="confirmation-message">
          Your adventure is officially in the works. We're excited to
          welcome you to Bloom Amusement Park!
        </p>

        <div className="confirmation-email">
          <h2>Booking Confirmed!</h2>
          <p>
            Thank you,{" "}
            <strong>{booking.customer.fullName}</strong>. Your booking
            details are saved with us.
          </p>
          <p>
            Booking information:{" "}
            <strong>{booking.customer.email}</strong>
          </p>
        </div>

        <div className="confirmation-number">
          <span>YOUR CONFIRMATION NUMBER</span>
          <strong>{booking.confirmationNumber}</strong>
        </div>

        <div className="confirmation-details">
          <h2>Booking Details</h2>

          <div>
            <span>Visit Date</span>
            <strong>{formatDate(booking.visitDate)}</strong>
          </div>

          <div>
            <span>Booking Status</span>
            <strong>{booking.status}</strong>
          </div>

          <h3>Tickets</h3>

          {booking.items.map((item, index) => (
            <div key={index}>
              <span>
                {item.ticketName}
                <br />
                <small>
                  {item.adults} adult(s), {item.children} child(ren)
                </small>
              </span>
              <strong>{formatCurrency(item.subtotal)}</strong>
            </div>
          ))}

          {booking.addOns.length > 0 && (
            <>
              <h3>Add-ons</h3>

              {booking.addOns.map((item, index) => (
                <div key={index}>
                  <span>
                    {item.name}
                    <br />
                    <small>Quantity: {item.quantity}</small>
                  </span>
                  <strong>{formatCurrency(item.total)}</strong>
                </div>
              ))}
            </>
          )}

          <div>
            <span>Ticket Total</span>
            <strong>{formatCurrency(booking.ticketTotal)}</strong>
          </div>

          <div>
            <span>Add-on Total</span>
            <strong>{formatCurrency(booking.addOnTotal)}</strong>
          </div>

          <div className="confirmation-total">
            <span>Total Booking Amount</span>
            <strong>{formatCurrency(booking.grandTotal)}</strong>
          </div>

          <h3>Payment Information</h3>

          {booking.payment && (
            <>
              <div>
                <span>Payment Method</span>
                <strong>
                  {booking.payment.method === "DEMO"
                    ? "Simulated Payment"
                    : "Pay at Park"}
                </strong>
              </div>

              <div>
                <span>Payment Status</span>
                <strong>
                  {booking.payment.status === "SIMULATED_SUCCESS"
                    ? "Simulated Payment Successful"
                    : booking.payment.status === "DUE_AT_PARK"
                      ? "Payment Due at Park"
                      : booking.payment.status}
                </strong>
              </div>
            </>
          )}
        </div>

        <Link href="/" className="confirmation-button">
          Return to Homepage
        </Link>

        <p className="confirmation-footer">
          Big thrills. Endless fun. We'll see you soon!
        </p>
      </section>
    </main>
  );
}
