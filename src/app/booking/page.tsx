
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const ticketTypes = [
  {
    id: "day",
    name: "Day Pass",
    description: "One full day of rides, attractions, and adventure.",
    adultPrice: 69,
    childPrice: 59,
    label: "MOST POPULAR",
  },
  {
    id: "annual",
    name: "Annual Pass",
    description: "Come back to Bloom throughout the year.",
    adultPrice: 189,
    childPrice: 159,
    label: "BEST FOR REPEAT VISITS",
  },
  {
    id: "bundle",
    name: "Vacation Bundle",
    description: "A getaway package combining admission and a stay.",
    adultPrice: 249,
    childPrice: 219,
    label: "THE FULL GETAWAY",
  },
];

export default function BookingPage() {
  const router = useRouter();

  const [selectedTicket, setSelectedTicket] = useState("day");
  const [visitDate, setVisitDate] = useState("");
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);

  const ticket = ticketTypes.find(
    (item) => item.id === selectedTicket
  )!;

  const total =
    adults * ticket.adultPrice +
    children * ticket.childPrice;

  const needsDate = selectedTicket !== "annual";

  const canContinue =
    adults + children > 0 && (!needsDate || visitDate !== "");

  const money = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 2,
    }).format(amount);

  function changeGuests(type: "adult" | "child", amount: number) {
    if (type === "adult") {
      setAdults((current) => Math.max(0, current + amount));
    } else {
      setChildren((current) => Math.max(0, current + amount));
    }
  }

  function continueToAddOns() {
    if (!canContinue) return;

    const bookingData = {
      ticketId: ticket.id,
      ticketName: ticket.name,
      adultPrice: ticket.adultPrice,
      childPrice: ticket.childPrice,
      visitDate: needsDate ? visitDate : "",
      adults,
      children,
      ticketTotal: total,
    };

    sessionStorage.setItem(
      "bloomBooking",
      JSON.stringify(bookingData)
    );

    router.push("/booking/add-ons");
  }

  return (
    <main className="booking-page">
      <header className="booking-header">
        <a href="/" className="brand">
          bloom<span>.</span>
          <small>AMUSEMENT PARK</small>
        </a>

        <a href="/" className="booking-back">
          ← Back to Bloom
        </a>
      </header>

      <section className="booking-hero">
        <p className="eyebrow">YOUR ADVENTURE STARTS HERE</p>
        <h1>
          Let's plan your
          <br />
          <em>Bloom experience.</em>
        </h1>
        <p>
          Choose your admission, select your date, and get ready
          for a day full of unforgettable memories.
        </p>
      </section>

      <section className="booking-layout">
        <div className="booking-main">
          <div className="booking-step-heading">
            <span>01</span>
            <div>
              <p className="eyebrow">FIRST THINGS FIRST</p>
              <h2>Choose your tickets</h2>
            </div>
          </div>

          <div className="booking-ticket-grid">
            {ticketTypes.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`booking-ticket-card ${
                  selectedTicket === item.id ? "selected" : ""
                }`}
                onClick={() => setSelectedTicket(item.id)}
              >
                <span className="booking-ticket-label">
                  {item.label}
                </span>

                <span className="booking-ticket-name">
                  {item.name}
                </span>

                <span className="booking-ticket-description">
                  {item.description}
                </span>

                <span className="booking-ticket-price">
                  From {money(item.adultPrice)}
                  <small> / adult</small>
                </span>

                <span className="booking-select-indicator">
                  {selectedTicket === item.id
                    ? "✓ Selected"
                    : "Select pass"}
                </span>
              </button>
            ))}
          </div>

          {needsDate && (
            <div className="booking-form-section">
              <div className="booking-step-heading">
                <span>02</span>
                <div>
                  <p className="eyebrow">PICK YOUR DAY</p>
                  <h2>When are you visiting?</h2>
                </div>
              </div>

              <label className="booking-field">
                Visit date
                <input
                  type="date"
                  value={visitDate}
                  min={new Date().toLocaleDateString("en-CA")}
                  onChange={(event) =>
                    setVisitDate(event.target.value)
                  }
                />
              </label>
            </div>
          )}

          <div className="booking-form-section">
            <div className="booking-step-heading">
              <span>{needsDate ? "03" : "02"}</span>
              <div>
                <p className="eyebrow">WHO'S COMING?</p>
                <h2>Choose your guests</h2>
              </div>
            </div>

            <div className="guest-selector">
              <div>
                <h3>Adults</h3>
                <p>Ages 13 and older</p>
              </div>

              <div className="guest-controls">
                <button
                  type="button"
                  onClick={() => changeGuests("adult", -1)}
                  aria-label="Remove one adult"
                  disabled={adults === 0}
                >
                  −
                </button>
                <strong>{adults}</strong>
                <button
                  type="button"
                  onClick={() => changeGuests("adult", 1)}
                  aria-label="Add one adult"
                >
                  +
                </button>
              </div>
            </div>

            <div className="guest-selector">
              <div>
                <h3>Children</h3>
                <p>Ages 3–12</p>
              </div>

              <div className="guest-controls">
                <button
                  type="button"
                  onClick={() => changeGuests("child", -1)}
                  aria-label="Remove one child"
                  disabled={children === 0}
                >
                  −
                </button>
                <strong>{children}</strong>
                <button
                  type="button"
                  onClick={() => changeGuests("child", 1)}
                  aria-label="Add one child"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="booking-continue"
            disabled={!canContinue}
            onClick={continueToAddOns}
          >
            Continue to add-ons <span>→</span>
          </button>
        </div>

        <aside className="booking-summary">
          <p className="eyebrow">YOUR ORDER</p>
          <h2>Booking summary</h2>

          <div className="summary-line">
            <span>Admission</span>
            <strong>{ticket.name}</strong>
          </div>

          {visitDate && needsDate && (
            <div className="summary-line">
              <span>Visit date</span>
              <strong>
                {new Date(`${visitDate}T12:00:00`).toLocaleDateString(
                  "en-US",
                  {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  }
                )}
              </strong>
            </div>
          )}

          <div className="summary-line">
            <span>Adults</span>
            <strong>{adults}</strong>
          </div>

          <div className="summary-line">
            <span>Children</span>
            <strong>{children}</strong>
          </div>

          <div className="summary-divider" />

          <div className="summary-line">
            <span>Adult tickets</span>
            <strong>{money(adults * ticket.adultPrice)}</strong>
          </div>

          <div className="summary-line">
            <span>Child tickets</span>
            <strong>{money(children * ticket.childPrice)}</strong>
          </div>

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Estimated total</span>
            <strong>{money(total)}</strong>
          </div>

          <p className="summary-note">
            Demo pricing for project development. Final pricing
            and availability will be confirmed before checkout.
          </p>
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
