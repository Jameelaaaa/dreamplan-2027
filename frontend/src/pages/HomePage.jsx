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
  PartyPopper,
} from "lucide-react";

import "./HomePage.css";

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
    color: "pink",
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
    color: "blue",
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
    color: "purple",
  },
];

function HomePage() {
  return (
    <main className="main-content public-home">
      {/* TOP NAVIGATION */}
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

      {/* HERO SECTION */}
      <section className="home-hero">
        <div className="home-hero-decoration home-decoration-one">
          <Flower2 size={45} />
        </div>

        <div className="home-hero-decoration home-decoration-two">
          <Sparkles size={30} />
        </div>

        <div className="home-hero-decoration home-decoration-three">
          <Leaf size={36} />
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
        </div>

        {/* HERO PLANNER PREVIEW */}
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
        <div className="home-highlight-item">
          <span className="home-highlight-icon">
            <CalendarDays size={22} />
          </span>
          <div>
            <strong>Plan your days</strong>
            <span>Stay organised</span>
          </div>
        </div>

        <div className="home-highlight-item">
          <span className="home-highlight-icon">
            <Target size={22} />
          </span>
          <div>
            <strong>Reach your goals</strong>
            <span>Make progress</span>
          </div>
        </div>

        <div className="home-highlight-item">
          <span className="home-highlight-icon">
            <Heart size={22} />
          </span>
          <div>
            <strong>Enjoy little moments</strong>
            <span>Make life meaningful</span>
          </div>
        </div>

        <div className="home-highlight-item">
          <span className="home-highlight-icon">
            <Sparkles size={22} />
          </span>
          <div>
            <strong>Grow every day</strong>
            <span>Be your best self</span>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="home-features">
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
              <div className="home-feature-card" key={feature.title}>
                <div className={`home-feature-icon ${feature.color}`}>
                  <Icon size={25} strokeWidth={1.8} />
                </div>

                <h3>{feature.title}</h3>
                <p>{feature.description}</p>

                <div className="home-feature-bottom">
                  <span>Explore your possibilities</span>
                  <ArrowRight size={16} />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* WHY DREAMPLAN */}
      <section className="home-why">
        <div className="home-why-visual">
          <div className="home-why-circle circle-one" />
          <div className="home-why-circle circle-two" />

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
          </div>

          <Link to="/signup" className="home-why-btn">
            Create Your Free Account
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* BOTTOM CTA */}
      <section className="home-bottom">
        <div className="home-bottom-decoration">
          <Flower2 size={38} />
          <Sparkles size={25} />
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

      {/* FOOTER */}
      <footer className="home-footer">
        <Link to="/" className="home-footer-logo">
          <Flower2 size={21} />
          DreamPlan 2027
        </Link>

        <p>Plan with purpose. Grow with happiness.</p>

        <div className="home-footer-links">
          <Link to="/login">Login</Link>
          <Link to="/signup">Create Account</Link>
        </div>

        <span className="home-copyright">
          © 2027 DreamPlan. Made for your everyday dreams.
        </span>
      </footer>
    </main>
  );
}

export default HomePage;
