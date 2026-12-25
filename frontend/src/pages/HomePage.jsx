import { Link } from "react-router-dom";

import {
  Flower2,
  CalendarDays,
  CheckCircle2,
  Target,
  Sparkles,
  ArrowRight,
  Wallet,
  BookHeart,
  NotebookPen,
  Image,
  CalendarCheck,
  Heart,
  Star,
  Leaf,
  Clock3,
  TrendingUp,
  ShieldCheck,
  ListTodo,
  ArrowUp,
  Mail,
  Lightbulb,
  Sprout,
  Gift,
  CircleCheck,
} from "lucide-react";

import "../page-styling/HomePage.css";

const features = [
  {
    icon: CalendarDays,
    title: "Smart Planner",
    description:
      "Plan your days, organise your schedule and make time for what matters.",
    color: "lavender",
  },
  {
    icon: ListTodo,
    title: "To-Do List",
    description:
      "Keep track of your tasks and enjoy the satisfaction of getting things done.",
    color: "blue",
  },
  {
    icon: CalendarCheck,
    title: "Upcoming Events",
    description:
      "Remember important dates, special occasions and upcoming plans.",
    color: "peach",
  },
  {
    icon: Target,
    title: "Habit Tracker",
    description:
      "Build positive routines and make small improvements every day.",
    color: "green",
  },
  {
    icon: Wallet,
    title: "Budget Planner",
    description:
      "Keep your expenses organised and stay mindful of your spending.",
    color: "purple",
  },
  {
    icon: BookHeart,
    title: "Personal Journal",
    description:
      "Write down your thoughts, memories and little everyday moments.",
    color: "rose",
  },
  {
    icon: NotebookPen,
    title: "Quick Notes",
    description: "Save your ideas, reminders and important notes in one place.",
    color: "yellow",
  },
  {
    icon: Image,
    title: "Vision Board",
    description:
      "Collect your inspirations and keep your future goals in sight.",
    color: "pink",
  },
];

const highlights = [
  {
    icon: CalendarDays,
    title: "Plan your days",
    subtitle: "Stay organised",
  },
  {
    icon: Target,
    title: "Reach your goals",
    subtitle: "Make progress",
  },
  {
    icon: Heart,
    title: "Enjoy little moments",
    subtitle: "Make life meaningful",
  },
  {
    icon: Sparkles,
    title: "Grow every day",
    subtitle: "Be your best self",
  },
];

function HomePage() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="public-home">
      {/* NAVBAR */}
      <header className="home-topbar">
        <Link to="/" className="home-topbar-logo">
          <span className="home-logo-icon">
            <Flower2 size={25} />
          </span>

          <span>
            DreamPlan <small>2027</small>
          </span>
        </Link>

        <div className="home-topbar-tagline">
          A little planning, a lot of possibilities.
        </div>

        <div className="home-auth-buttons">
          <Link to="/login" className="home-login-btn">
            Login
          </Link>

          <Link to="/signup" className="home-signup-btn">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>
      </header>

      {/* HERO */}
      <section className="home-hero">
        <div className="home-hero-orb orb-one" />
        <div className="home-hero-orb orb-two" />
        <div className="home-hero-orb orb-three" />

        <div className="home-hero-decoration home-decoration-one">
          <Flower2 size={48} />
        </div>

        <div className="home-hero-decoration home-decoration-two">
          <Sparkles size={32} />
        </div>

        <div className="home-hero-decoration home-decoration-three">
          <Leaf size={37} />
        </div>

        <div className="home-hero-content">
          <div className="home-eyebrow">
            <Sparkles size={15} />
            YOUR LITTLE HAPPY PLACE
          </div>

          <h1>
            Make Space for
            <br />
            <span>Your Dreams.</span>
          </h1>

          <p>
            Life feels better when everything has its place. Organise your
            plans, build healthy habits, manage your goals and make every day
            count with DreamPlan.
          </p>

          <div className="home-hero-actions">
            <Link to="/signup" className="home-start-btn">
              Start Your Journey
              <ArrowRight size={18} />
            </Link>

            <Link to="/login" className="home-explore-btn">
              I already have an account
            </Link>
          </div>

          <div className="home-trust-note">
            <Heart size={15} />
            <span>Designed to make everyday life a little easier.</span>
          </div>

          <div className="home-mini-benefits">
            <span>
              <CircleCheck size={15} /> Plan better
            </span>
            <span>
              <CircleCheck size={15} /> Stay focused
            </span>
            <span>
              <CircleCheck size={15} /> Grow daily
            </span>
          </div>
        </div>

        {/* PLANNER PREVIEW */}
        <div className="home-hero-visual">
          <div className="home-floating-icon floating-flower">
            <Flower2 size={25} />
          </div>

          <div className="home-floating-icon floating-star">
            <Star size={22} />
          </div>

          <div className="home-floating-icon floating-heart">
            <Heart size={22} />
          </div>

          <div className="home-preview-card">
            <div className="home-preview-top">
              <div>
                <span className="home-preview-label">YOUR DAILY SPACE</span>
                <h3>A fresh new day</h3>
              </div>

              <div className="home-preview-flower">
                <Flower2 size={25} />
              </div>
            </div>

            <div className="home-preview-date">
              <CalendarDays size={16} />
              <span>Plan your day with purpose</span>
            </div>

            <div className="home-preview-progress">
              <div className="home-progress-heading">
                <span>Daily progress</span>
                <strong>Stay focused</strong>
              </div>

              <div className="home-progress-track">
                <span />
              </div>
            </div>

            <div className="home-preview-tasks">
              <div className="home-preview-task">
                <span className="preview-task-icon task-lavender">
                  <CheckCircle2 size={17} />
                </span>
                <span>Organise your plans</span>
                <CheckCircle2 className="preview-check" size={17} />
              </div>

              <div className="home-preview-task">
                <span className="preview-task-icon task-pink">
                  <Target size={17} />
                </span>
                <span>Work on your goals</span>
                <Clock3 className="preview-clock" size={17} />
              </div>

              <div className="home-preview-task">
                <span className="preview-task-icon task-green">
                  <Heart size={17} />
                </span>
                <span>Make time for yourself</span>
                <Star className="preview-star" size={17} />
              </div>
            </div>

            <div className="home-preview-footer">
              <Sparkles size={16} />
              Small steps make big dreams happen.
            </div>
          </div>

          <div className="home-floating-note">
            <span className="floating-note-icon">
              <TrendingUp size={19} />
            </span>

            <span>
              <strong>One day at a time</strong>
              <small>Keep moving forward</small>
            </span>
          </div>
        </div>
      </section>

      {/* HIGHLIGHTS */}
      <section className="home-highlights">
        {highlights.map((item) => {
          const Icon = item.icon;

          return (
            <div className="home-highlight-item" key={item.title}>
              <span className="home-highlight-icon">
                <Icon size={22} />
              </span>

              <div>
                <strong>{item.title}</strong>
                <span>{item.subtitle}</span>
              </div>
            </div>
          );
        })}
      </section>

      {/* FEATURES */}
      <section className="home-features">
        <div className="home-section-decoration feature-flower">
          <Flower2 size={55} />
        </div>

        <div className="home-section-heading">
          <span className="home-section-eyebrow">
            <Sparkles size={14} />
            EXPLORE DREAMPLAN
          </span>

          <h2>
            Everything you need,
            <br />
            <span>all in one happy place.</span>
          </h2>

          <p>
            From daily tasks to your biggest dreams, bring everything together
            in one beautiful space.
          </p>
        </div>

        <div className="home-feature-grid">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <Link
                to="/login"
                className="home-feature-card"
                key={feature.title}
                aria-label={`Login to explore ${feature.title}`}
              >
                <div className={`home-feature-icon ${feature.color}`}>
                  <Icon size={25} strokeWidth={1.8} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <div className="home-feature-bottom">
                  <span>Explore your possibilities</span>
                  <ArrowRight size={16} />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* WHY DREAMPLAN */}
      <section className="home-why">
        <div className="home-why-visual">
          <div className="home-why-circle circle-one" />
          <div className="home-why-circle circle-two" />
          <div className="home-why-circle circle-three" />

          <div className="home-why-center">
            <Flower2 size={62} />
            <span>DreamPlan</span>
            <small>Plan a life you love</small>
          </div>

          <span className="why-floating why-one">
            <Heart size={23} />
          </span>

          <span className="why-floating why-two">
            <Star size={23} />
          </span>

          <span className="why-floating why-three">
            <Leaf size={23} />
          </span>

          <span className="why-floating why-four">
            <Sparkles size={21} />
          </span>
        </div>

        <div className="home-why-content">
          <span className="home-section-eyebrow">
            <Flower2 size={15} />A SPACE THAT FEELS LIKE YOURS
          </span>

          <h2>
            Your plans.
            <br />
            Your goals.
            <br />
            <span>Your own little world.</span>
          </h2>

          <p>
            DreamPlan brings your everyday planning into one personal space.
            Keep your tasks, events, habits, budget and thoughts organised
            without feeling overwhelmed.
          </p>

          <div className="home-why-points">
            <div>
              <ShieldCheck size={19} />
              <span>Your own personal planning space</span>
            </div>

            <div>
              <CheckCircle2 size={19} />
              <span>Simple tools for everyday organisation</span>
            </div>

            <div>
              <Sparkles size={19} />
              <span>A little motivation for every new day</span>
            </div>

            <div>
              <Heart size={19} />
              <span>Everything important in one place</span>
            </div>
          </div>

          <Link to="/signup" className="home-why-btn">
            Create Your Free Account
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="home-how">
        <div className="home-section-heading">
          <span className="home-section-eyebrow">
            <Lightbulb size={15} />A SIMPLE WAY TO BEGIN
          </span>

          <h2>
            Your journey starts
            <br />
            <span>with three little steps.</span>
          </h2>

          <p>Make your everyday planning simple, personal and meaningful.</p>
        </div>

        <div className="home-how-grid">
          <div className="home-how-card">
            <span className="home-how-number">01</span>
            <div className="home-how-icon">
              <Gift size={28} />
            </div>
            <h3>Create your space</h3>
            <p>Sign up and create your own personal DreamPlan space.</p>
          </div>

          <div className="home-how-card">
            <span className="home-how-number">02</span>
            <div className="home-how-icon">
              <CalendarDays size={28} />
            </div>
            <h3>Organise your life</h3>
            <p>Add your tasks, events, habits, notes and personal goals.</p>
          </div>

          <div className="home-how-card">
            <span className="home-how-number">03</span>
            <div className="home-how-icon">
              <Sprout size={28} />
            </div>
            <h3>Grow every day</h3>
            <p>Take small steps, celebrate progress and keep moving forward.</p>
          </div>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="home-bottom">
        <div className="home-bottom-decoration">
          <Flower2 size={38} />
          <Sparkles size={25} />
          <Star size={20} />
        </div>

        <span className="home-section-eyebrow">
          YOUR NEXT CHAPTER STARTS HERE
        </span>

        <h2>
          Ready to make your
          <br />
          dreams happen?
        </h2>

        <p>Start with a small step today. Your future self will thank you.</p>

        <Link to="/signup" className="home-start-btn">
          Let's Get Started
          <ArrowRight size={18} />
        </Link>

        <div className="home-bottom-note">
          <Heart size={14} />
          Make today a little more meaningful.
        </div>
      </section>

      {/* PREMIUM FOOTER */}
      <footer className="home-footer">
        <div className="footer-background-flower footer-flower-one">
          <Flower2 size={105} />
        </div>

        <div className="footer-background-flower footer-flower-two">
          <Sparkles size={70} />
        </div>

        <div className="footer-background-flower footer-flower-three">
          <Star size={45} />
        </div>

        <div className="home-footer-top">
          {/* BRAND */}
          <div className="home-footer-brand">
            <Link to="/" className="home-footer-logo">
              <span className="footer-logo-icon">
                <Flower2 size={28} />
              </span>

              <span>
                DreamPlan
                <small>2027</small>
              </span>
            </Link>

            <p>
              A little space for your plans, dreams and everyday happiness. Make
              every day meaningful, one little step at a time.
            </p>

            <div className="home-footer-socials">
              <a
                href="mailto:hello@dreamplan.example"
                aria-label="Email DreamPlan"
              >
                <Mail size={17} />
              </a>

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="footer-instagram-link"
              >
                <span className="footer-instagram-text">IG</span>
              </a>

              <Link to="/signup" aria-label="Create your account">
                <Heart size={17} />
              </Link>
            </div>
          </div>

          {/* DISCOVER */}
          <div className="home-footer-column">
            <h4>Discover</h4>
            <Link to="/">Home</Link>
            <Link to="/signup">Get Started</Link>
            <Link to="/login">Login</Link>
            <Link to="/signup">Create Account</Link>
          </div>

          {/* PLANNING TOOLS */}
          <div className="home-footer-column">
            <h4>Planning Tools</h4>
            <Link to="/login">Smart Planner</Link>
            <Link to="/login">To-Do List</Link>
            <Link to="/login">Upcoming Events</Link>
            <Link to="/login">Habit Tracker</Link>
            <Link to="/login">Budget Planner</Link>
          </div>

          {/* PERSONAL SPACE */}
          <div className="home-footer-column">
            <h4>Your Little Space</h4>
            <Link to="/login">Personal Journal</Link>
            <Link to="/login">Quick Notes</Link>
            <Link to="/login">Vision Board</Link>
            <Link to="/signup">Start Your Journey</Link>
          </div>
        </div>

        {/* FOOTER MESSAGE */}
        <div className="home-footer-message">
          <Flower2 size={21} />
          <span>Dream big. Plan little. Grow beautifully.</span>
          <Sparkles size={19} />
        </div>

        {/* FOOTER BOTTOM */}
        <div className="home-footer-bottom">
          <span>© 2027 DreamPlan. All rights reserved.</span>

          <span className="footer-made-with">
            Made with <Heart size={14} /> and a little imagination.
          </span>

          <button
            type="button"
            className="footer-back-top"
            onClick={scrollToTop}
          >
            Back to top <ArrowUp size={15} />
          </button>
        </div>
      </footer>
    </main>
  );
}

export default HomePage;
