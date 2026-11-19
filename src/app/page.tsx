
const experiences = [
  {
    number: "01",
    title: "Thrill Rides",
    tag: "FOR THE ADVENTURE SEEKERS",
    description:
      "Take on towering drops, twisting tracks, and unforgettable coaster experiences.",
    image:
      "https://images.unsplash.com/photo-1643492483985-d59cd4e2cc12?auto=format&fit=crop&w=1200&q=85",
  },
  {
    number: "02",
    title: "Family Adventures",
    tag: "FUN FOR EVERYONE",
    description:
      "Enjoy classic carousels, family rides, and attractions for all ages.",
    image:
      "https://cdn-imgix.headout.com/media/images/927b5c29-26f1-45a8-9772-26f0caffabaa-1763081751020-327392.jpg?ar=16%3A9&auto=compress%2Cformat&fit=crop&h=687&q=85&w=1200",
  },
  {
    number: "03",
    title: "Water Attractions",
    tag: "MAKE A SPLASH",
    description:
      "Cool off with towering water slides and refreshing park adventures.",
    image:
      "https://blooloop.com/media-library/colorful-waterslide-complex-at-a-water-park-with-palm-trees-and-clear-blue-sky.webp?id=67083796&quality=95&width=1200",
  },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a href="#" className="brand">
          bloom<span>.</span>
          <small>AMUSEMENT PARK</small>
        </a>

        <nav className="main-nav">
          <a href="#experiences">Experiences</a>
          <a href="#tickets">Tickets</a>
          <a href="#stay">Hotels & Stay</a>
          <a href="#after-dark">After Dark</a>
        </nav>

        <a href="#tickets" className="nav-button">
          Plan Your Visit <span>↗</span>
        </a>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">THE ADVENTURE STARTS AT BLOOM</p>

          <h1>
            Big thrills.
            <br />
            <em>Endless fun.</em>
          </h1>

          <p className="hero-description">
            From heart-racing rides to unforgettable family adventures,
            discover a place where every visit becomes a story worth telling.
          </p>

          <div className="hero-actions">
            <a href="#tickets" className="button button-primary">
              Explore Tickets <span>↗</span>
            </a>

            <a href="#experiences" className="text-link">
              Discover Bloom <span>↓</span>
            </a>
          </div>
        </div>

        <div className="hero-bottom">
          <span>RIDES · ADVENTURES · UNFORGETTABLE MEMORIES</span>
          <span>LET THE FUN BEGIN</span>
        </div>

        <div className="hero-side-label">
          YOUR NEXT GREAT ADVENTURE
        </div>
      </section>

      <section className="intro-section" id="experiences">
        <div className="section-heading">
          <p className="eyebrow">THERE'S MORE TO EXPLORE</p>
          <h2>
            Find your kind
            <br />
            of <em>adventure.</em>
          </h2>
        </div>

        <p className="intro-copy">
          Whether you're chasing your next adrenaline rush or making memories
          with the people you love, there's something waiting for you at Bloom.
        </p>
      </section>

      <section className="experiences-grid">
        {experiences.map((experience) => (
          <article className="experience-card" key={experience.number}>
            <div
              className="experience-image"
              style={{ backgroundImage: `url("${experience.image}")` }}
            >
              <span className="experience-number">
                {experience.number}
              </span>
              <span className="image-explore">EXPLORE ↗</span>
            </div>

            <div className="experience-info">
              <p className="card-tag">{experience.tag}</p>
              <h3>{experience.title}</h3>
              <p>{experience.description}</p>
              <a href="#tickets" className="card-link">
                Discover more <span>↗</span>
              </a>
            </div>
          </article>
        ))}
      </section>

      <section className="ticket-section" id="tickets">
        <div className="ticket-intro">
          <p className="eyebrow">YOUR BLOOM EXPERIENCE STARTS HERE</p>
          <h2>
            Pick your pass.
            <br />
            <em>Bring the fun.</em>
          </h2>
          <p>
            Choose the experience that works for you. Whether it's one
            unforgettable day or a whole year of adventures, we've got you
            covered.
          </p>
        </div>

        <div className="ticket-options">
          <div className="ticket-option">
            <span className="ticket-number">01</span>
            <div>
              <h3>Day Passes</h3>
              <p>One day. Endless possibilities.</p>
            </div>
            <a href="/booking" aria-label="Explore day passes">↗</a>
          </div>

          <div className="ticket-option">
            <span className="ticket-number">02</span>
            <div>
              <h3>Annual Passes</h3>
              <p>Your favorite place, all year long.</p>
            </div>
            <a href="/booking" aria-label="Explore annual passes">↗</a>
          </div>

          <div className="ticket-option">
            <span className="ticket-number">03</span>
            <div>
              <h3>Vacation Bundles</h3>
              <p>Tickets, stays, and more together.</p>
            </div>
            <a href="/booking" aria-label="Explore bundles">↗</a>
          </div>
        </div>
      </section>

      <section className="stay-section" id="stay">
        <div className="stay-image" />

        <div className="stay-content">
          <p className="eyebrow">MAKE A WHOLE GETAWAY OUT OF IT</p>
          <h2>
            Stay for
            <br />
            <em>the memories.</em>
          </h2>

          <p>
            Don't let the fun end after one day. Explore hotel accommodations,
            convenient parking, and tram transportation to make your visit
            easy from start to finish.
          </p>

          <a href="/booking" className="button button-light">
            Plan Your Stay <span>↗</span>
          </a>
        </div>
      </section>

      <section className="after-dark-section" id="after-dark">
        <div className="after-dark-content">
          <p className="eyebrow">SATURDAY NIGHTS AT BLOOM</p>

          <h2>
            The fun doesn't
            <br />
            stop at <em>sunset.</em>
          </h2>

          <p>
            Experience Bloom after dark. Enjoy a different atmosphere,
            nighttime adventures, and a Saturday evening worth staying for.
          </p>

          <a href="/booking" className="button button-primary">
            Discover After Dark <span>↗</span>
          </a>

          <span className="after-dark-note">
            SATURDAYS · 7 PM ONWARD
          </span>
        </div>
      </section>

      <section className="booking-banner" id="booking">
        <div>
          <p className="eyebrow">YOUR NEXT ADVENTURE IS WAITING</p>
          <h2>Ready to make memories?</h2>
        </div>

        <a href="#tickets" className="button button-light">
          Start Planning <span>↗</span>
        </a>
      </section>

      <footer className="site-footer">
        <a href="#" className="brand footer-brand">
          bloom<span>.</span>
          <small>AMUSEMENT PARK</small>
        </a>

        <p>Experience more. Make memories. Let life bloom.</p>
        <span>© 2026 Bloom Amusement Park</span>
      </footer>
    </main>
  );
}
