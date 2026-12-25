import { Sparkles, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import "../component-styling/WelcomeBanner.css";

function WelcomeBanner() {
  const navigate = useNavigate();

  return (
    <section className="welcome-banner">
      <div className="banner-content">
        <span className="banner-label">
          <Sparkles size={14} />
          YOUR 2027 JOURNEY
        </span>

        <h2>
          Small steps today,
          <br />
          big dreams tomorrow.
        </h2>

        <p>
          Every little effort brings you closer to the life you’re dreaming of.
          Make today count!
        </p>

        <button
          type="button"
          className="banner-button"
          onClick={() => navigate("/planner")}
        >
          Explore your planner
          <ArrowRight size={16} />
        </button>
      </div>

      {/* Decoration only, so screen readers skip it */}
      <div className="banner-decoration" aria-hidden="true">
        <div className="banner-flower">✿</div>
        <span className="banner-star star-one">✦</span>
        <span className="banner-star star-two">✧</span>
        <span className="banner-heart">♡</span>
      </div>
    </section>
  );
}

export default WelcomeBanner;
