
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface BookingAddOn {
  id: string;
  name: string;
  price: number;
  quantity: number;
  total: number;
}

interface BookingData {
  ticketId: string;
  ticketName: string;
  adultPrice: number;
  childPrice: number;
  visitDate: string;
  adults: number;
  children: number;
  ticketTotal: number;
  addOns?: BookingAddOn[];
  hotelNights?: number;
  vehicles?: number;
  addOnTotal?: number;
  grandTotal?: number;
}

export default function ReviewPage() {
  const router = useRouter();

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedBooking = sessionStorage.getItem("bloomBooking");

    if (savedBooking) {
      try {
        setBooking(JSON.parse(savedBooking));
      } catch {
        setBooking(null);
      }
    }

    setLoading(false);
  }, []);

  const money = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  if (loading) {
    return (
      <main className="review-page">
        <p>Loading your order...</p>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="review-page">
        <section className="review-empty">
          <p className="eyebrow">BOOKING INFORMATION</p>
          <h1>Your order isn't ready yet.</h1>
          <p>
            Start by choosing your tickets and building your
            Bloom experience.
          </p>
          <button
            className="booking-continue"
            onClick={() => router.push("/booking")}
          >
            Start booking →
          </button>
        </section>
      </main>
    );
  }

  const addOns = booking.addOns ?? [];
  const addOnTotal =
    booking.addOnTotal ??
    addOns.reduce((sum, item) => sum + item.total, 0);

  const grandTotal =
    booking.grandTotal ??
    booking.ticketTotal + addOnTotal;

  const guestCount = booking.adults + booking.children;

  const formattedDate = booking.visitDate
    ? new Date(`${booking.visitDate}T12:00:00`).toLocaleDateString(
        "en-US",
        {
          weekday: "long",
          month: "long",
          day: "numeric",
          year: "numeric",
        }
      )
    : "No visit date required";

  return (
    <main className="review-page">
      <header className="booking-header">
        <a href="/" className="brand">
          bloom<span>.</span>
          <small>AMUSEMENT PARK</small>
        </a>

        <button
          type="button"
          className="booking-back"
          onClick={() => router.push("/booking/add-ons")}
        >
          ← Back to add-ons
        </button>
      </header>

      <section className="review-hero">
        <p className="eyebrow">ALMOST READY FOR ADVENTURE</p>
        <h1>
          Review your
          <br />
          <em>Bloom experience.</em>
        </h1>
        <p>
          Take a final look at your selections before proceeding
          to checkout.
        </p>
      </section>

      <section className="review-layout">
        <div className="review-main">
          <div className="review-card">
            <div className="review-section-heading">
              <div>
                <p className="eyebrow">01 / ADMISSION</p>
                <h2>Your tickets</h2>
              </div>

              <button
                type="button"
                className="review-edit"
                onClick={() => router.push("/booking")}
              >
                Edit tickets
              </button>
            </div>

            <div className="review-item">
              <div>
                <h3>{booking.ticketName}</h3>
                <p>{guestCount} total guest(s)</p>
              </div>
              <strong>{money(booking.ticketTotal)}</strong>
            </div>

            <div className="review-details">
              <div>
                <span>Visit date</span>
                <strong>{formattedDate}</strong>
              </div>

              <div>
                <span>Adults</span>
                <strong>
                  {booking.adults} × {money(booking.adultPrice)}
                </strong>
              </div>

              <div>
                <span>Children</span>
                <strong>
                  {booking.children} × {money(booking.childPrice)}
                </strong>
              </div>
            </div>
          </div>

          <div className="review-card">
            <div className="review-section-heading">
              <div>
                <p className="eyebrow">02 / EXTRAS</p>
                <h2>Your add-ons</h2>
              </div>

              <button
                type="button"
                className="review-edit"
                onClick={() => router.push("/booking/add-ons")}
              >
                Edit extras
              </button>
            </div>

            {addOns.length === 0 ? (
              <p className="review-empty-message">
                No additional experiences or services selected.
              </p>
            ) : (
              <div className="review-addon-list">
                {addOns.map((item) => (
                  <div className="review-item" key={item.id}>
                    <div>
                      <h3>{item.name}</h3>
                      <p>
                        {item.id === "hotel"
                          ? `${item.quantity} night(s)`
                          : item.id === "parking"
                            ? `${item.quantity} vehicle(s)`
                            : `${item.quantity} guest(s)`}
                        {" · "}
                        {money(item.price)} each
                      </p>
                    </div>
                    <strong>{money(item.total)}</strong>
                  </div>
                ))}
              </div>
            )}

            <div className="review-subtotal">
              <span>Add-on subtotal</span>
              <strong>{money(addOnTotal)}</strong>
            </div>
          </div>

          <div className="review-actions">
            <button
              type="button"
              className="review-secondary"
              onClick={() => router.push("/booking/add-ons")}
            >
              ← Make changes
            </button>

            <button
              type="button"
              className="booking-continue"
              onClick={() => router.push("/booking/checkout")}
            >
              Proceed to checkout →
            </button>
          </div>
        </div>

        <aside className="review-summary">
          <p className="eyebrow">ORDER SUMMARY</p>
          <h2>Your Bloom total</h2>

          <div className="summary-line">
            <span>Admission</span>
            <strong>{money(booking.ticketTotal)}</strong>
          </div>

          <div className="summary-line">
            <span>Add-ons</span>
            <strong>{money(addOnTotal)}</strong>
          </div>

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Estimated total</span>
            <strong>{money(grandTotal)}</strong>
          </div>

          <p className="summary-note">
            This is a demonstration order. No payment has been
            collected. Final pricing is subject to confirmation.
          </p>

          <div className="review-security">
            <span>✓</span>
            <p>
              Your order selections are saved for this booking session.
            </p>
          </div>
        </aside>
      </section>

      <footer className="booking-footer">
        <a href="/" className="brand">
          bloom<span>.</span>
          <small>AMUSEMENT PARK</small>
        </a>
        <p>Experience more. Make memories. Let life bloom.</p>
      </footer>
    </main>
  );
}
