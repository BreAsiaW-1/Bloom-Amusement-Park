
"use client";

import { useEffect, useState, type FormEvent } from "react";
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

type AccountMode = "register" | "login";

export default function CheckoutPage() {
  const router = useRouter();

  const [booking, setBooking] = useState<BookingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [accountMode, setAccountMode] =
    useState<AccountMode>("register");

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("demo");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedBooking = sessionStorage.getItem("bloomBooking");

    if (savedBooking) {
      try {
        const parsed = JSON.parse(savedBooking);

        if (
          parsed.ticketId &&
          typeof parsed.ticketTotal === "number" &&
          typeof parsed.adults === "number" &&
          typeof parsed.children === "number"
        ) {
          setBooking(parsed);
        }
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

  const addOns = booking?.addOns ?? [];

  const addOnTotal = addOns.reduce(
    (sum, item) => sum + item.total,
    0
  );

  const grandTotal = (booking?.ticketTotal ?? 0) + addOnTotal;

  async function handleCheckout(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!booking || submitting) return;

    setError("");

    if (!customerEmail.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    if (accountMode === "register") {
      if (!customerName.trim()) {
        setError("Please enter your full name.");
        return;
      }

      if (password.length < 8) {
        setError("Your password must contain at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Your passwords do not match.");
        return;
      }
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/booking/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ticketId: booking.ticketId,
          visitDate: booking.visitDate,
          adults: booking.adults,
          children: booking.children,
          addOns: addOns.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
          paymentMethod,
          accountMode,
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          password,
        }),
      });

      const result = await response.json();

      if (
        !response.ok ||
        !result.success ||
        !result.booking?.confirmationNumber
      ) {
        setError(
          result.error || "Unable to complete your booking. Please try again."
        );
        return;
      }

      router.push(
        `/booking/confirmation?confirmation=${encodeURIComponent(
          result.booking.confirmationNumber
        )}`
      );
    } catch {
      setError(
        "We couldn't connect to Bloom. Please check your connection and try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <main className="checkout-page">
        <p>Loading checkout...</p>
      </main>
    );
  }

  if (!booking) {
    return (
      <main className="checkout-page">
        <section className="review-empty">
          <p className="eyebrow">CHECKOUT</p>
          <h1>No booking found.</h1>
          <p>Please start by selecting your Bloom tickets.</p>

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

  return (
    <main className="checkout-page">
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
          ← Edit selections
        </button>
      </header>

      <section className="checkout-hero">
        <p className="eyebrow">YOUR BLOOM EXPERIENCE</p>

        <h1>
          Review & complete
          <br />
          <em>your booking.</em>
        </h1>

        <p>
          Review your selections, provide your details, and
          get ready for an unforgettable experience.
        </p>
      </section>

      <section className="checkout-layout">
        <div className="checkout-main">
          <form onSubmit={handleCheckout}>
            {/* BOOKING REVIEW */}

            <div className="checkout-form-card">
              <div className="review-section-heading">
                <div>
                  <p className="eyebrow">01 / YOUR SELECTIONS</p>
                  <h2>Review your experience</h2>
                </div>
              </div>

              <div className="checkout-order-item">
                <div>
                  <strong>{booking.ticketName}</strong>
                  <p>
                    {booking.adults + booking.children} total guests
                  </p>
                </div>

                <strong>{money(booking.ticketTotal)}</strong>
              </div>

              <div className="review-details">
                <div className="review-item">
                  <div>
                    <strong>Adult tickets</strong>
                    <p>
                      {booking.adults} × {money(booking.adultPrice)}
                    </p>
                  </div>
                  <strong>
                    {money(booking.adults * booking.adultPrice)}
                  </strong>
                </div>

                <div className="review-item">
                  <div>
                    <strong>Child tickets</strong>
                    <p>
                      {booking.children} × {money(booking.childPrice)}
                    </p>
                  </div>
                  <strong>
                    {money(booking.children * booking.childPrice)}
                  </strong>
                </div>

                <div className="review-item">
                  <div>
                    <strong>Visit date</strong>
                    <p>
                      {booking.visitDate
                        ? new Date(
                            `${booking.visitDate}T12:00:00`
                          ).toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })
                        : "No date required for this pass"}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="review-edit"
                onClick={() => router.push("/booking")}
              >
                Edit tickets →
              </button>

              <div className="summary-divider" />

              <div className="review-section-heading">
                <div>
                  <p className="eyebrow">02 / YOUR EXTRAS</p>
                  <h2>Additional experiences</h2>
                </div>
              </div>

              {addOns.length > 0 ? (
                addOns.map((item) => (
                  <div className="checkout-order-item" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>
                      <p>Quantity: {item.quantity}</p>
                    </div>
                    <strong>{money(item.total)}</strong>
                  </div>
                ))
              ) : (
                <p className="review-empty-message">
                  No additional experiences selected.
                </p>
              )}

              <button
                type="button"
                className="review-edit"
                onClick={() => router.push("/booking/add-ons")}
              >
                Edit add-ons →
              </button>
            </div>

            {/* CUSTOMER ACCOUNT */}

            <div className="checkout-form-card">
              <div className="review-section-heading">
                <div>
                  <p className="eyebrow">03 / YOUR ACCOUNT</p>
                  <h2>Who's coming to Bloom?</h2>
                  <p>
                    Create an account or log in to complete your booking.
                  </p>
                </div>
              </div>

              <div className="checkout-methods">
                <label
                  className={`checkout-method ${
                    accountMode === "register" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="accountMode"
                    value="register"
                    checked={accountMode === "register"}
                    onChange={() => {
                      setAccountMode("register");
                      setError("");
                    }}
                  />

                  <div>
                    <strong>Create an account</strong>
                    <p>New to Bloom? Register to continue.</p>
                  </div>
                </label>

                <label
                  className={`checkout-method ${
                    accountMode === "login" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="accountMode"
                    value="login"
                    checked={accountMode === "login"}
                    onChange={() => {
                      setAccountMode("login");
                      setError("");
                    }}
                  />

                  <div>
                    <strong>Log in</strong>
                    <p>Already have a Bloom account?</p>
                  </div>
                </label>
              </div>

              <div className="checkout-fields">
                {accountMode === "register" && (
                  <label className="checkout-field">
                    <span>Full name</span>
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setError("");
                      }}
                      autoComplete="name"
                      required
                    />
                  </label>
                )}

                <label className="checkout-field">
                  <span>Email address</span>
                  <input
                    type="email"
                    placeholder="Enter your email"
                    value={customerEmail}
                    onChange={(e) => {
                      setCustomerEmail(e.target.value);
                      setError("");
                    }}
                    autoComplete="email"
                    required
                  />
                </label>

                <label className="checkout-field">
                  <span>Password</span>
                  <input
                    type="password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    autoComplete={
                      accountMode === "register"
                        ? "new-password"
                        : "current-password"
                    }
                    required
                  />
                </label>

                {accountMode === "register" && (
                  <label className="checkout-field">
                    <span>Confirm password</span>
                    <input
                      type="password"
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        setError("");
                      }}
                      autoComplete="new-password"
                      required
                    />
                  </label>
                )}
              </div>
            </div>

            {/* PAYMENT */}

            <div className="checkout-form-card">
              <div className="review-section-heading">
                <div>
                  <p className="eyebrow">04 / PAYMENT</p>
                  <h2>Choose your payment option</h2>
                </div>
              </div>

              <div className="checkout-methods">
                <label
                  className={`checkout-method ${
                    paymentMethod === "demo" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="demo"
                    checked={paymentMethod === "demo"}
                    onChange={() => setPaymentMethod("demo")}
                  />

                  <div>
                    <strong>Pay Now</strong>
                    <p>
                      Reserve your selections and mark payment now.
                    </p>
                  </div>
                </label>

                <label
                  className={`checkout-method ${
                    paymentMethod === "park" ? "selected" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value="park"
                    checked={paymentMethod === "park"}
                    onChange={() => setPaymentMethod("park")}
                  />

                  <div>
                    <strong>Pay at the park</strong>
                    <p>
                      Reserve your selections and mark payment
                      as due upon arrival.
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {error && (
              <p className="checkout-error" role="alert">
                {error}
              </p>
            )}

            <div className="checkout-actions">
              <button
                type="submit"
                className="booking-continue"
                disabled={submitting}
              >
                {submitting
                  ? "Processing your booking..."
                  : `Confirm booking · ${money(grandTotal)} →`}
              </button>
            </div>
          </form>
        </div>

        {/* FINAL ORDER SUMMARY */}

        <aside className="checkout-summary">
          <p className="eyebrow">FINAL ORDER</p>
          <h2>Your Bloom experience</h2>

          <div className="checkout-order-item">
            <div>
              <strong>{booking.ticketName}</strong>
              <p>
                {booking.adults + booking.children} total guest(s)
              </p>
            </div>

            <strong>{money(booking.ticketTotal)}</strong>
          </div>

          {addOns.map((item) => (
            <div className="checkout-order-item" key={item.id}>
              <div>
                <strong>{item.name}</strong>
                <p>Quantity: {item.quantity}</p>
              </div>

              <strong>{money(item.total)}</strong>
            </div>
          ))}

          <div className="summary-divider" />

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
            <span>Order total</span>
            <strong>{money(grandTotal)}</strong>
          </div>

          <div className="checkout-security">
            <span>✓</span>
            <p>
              Your booking will be securely saved to Bloom's database.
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
