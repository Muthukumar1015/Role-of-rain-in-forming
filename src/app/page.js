"use client";

import { useEffect, useRef, useState, useCallback, createContext, useContext } from "react";

/* ============================================================
   THEME CONTEXT
   ============================================================ */
const ThemeContext = createContext({ theme: "dark", toggle: () => {} });

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("rain-theme");
    if (saved === "light" || saved === "dark") {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
    setMounted(true);
  }, []);

  const toggle = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("rain-theme", next);
      return next;
    });
  }, []);

  if (!mounted) return null;

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  return useContext(ThemeContext);
}

/* ============================================================
   RAIN CANVAS COMPONENT - Animated rain drops on a <canvas>
   ============================================================ */
function RainCanvas() {
  const canvasRef = useRef(null);
  const { theme } = useTheme();
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let drops = [];

    function resize() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    function createDrop() {
      return {
        x: Math.random() * canvas.width,
        y: -10,
        length: Math.random() * 18 + 8,
        speed: Math.random() * 6 + 4,
        opacity: Math.random() * 0.3 + 0.1,
        width: Math.random() * 1.5 + 0.5,
      };
    }

    for (let i = 0; i < 120; i++) {
      const d = createDrop();
      d.y = Math.random() * canvas.height;
      drops.push(d);
    }

    function draw() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const isLight = themeRef.current === "light";
      drops.forEach((d) => {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x + 0.5, d.y + d.length);
        ctx.strokeStyle = isLight
          ? `rgba(37, 99, 235, ${d.opacity * 0.7})`
          : `rgba(74, 158, 255, ${d.opacity})`;
        ctx.lineWidth = d.width;
        ctx.lineCap = "round";
        ctx.stroke();

        d.y += d.speed;
        if (d.y > canvas.height + 10) {
          Object.assign(d, createDrop());
        }
      });
      animId = requestAnimationFrame(draw);
    }
    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="rain-canvas" />;
}

/* ============================================================
   LIGHTNING COMPONENT
   ============================================================ */
function Lightning() {
  const ref = useRef(null);

  useEffect(() => {
    function flash() {
      if (!ref.current) return;
      ref.current.classList.add("active");
      setTimeout(() => {
        if (ref.current) ref.current.classList.remove("active");
      }, 80);
      setTimeout(() => {
        if (ref.current) ref.current.classList.add("active");
        setTimeout(() => {
          if (ref.current) ref.current.classList.remove("active");
        }, 50);
      }, 150);
    }

    function schedule() {
      const delay = Math.random() * 12000 + 6000;
      setTimeout(() => {
        flash();
        schedule();
      }, delay);
    }
    schedule();
  }, []);

  return <div ref={ref} className="lightning-flash" />;
}

/* ============================================================
   SCROLL REVEAL HOOK
   ============================================================ */
function useScrollReveal() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("visible");
          }
        });
      },
      { threshold: 0.15 }
    );

    const targets = el.querySelectorAll(
      ".fade-in, .fly-left, .fly-right, .scale-in, .swipe-up, .rotate-in, .blur-in"
    );
    targets.forEach((t) => observer.observe(t));

    return () => observer.disconnect();
  }, []);

  return ref;
}

/* ============================================================
   COUNTER – animated number counting
   ============================================================ */
function CountUp({ end, suffix = "", duration = 2000 }) {
  const [value, setValue] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started.current) {
          started.current = true;
          let start = 0;
          const step = end / (duration / 16);
          const interval = setInterval(() => {
            start += step;
            if (start >= end) {
              setValue(end);
              clearInterval(interval);
            } else {
              setValue(Math.floor(start));
            }
          }, 16);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [end, duration]);

  return (
    <span ref={ref} className="count-up">
      {value.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ============================================================
   PROGRESS BAR
   ============================================================ */
function ProgressBar({ value, label }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          el.querySelector(".rain-progress-bar").classList.add("animate");
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "0.85rem",
          marginBottom: "0.3rem",
        }}
      >
        <span style={{ color: "var(--text-muted)" }}>{label}</span>
        <span style={{ color: "var(--rain-blue)" }}>{value}%</span>
      </div>
      <div className="rain-progress">
        <div className="rain-progress-bar" style={{ "--progress": value + "%" }} />
      </div>
    </div>
  );
}

/* ============================================================
   THEME TOGGLE BUTTON
   ============================================================ */
function ThemeToggle() {
  const { theme, toggle } = useTheme();

  return (
    <button
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
    >
      <div className="theme-toggle-knob">
        {theme === "dark" ? "\u{1F319}" : "\u{2600}\u{FE0F}"}
      </div>
    </button>
  );
}

/* ============================================================
   NAVIGATION
   ============================================================ */
const NAV_ITEMS = [
  { id: "hero", label: "Home" },
  { id: "water-cycle", label: "Water Cycle" },
  { id: "erosion", label: "Erosion" },
  { id: "ecosystem", label: "Ecosystems" },
  { id: "civilization", label: "Civilization" },
  { id: "climate", label: "Climate" },
];

function NavBar() {
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 50);

      const sections = NAV_ITEMS.map((n) => document.getElementById(n.id));
      const scrollPos = window.scrollY + window.innerHeight / 3;
      for (let i = sections.length - 1; i >= 0; i--) {
        if (sections[i] && sections[i].offsetTop <= scrollPos) {
          setActive(NAV_ITEMS[i].id);
          break;
        }
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav className={`nav-bar ${scrolled ? "scrolled" : ""}`}>
      {NAV_ITEMS.map((n) => (
        <a
          key={n.id}
          href={`#${n.id}`}
          className={`nav-link ${active === n.id ? "active" : ""}`}
        >
          {n.label}
        </a>
      ))}
      <ThemeToggle />
    </nav>
  );
}

/* ============================================================
   MAIN PAGE
   ============================================================ */
function PageContent() {
  const waterCycleRef = useScrollReveal();
  const erosionRef = useScrollReveal();
  const ecosystemRef = useScrollReveal();
  const civilizationRef = useScrollReveal();
  const climateRef = useScrollReveal();

  return (
    <>
      <RainCanvas />
      <Lightning />
      <NavBar />

      {/* ─── HERO ─── */}
      <section id="hero" className="hero-section">
        <div className="hero-bg-layer" />
        <div className="clouds-container">
          <div className="cloud cloud-1" />
          <div className="cloud cloud-2" />
          <div className="cloud cloud-3" />
        </div>

        <h1 className="hero-title glow-text">Role of Rain</h1>
        <p className="hero-subtitle">In Forming Our World</p>
        <div className="hero-line" />

        <div className="hero-scroll-indicator">
          <div className="scroll-mouse" />
          <span className="scroll-text">Scroll to explore</span>
        </div>
      </section>

      {/* ─── WATER CYCLE ─── */}
      <section
        id="water-cycle"
        className="content-section water-cycle-section"
        ref={waterCycleRef}
      >
        <div className="section-inner">
          <div className="fade-in" style={{ textAlign: "center" }}>
            <span className="text-label">Chapter I</span>
            <h2 className="section-heading heading-blue">The Water Cycle</h2>
            <hr className="section-heading-line line-blue" style={{ margin: "1rem auto 2rem" }} />
          </div>

          <p
            className="text-body fade-in"
            style={{ textAlign: "center", maxWidth: 700, margin: "0 auto 2rem" }}
          >
            Rain is the heartbeat of Earth&apos;s water cycle &mdash; an endless journey of
            evaporation, condensation, precipitation, and collection that sustains every
            ecosystem on the planet.
          </p>

          {/* Cycle Diagram */}
          <div className="cycle-diagram scale-in">
            <div className="cycle-path" />
            <div className="cycle-node cycle-node-evap fade-in">
              <span className="cycle-node-icon">☀️</span>
              Evaporation
            </div>
            <div className="cycle-node cycle-node-cond fade-in">
              <span className="cycle-node-icon">☁️</span>
              Condensation
            </div>
            <div className="cycle-node cycle-node-precip fade-in">
              <span className="cycle-node-icon">🌧️</span>
              Precipitation
            </div>
            <div className="cycle-node cycle-node-collect fade-in">
              <span className="cycle-node-icon">🌊</span>
              Collection
            </div>
          </div>

          <div className="rain-quote swipe-up">
            Water is the driving force of all nature. Each raindrop carries the memory of
            the ocean and the promise of return.
          </div>

          <div className="grid-2 stagger-children" style={{ marginTop: "3rem" }}>
            <div className="fly-left">
              <div className="terrain-card">
                <h3 style={{ color: "var(--rain-light)", marginBottom: "0.8rem", fontSize: "1.2rem" }}>
                  Evaporation &amp; Transpiration
                </h3>
                <p className="text-body" style={{ fontSize: "0.95rem" }}>
                  The sun heats water in oceans, rivers, and lakes, turning it into vapor.
                  Plants also release water vapor through transpiration &mdash; together
                  contributing over <strong style={{ color: "var(--rain-blue)" }}>500,000 km&sup3;</strong> of
                  water to the atmosphere annually.
                </p>
              </div>
            </div>
            <div className="fly-right">
              <div className="terrain-card">
                <h3 style={{ color: "var(--rain-light)", marginBottom: "0.8rem", fontSize: "1.2rem" }}>
                  Condensation &amp; Cloud Formation
                </h3>
                <p className="text-body" style={{ fontSize: "0.95rem" }}>
                  As warm, moist air rises and cools, water vapor condenses around tiny particles
                  to form clouds. A single cumulus cloud can hold up to{" "}
                  <strong style={{ color: "var(--rain-blue)" }}>500 tonnes</strong> of water,
                  waiting to fall as rain.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── EROSION ─── */}
      <section
        id="erosion"
        className="content-section erosion-section"
        ref={erosionRef}
      >
        <div className="section-inner">
          <div className="fade-in">
            <span className="text-label">Chapter II</span>
            <h2 className="section-heading heading-gold">Shaping Landscapes</h2>
            <hr className="section-heading-line line-gold" />
          </div>

          <p className="text-body fade-in" style={{ maxWidth: 700, marginBottom: "2.5rem" }}>
            Rain is Earth&apos;s sculptor. Over millennia, every raindrop contributes to the
            grand artwork of our planet &mdash; carving valleys, shaping mountains, and
            creating breathtaking geological formations through relentless erosion.
          </p>

          <div className="grid-3 stagger-children">
            <div className="swipe-up">
              <div className="terrain-card" style={{ height: "100%" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🏔️</div>
                <h3 style={{ color: "var(--gold-accent)", marginBottom: "0.6rem" }}>
                  Valley Formation
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Rainwater collects into streams that carve V-shaped valleys over
                  millions of years. The Grand Canyon, carved by water erosion, is
                  up to 1.8 km deep.
                </p>
              </div>
            </div>
            <div className="swipe-up">
              <div className="terrain-card" style={{ height: "100%" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🪨</div>
                <h3 style={{ color: "var(--gold-accent)", marginBottom: "0.6rem" }}>
                  Chemical Weathering
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Rainwater absorbs CO₂ forming carbonic acid, dissolving limestone
                  and creating caves, sinkholes, and karst landscapes that define
                  entire regions.
                </p>
              </div>
            </div>
            <div className="swipe-up">
              <div className="terrain-card" style={{ height: "100%" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🏖️</div>
                <h3 style={{ color: "var(--gold-accent)", marginBottom: "0.6rem" }}>
                  Sediment Transport
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Rain carries sediment from highlands to lowlands, building deltas
                  and fertile plains. The Nile Delta was built entirely by rain-fed
                  river deposits.
                </p>
              </div>
            </div>
          </div>

          <div className="rain-quote fly-left" style={{ marginTop: "3rem" }}>
            A raindrop falling on a mountain today is the sculptor of tomorrow&apos;s
            canyon. Patience and persistence shape the world.
          </div>

          <div className="grid-2 stagger-children" style={{ marginTop: "2rem" }}>
            <div className="rotate-in">
              <div className="terrain-card">
                <h3 style={{ color: "var(--gold-accent)", marginBottom: "0.6rem" }}>
                  Soil Creation
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Rain breaks rock into smaller particles over time, mixing with
                  organic matter to create soil &mdash; the foundation of all
                  terrestrial life. It takes about 500 years to form just one
                  inch of topsoil.
                </p>
              </div>
            </div>
            <div className="rotate-in">
              <div className="terrain-card">
                <h3 style={{ color: "var(--gold-accent)", marginBottom: "0.6rem" }}>
                  Coastal Shaping
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Rain-fed rivers meeting the sea create estuaries, barrier islands,
                  and coastal wetlands. These zones are among the most biodiverse
                  and productive ecosystems on Earth.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── ECOSYSTEMS ─── */}
      <section
        id="ecosystem"
        className="content-section ecosystem-section"
        ref={ecosystemRef}
      >
        <div className="section-inner">
          <div className="fade-in" style={{ textAlign: "center" }}>
            <span className="text-label">Chapter III</span>
            <h2 className="section-heading heading-green">Nourishing Life</h2>
            <hr className="section-heading-line line-green" style={{ margin: "1rem auto 2rem" }} />
          </div>

          <p
            className="text-body fade-in"
            style={{ textAlign: "center", maxWidth: 700, margin: "0 auto 3rem" }}
          >
            Every ecosystem on Earth depends on rain. From the lush Amazon rainforest
            receiving 2,300 mm of rainfall annually to the sparse beauty of deserts
            cherishing every rare drop &mdash; rain is the elixir of life.
          </p>

          <div className="grid-3 stagger-children">
            <div className="fly-left">
              <div className="eco-card" style={{ height: "100%" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🌿</div>
                <h3 style={{ color: "var(--green-life)", marginBottom: "0.6rem" }}>
                  Tropical Rainforests
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Home to 50% of all species, rainforests exist because of abundant rainfall.
                  They produce 28% of the world&apos;s oxygen and act as the planet&apos;s lungs.
                </p>
                <ProgressBar value={85} label="Rainfall Dependency" />
              </div>
            </div>
            <div className="blur-in">
              <div className="eco-card" style={{ height: "100%" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🌾</div>
                <h3 style={{ color: "var(--green-life)", marginBottom: "0.6rem" }}>
                  Grasslands &amp; Savannas
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Seasonal rainfall patterns create the world&apos;s great grasslands,
                  supporting vast herds of wildlife and serving as crucial carbon sinks.
                </p>
                <ProgressBar value={65} label="Rainfall Dependency" />
              </div>
            </div>
            <div className="fly-right">
              <div className="eco-card" style={{ height: "100%" }}>
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🏜️</div>
                <h3 style={{ color: "var(--green-life)", marginBottom: "0.6rem" }}>
                  Desert Blooms
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Even deserts depend on rare rainfall events that trigger spectacular
                  super-blooms, proving life&apos;s resilience and rain&apos;s transformative power.
                </p>
                <ProgressBar value={30} label="Rainfall Dependency" />
              </div>
            </div>
          </div>

          <div className="grid-2 stagger-children" style={{ marginTop: "2.5rem" }}>
            <div className="swipe-up">
              <div className="eco-card">
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🐸</div>
                <h3 style={{ color: "var(--green-life)", marginBottom: "0.6rem" }}>
                  Freshwater Habitats
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Rain feeds rivers, lakes, and wetlands that support 10% of all known
                  species. These freshwater ecosystems are essential for biodiversity,
                  yet cover less than 1% of Earth&apos;s surface.
                </p>
              </div>
            </div>
            <div className="swipe-up">
              <div className="eco-card">
                <div style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>🌸</div>
                <h3 style={{ color: "var(--green-life)", marginBottom: "0.6rem" }}>
                  Seasonal Cycles
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Monsoon rains trigger mass migrations, breeding seasons, and
                  flowering events. The Indian monsoon alone sustains the livelihoods
                  of over 1 billion people and countless species.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CIVILIZATION ─── */}
      <section
        id="civilization"
        className="content-section civilization-section"
        ref={civilizationRef}
      >
        <div className="section-inner">
          <div className="fade-in">
            <span className="text-label">Chapter IV</span>
            <h2 className="section-heading heading-blue">Rain &amp; Civilization</h2>
            <hr className="section-heading-line line-purple" />
          </div>

          <p className="text-body fade-in" style={{ maxWidth: 700, marginBottom: "3rem" }}>
            Human civilization is a story written by rain. Every great empire rose along
            rain-fed rivers, every famine was born of drought, and every harvest is a gift
            from the sky.
          </p>

          <div className="timeline stagger-children">
            <div className="timeline-item fly-left">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="text-label" style={{ fontSize: "0.65rem" }}>~8000 BCE</span>
                <h3 style={{ color: "var(--rain-light)", margin: "0.5rem 0" }}>
                  Birth of Agriculture
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Rain-fed agriculture began in the Fertile Crescent, where predictable
                  rainfall enabled humanity&apos;s first permanent settlements and the dawn of
                  civilization.
                </p>
              </div>
            </div>

            <div className="timeline-item fly-left">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="text-label" style={{ fontSize: "0.65rem" }}>~3000 BCE</span>
                <h3 style={{ color: "var(--rain-light)", margin: "0.5rem 0" }}>
                  River Valley Civilizations
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  The Nile, Tigris-Euphrates, Indus, and Yellow River civilizations all
                  depended on rain-fed river systems. Egypt called the Nile flood &mdash; driven
                  by monsoon rains &mdash; the &ldquo;Gift of the Gods.&rdquo;
                </p>
              </div>
            </div>

            <div className="timeline-item fly-left">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="text-label" style={{ fontSize: "0.65rem" }}>~1500 CE</span>
                <h3 style={{ color: "var(--rain-light)", margin: "0.5rem 0" }}>
                  Rain Harvesting Innovation
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Ancient civilizations developed stepwells in India, qanats in Persia,
                  and cisterns across the Mediterranean &mdash; engineering marvels designed to
                  capture and preserve every precious raindrop.
                </p>
              </div>
            </div>

            <div className="timeline-item fly-left">
              <div className="timeline-dot" />
              <div className="timeline-content">
                <span className="text-label" style={{ fontSize: "0.65rem" }}>Modern Era</span>
                <h3 style={{ color: "var(--rain-light)", margin: "0.5rem 0" }}>
                  Climate &amp; Water Security
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Today, 80% of the world&apos;s agriculture is rain-fed. As climate change alters
                  rainfall patterns, ensuring water security has become one of humanity&apos;s
                  greatest challenges.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── CLIMATE ─── */}
      <section
        id="climate"
        className="content-section climate-section"
        ref={climateRef}
      >
        <div className="section-inner">
          <div className="fade-in" style={{ textAlign: "center" }}>
            <span className="text-label">Chapter V</span>
            <h2 className="section-heading heading-blue">Climate &amp; Weather</h2>
            <hr className="section-heading-line line-blue" style={{ margin: "1rem auto 2rem" }} />
          </div>

          <p
            className="text-body fade-in"
            style={{ textAlign: "center", maxWidth: 700, margin: "0 auto 3rem" }}
          >
            Rain is both a product and a driver of climate. It redistributes heat across
            the planet, influences ocean currents, and shapes weather patterns that define
            life in every region.
          </p>

          <div className="grid-4 stagger-children">
            <div className="scale-in">
              <div className="stat-card">
                <div className="stat-number">
                  <CountUp end={505000} suffix="" />
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  km&sup3; of rain falls on Earth each year
                </div>
              </div>
            </div>
            <div className="scale-in">
              <div className="stat-card">
                <div className="stat-number">
                  <CountUp end={11871} suffix="" />
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  mm &mdash; Mawsynram, India: wettest place on Earth
                </div>
              </div>
            </div>
            <div className="scale-in">
              <div className="stat-card">
                <div className="stat-number">
                  <CountUp end={80} suffix="%" />
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  of global agriculture is rain-fed
                </div>
              </div>
            </div>
            <div className="scale-in">
              <div className="stat-card">
                <div className="stat-number">
                  <CountUp end={2} suffix="B+" />
                </div>
                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                  people face water scarcity risks
                </div>
              </div>
            </div>
          </div>

          <div className="grid-2 stagger-children" style={{ marginTop: "3rem" }}>
            <div className="fly-left">
              <div className="stat-card" style={{ textAlign: "left" }}>
                <h3
                  style={{
                    color: "var(--rain-light)",
                    marginBottom: "0.8rem",
                    fontSize: "1.1rem",
                  }}
                >
                  Monsoon Systems
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Monsoons are massive seasonal wind shifts that bring life-giving rain
                  to Asia, Africa, and the Americas. The Asian monsoon alone affects over
                  2 billion people. These systems are driven by temperature differences
                  between land and ocean, demonstrating rain&apos;s deep connection to global
                  climate dynamics.
                </p>
              </div>
            </div>
            <div className="fly-right">
              <div className="stat-card" style={{ textAlign: "left" }}>
                <h3
                  style={{
                    color: "var(--rain-light)",
                    marginBottom: "0.8rem",
                    fontSize: "1.1rem",
                  }}
                >
                  Climate Change Impact
                </h3>
                <p className="text-body" style={{ fontSize: "0.9rem" }}>
                  Global warming is intensifying the water cycle &mdash; wet regions are
                  getting wetter while dry areas face worse droughts. Extreme rainfall
                  events have increased by 30% since 1950. Understanding rain&apos;s patterns
                  is critical for adapting to our changing climate.
                </p>
              </div>
            </div>
          </div>

          <div className="rain-quote blur-in" style={{ marginTop: "3rem", textAlign: "center", borderLeft: "none", borderTop: "1px solid var(--border-subtle)", borderBottom: "1px solid var(--border-subtle)", padding: "2.5rem 2rem" }}>
            Rain is the sky&apos;s way of reminding us that we are all connected &mdash;
            every drop that falls has traveled from distant oceans, risen through
            warming skies, and returned to nourish the land we share.
          </div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="footer">
        <div className="fade-in" style={{ opacity: 1 }}>
          <p style={{ color: "var(--rain-blue)", fontSize: "1.1rem", marginBottom: "0.5rem", letterSpacing: "3px" }}>
            &#x1F4A7; ROLE OF RAIN IN FORMING
          </p>
          <p className="footer-text">
            An exploration of how rain shapes our world &mdash; from landscapes to life to civilization.
          </p>
          <p className="footer-text" style={{ marginTop: "1.5rem", fontSize: "0.75rem" }}>
            &copy; 2026 &middot; All Rights Reserved
          </p>
        </div>
      </footer>
    </>
  );
}

export default function Home() {
  return (
    <ThemeProvider>
      <PageContent />
    </ThemeProvider>
  );
}
