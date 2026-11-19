
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

interface BookingData {
  ticketId: string;
  ticketName: string;
  adultPrice: number;
  childPrice: number;
  visitDate: string;
  adults: number;
  children: number;
  ticketTotal: number;
  addOns?: {
    id: string;
    name: string;
    price: number;
    quantity: number;
    total: number;
  }[];
  hotelNights?: number;
  vehicles?: number;
  addOnTotal?: number;
  grandTotal?: number;
}

const addOns = [
  {
    id: "hotel",
    name: "Bloom Resort Stay",
    category: "ACCOMMODATION",
    description:
      "Make your visit a getaway with a comfortable overnight stay near the park.",
    price: 189,
    unit: "per night",
    icon: "🏨",
  },
  {
    id: "parking",
    name: "General Parking",
    category: "PARK SERVICES",
    description: "Reserve convenient parking for your visit.",
    price: 25,
    unit: "per vehicle",
    icon: "🚗",
  },
  {
    id: "tram",
    name: "Park Tram Pass",
    category: "TRANSPORTATION",
    description:
      "Enjoy convenient transportation around the park.",
    price: 12,
    unit: "per guest",
    icon: "🚋",
  },
  {
    id: "afterdark",
    name: "Bloom After Dark",
    category: "SPECIAL EXPERIENCE",
    description:
      "Experience illuminated rides, nighttime entertainment, and a different side of Bloom. Saturday evenings after 7 PM.",
    price: 15,
    unit: "per guest",
    icon: "🎡",
  },
];

export default function AddOnsPage() {
  const router = useRouter();

  const [bookingData, setBookingData] =
    useState<BookingData | null>(null);

  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [hotelNights, setHotelNights] = useState(1);
  const [vehicles, setVehicles] = useState(1);

  useEffect(() => {
    const savedBooking = sessionStorage.getItem("bloomBooking");

    if (savedBooking) {
      try {
        const parsed: BookingData = JSON.parse(savedBooking);

        if (!parsed.ticketId || !parsed.ticketName) {
          setBookingData(null);
        } else {
          setBookingData(parsed);

          setSelected(
            parsed.addOns?.map((item) => item.id) ?? []
          );

          setHotelNights(parsed.hotelNights ?? 1);
          setVehicles(parsed.vehicles ?? 1);
        }
      } catch {
        setBookingData(null);
      }
    }

    setLoading(false);
  }, []);

  const guestCount = bookingData
    ? bookingData.adults + bookingData.children
    : 0;

  const toggleAddOn = (id: string) => {
    setSelected((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id]
    );
  };

  const getQuantity = (id: string) => {
    if (id === "hotel") return hotelNights;
    if (id === "parking") return vehicles;
    return guestCount;
  };

  const getAddOnTotal = (id: string) => {
    const item = addOns.find((addon) => addon.id === id);

    if (!item) return 0;

    return item.price * getQuantity(id);
  };

  const total = selected.reduce(
    (sum, id) => sum + getAddOnTotal(id),
    0
  );

  const money = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);

  function continueToReview() {
    if (!bookingData) return;

    const selectedAddOns = addOns
      .filter((item) => selected.includes(item.id))
      .map((item) => ({
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: getQuantity(item.id),
        total: getAddOnTotal(item.id),
      }));

    const updatedBooking: BookingData = {
      ...bookingData,
      addOns: selectedAddOns,
      hotelNights,
      vehicles,
      addOnTotal: total,
      grandTotal: bookingData.ticketTotal + total,
    };

    sessionStorage.setItem(
      "bloomBooking",
      JSON.stringify(updatedBooking)
    );

    router.push("/booking/review");
  }

  if (loading) {
    return (
      <main className="addons-page">
        <p>Loading your booking...</p>
      </main>
    );
  }

  if (!bookingData) {
    return (
      <main className="addons-page">
        <section className="addons-hero">
          <p className="eyebrow">BOOKING INFORMATION</p>
          <h1>
            Let's start
            <br />
            <em>your Bloom experience.</em>
          </h1>
          <p>
            We couldn't find your ticket selection.
            Please choose your tickets before adding extras.
          </p>
          <a href="/booking" className="booking-continue">
            Choose tickets →
          </a>
        </section>
      </main>
    );
  }

  return (
    <main className="addons-page">
      <header className="booking-header">
        <a href="/" className="brand">
          bloom<span>.</span>
          <small>AMUSEMENT PARK</small>
        </a>

        <a href="/booking" className="booking-back">
          ← Back to tickets
        </a>
      </header>

      <section className="addons-hero">
        <p className="eyebrow">MAKE IT A GETAWAY</p>
        <h1>
          Make your visit
          <br />
          <em>even more memorable.</em>
        </h1>
        <p>
          Add a little extra to your Bloom experience.
          Choose the experiences and services you'd like to include.
        </p>
      </section>

      <section className="addons-layout">
        <div className="addons-main">
          <div className="booking-step-heading">
            <span>02</span>
            <div>
              <p className="eyebrow">PERSONALIZE YOUR VISIT</p>
              <h2>Explore optional add-ons</h2>
            </div>
          </div>

          <div className="addons-grid">
            {addOns.map((item) => {
              const isSelected = selected.includes(item.id);

              return (
                <article
                  key={item.id}
                  className={`addon-card ${
                    isSelected ? "selected" : ""
                  }`}
                >
                  <div className="addon-card-top">
                    <span className="addon-icon">{item.icon}</span>
                    <span className="addon-category">
                      {item.category}
                    </span>
                  </div>

                  <h3>{item.name}</h3>

                  <p className="addon-description">
                    {item.description}
                  </p>

                  <div className="addon-price">
                    <strong>{money(item.price)}</strong>
                    <span>{item.unit}</span>
                  </div>

                  {item.id === "hotel" && isSelected && (
                    <div className="addon-quantity">
                      <label htmlFor="hotel-nights">
                        Number of nights
                      </label>
                      <input
                        id="hotel-nights"
                        type="number"
                        min="1"
                        max="30"
                        value={hotelNights}
                        onChange={(event) =>
                          setHotelNights(
                            Math.min(
                              30,
                              Math.max(
                                1,
                                Number(event.target.value) || 1
                              )
                            )
                          )
                        }
                      />
                    </div>
                  )}

                  {item.id === "parking" && isSelected && (
                    <div className="addon-quantity">
                      <label htmlFor="vehicles">
                        Number of vehicles
                      </label>
                      <input
                        id="vehicles"
                        type="number"
                        min="1"
                        max="10"
                        value={vehicles}
                        onChange={(event) =>
                          setVehicles(
                            Math.min(
                              10,
                              Math.max(
                                1,
                                Number(event.target.value) || 1
                              )
                            )
                          )
                        }
                      />
                    </div>
                  )}

                  {(item.id === "tram" ||
                    item.id === "afterdark") && (
                    <p className="summary-note">
                      Price calculated for {guestCount} guest(s).
                    </p>
                  )}

                  <button
                    type="button"
                    className={`addon-select ${
                      isSelected ? "active" : ""
                    }`}
                    onClick={() => toggleAddOn(item.id)}
                  >
                    {isSelected
                      ? "✓ Added to your visit"
                      : "+ Add to visit"}
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        <aside className="addons-summary">
          <p className="eyebrow">YOUR EXTRAS</p>
          <h2>Enhance your visit</h2>

          <div className="summary-line">
            <span>Admission</span>
            <strong>{bookingData.ticketName}</strong>
          </div>

          <div className="summary-line">
            <span>Guests</span>
            <strong>{guestCount}</strong>
          </div>

          {selected.length === 0 ? (
            <p className="addons-empty">
              You haven't selected any extras yet. You can skip
              this step or add something special to your visit.
            </p>
          ) : (
            <div className="addons-summary-list">
              {addOns
                .filter((item) => selected.includes(item.id))
                .map((item) => (
                  <div className="summary-line" key={item.id}>
                    <span>{item.name}</span>
                    <strong>
                      {money(getAddOnTotal(item.id))}
                    </strong>
                  </div>
                ))}
            </div>
          )}

          <div className="summary-divider" />

          <div className="summary-line">
            <span>Ticket total</span>
            <strong>{money(bookingData.ticketTotal)}</strong>
          </div>

          <div className="summary-line">
            <span>Add-on total</span>
            <strong>{money(total)}</strong>
          </div>

          <div className="summary-divider" />

          <div className="summary-total">
            <span>Estimated order total</span>
            <strong>
              {money(bookingData.ticketTotal + total)}
            </strong>
          </div>

          <p className="summary-note">
            Demonstration prices for project development.
            Your selections will be included in the order review.
          </p>

          <button
            type="button"
            className="booking-continue"
            onClick={continueToReview}
          >
            Continue to order review <span>→</span>
          </button>

          <button
            type="button"
            className="addons-skip"
            onClick={() => {
              setSelected([]);
              setHotelNights(1);
              setVehicles(1);
              sessionStorage.setItem(
                "bloomBooking",
                JSON.stringify({
                  ...bookingData,
                  addOns: [],
                  hotelNights: 1,
                  vehicles: 1,
                  addOnTotal: 0,
                  grandTotal: bookingData.ticketTotal,
                })
              );
              router.push("/booking/review");
            }}
          >
            Skip extras and continue
          </button>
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
