import {useEffect, useState} from 'react';

const slides = [
  {
    label: 'Everyday essentials',
    title: ['Wholesome', 'staples,'],
    accent: ['straight from', 'our shelves.'],
    description: 'Bring a little goodness home. Explore our millets, dals, spices, flours, dry fruits, seeds, and traditional jaggery — thoughtfully chosen for your everyday.',
    action: 'Shop all products',
    category: 'all',
    image: 'omart-pantry-packs-v3.webp',
    width: 1536,
    height: 1024,
    alt: 'O’Mart groundnut, white jowar and pearl millet packs with honey and bowls of grains',
  },
  {
    label: 'Millets',
    title: ['Millets for'],
    accent: ['everyday meals.'],
    description: 'Explore jowar, bajra, and more for breakfast bowls, rotis, and everyday cooking.',
    action: 'Shop millets',
    category: 'Millets',
    image: 'collection-millets.webp',
    width: 900,
    height: 600,
    alt: 'O’Mart’s millet collection',
  },
  {
    label: 'Spices',
    title: ['Spices for'],
    accent: ['everyday cooking.'],
    description: 'Bring warmth and flavour to your kitchen with turmeric and other pantry spices.',
    action: 'Shop spices',
    category: 'Spices',
    image: 'collection-spices.webp',
    width: 1536,
    height: 1024,
    alt: 'Illustrative O’Mart spice pouches with turmeric, red chillies and cumin',
  },
  {
    label: 'Dry Fruits & Dates',
    title: ['Dry fruits'],
    accent: ['and dates.'],
    description: 'Find pantry favourites for snacking, baking, and sharing.',
    action: 'Shop dry fruits & dates',
    category: 'Dry Fruits & Dates',
    image: 'collection-dry-fruits.webp',
    width: 1536,
    height: 1024,
    alt: 'Illustrative O’Mart pouches with cashews, almonds and dates',
  },
  {
    label: 'Edible Seeds',
    title: ['Seeds for'],
    accent: ['bowls and baking.'],
    description: 'Add a little crunch to breakfast bowls, salads, and homemade bakes.',
    action: 'Shop edible seeds',
    category: 'Edible Seeds',
    image: 'collection-seeds.webp',
    width: 1536,
    height: 1024,
    alt: 'Illustrative O’Mart pouches with chia, pumpkin and sesame seeds',
  },
];

export default function Hero() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => {
      setActive(index => (index + 1) % slides.length);
    }, 3000);
    return () => window.clearTimeout(timer);
  }, [active, paused]);

  return (
    <section className="omart-hero omart-hero-packs" id="home" aria-label="O’Mart highlights" aria-roledescription="carousel">
      <div className="hero-carousel-slides" onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}>
        {slides.map((slide, index) => {
          return (
            <div className="omart-hero-inner hero-carousel-slide" data-active={index === active} key={slide.label}
              role="group" aria-roledescription="slide" aria-label={slide.label} aria-hidden={index !== active}>
              <div className="omart-hero-copy">
                <div className="omart-hero-eyebrow"><span /> THE O’MART WAY OF EVERYDAY LIVING</div>
                <h1>
                  {slide.title.map(line => <span key={line}>{line}</span>)}
                  <em>{slide.accent.map(line => <span key={line}>{line}</span>)}</em>
                </h1>
                <p>{slide.description}</p>
                <div className="omart-hero-actions">
                  <a className="omart-hero-primary" href="/store/#shop" data-shop-category={slide.category}>
                    {slide.action} <span aria-hidden="true">↗</span>
                  </a>
                  {index === 0 && <a className="omart-hero-secondary" href="https://wa.me/917672000284?text=Hi%20O%27Mart%2C%20I%27d%20like%20to%20place%20an%20order." target="_blank" rel="noopener noreferrer">Order on WhatsApp <span aria-hidden="true">↗</span></a>}
                </div>
              </div>
              <div className="omart-hero-visual">
                <figure className="omart-hero-photo-main">
                  <img src={'/img/hero/' + slide.image} alt={slide.alt} width={slide.width} height={slide.height} fetchpriority={index === 0 ? 'high' : 'low'} decoding="async" />
                </figure>
                <span className="omart-hero-photo-note">AI-generated illustrative imagery</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="hero-carousel-controls">
        <div className="hero-carousel-dots" role="group" aria-label="Choose a slide">
          {slides.map((slide, index) => (
            <button key={slide.label} type="button" className="hero-carousel-dot" aria-label={slide.label}
              aria-current={index === active ? 'true' : undefined} onClick={() => setActive(index)} />
          ))}
        </div>
      </div>
    </section>
  );
}
