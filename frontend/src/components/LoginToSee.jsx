import { Link, useLocation } from "react-router-dom";

import { Flower2, LockKeyhole, Sparkles, ArrowRight } from "lucide-react";

import "../component-styling/LoginToSee.css";

function LoginToSeePage() {
  const location = useLocation();

  const feature = location.state?.feature || "this feature";

  return (
    <main className="main-content login-to-see-page">
      <section className="login-to-see-card">
        <div className="login-to-see-decoration login-decoration-one">
          <Flower2 size={38} />
        </div>

        <div className="login-to-see-icon">
          <LockKeyhole size={35} />
        </div>

        <span className="login-to-see-eyebrow">
          <Sparkles size={14} />
          YOUR DREAMPLAN SPACE
        </span>

        <h1>Login to See</h1>

        <p className="login-to-see-feature">
          Sign in to explore <strong>{feature}</strong> and access your personal
          DreamPlan space.
        </p>

        <p className="login-to-see-description">
          Your plans, goals, habits and special moments are waiting for you.
          Create an account or log in to get started.
        </p>

        <div className="login-to-see-actions">
          <Link to="/login" className="login-to-see-primary">
            Login
            <ArrowRight size={17} />
          </Link>

          <Link to="/signup" className="login-to-see-secondary">
            Create Account
          </Link>
        </div>

        <Link to="/" className="login-to-see-home">
          Back to Home
        </Link>

        <div className="login-to-see-decoration login-decoration-two">
          <Sparkles size={28} />
        </div>
      </section>
    </main>
  );
}

export default LoginToSeePage;
