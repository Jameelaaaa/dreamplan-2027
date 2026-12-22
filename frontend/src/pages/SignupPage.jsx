// // Shares all card/background/form styles with the login page
// import "./LoginPage.css";
// import "./SignupPage.css";

// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { signupUser } from "../api/auth";

// import CustomAlert from "../components/CustomAlert";

// import {
//   Flower2,
//   Heart,
//   Leaf,
//   Sprout,
//   Sparkles,
//   Star,
//   Cloud,
//   Gift,
//   Clover,
// } from "lucide-react";

// function SignupPage() {
//   const navigate = useNavigate();

//   const [name, setName] = useState("");
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");

//   const [alert, setAlert] = useState(null);
//   const [loading, setLoading] = useState(false);

//   // =========================
//   // CLOSE ALERT
//   // =========================

//   function closeAlert() {
//     setAlert(null);
//   }

//   // =========================
//   // SIGNUP
//   // =========================

//   const handleSignup = async (e) => {
//     e.preventDefault();

//     setLoading(true);

//     try {
//       await signupUser({ name, email, password });

//       navigate("/login");
//     } catch (err) {
//       setAlert({
//         type: "error",
//         title: "Signup Failed",
//         message:
//           err.response?.data?.detail || "Signup failed. Please try again.",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-page signup-page">
//       {/* Decorative Background */}

//       <div className="auth-floral-background" aria-hidden="true">
//         {/* Glow orbs */}

//         <span className="auth-orb orb-1" />
//         <span className="auth-orb orb-2" />

//         {/* Big corner flowers */}

//         <Flower2 className="floral-icon corner corner-tl" />
//         <Flower2 className="floral-icon corner corner-tr" />
//         <Flower2 className="floral-icon corner corner-bl" />
//         <Flower2 className="floral-icon corner corner-br" />

//         {/* Left side */}

//         <Sparkles className="floral-icon side l-1" />
//         <Sprout className="floral-icon side l-2" />
//         <Heart className="floral-icon side l-3" />
//         <Leaf className="floral-icon side l-4" />

//         {/* Right side */}

//         <Gift className="floral-icon side r-1" />
//         <Clover className="floral-icon side r-2" />
//         <Star className="floral-icon side r-3" />
//         <Cloud className="floral-icon side r-4" />
//       </div>

//       {/* Signup Card */}

//       <div className="auth-card">
//         <div className="auth-brand">
//           <h1>DREAMPLAN</h1>
//           <div className="auth-brand-line"></div>
//         </div>

//         <h2 className="auth-heading">Create Account</h2>

//         <p className="auth-description">
//           Start planning your dreams with DreamPlan.
//         </p>

//         <form onSubmit={handleSignup}>
//           <div className="auth-form-group">
//             <label htmlFor="signup-name">Full Name</label>

//             <input
//               id="signup-name"
//               type="text"
//               placeholder="Enter your name"
//               value={name}
//               onChange={(e) => setName(e.target.value)}
//               minLength={2}
//               maxLength={100}
//               required
//             />
//           </div>

//           <div className="auth-form-group">
//             <label htmlFor="signup-email">Email Address</label>

//             <input
//               id="signup-email"
//               type="email"
//               placeholder="Enter your email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           <div className="auth-form-group">
//             <label htmlFor="signup-password">Password</label>

//             <input
//               id="signup-password"
//               type="password"
//               placeholder="Minimum 8 characters"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               minLength={8}
//               maxLength={128}
//               required
//             />
//           </div>

//           <button type="submit" className="auth-button" disabled={loading}>
//             {loading ? "Creating Account..." : "Sign Up"}
//           </button>
//         </form>

//         <p className="auth-signup">
//           Already have an account? <Link to="/login">Login</Link>
//         </p>

//         <div className="auth-footer">
//           Made for your dreams and beautiful plans
//         </div>
//       </div>

//       {/* CUSTOM ALERT */}

//       {alert && (
//         <CustomAlert
//           type={alert.type}
//           title={alert.title}
//           message={alert.message}
//           onClose={closeAlert}
//         />
//       )}
//     </div>
//   );
// }

// export default SignupPage;

import "./LoginPage.css";
import "./SignupPage.css";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Eye,
  EyeOff,
  Flower2,
  Heart,
  Leaf,
  Sprout,
  Sparkles,
  Star,
  Cloud,
  Gift,
  Clover,
  Flower,
  Sun,
} from "lucide-react";

import { signupUser } from "../api/auth";
import CustomAlert from "../components/CustomAlert";

function SignupPage() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const closeAlert = () => setAlert(null);

  const handleSignup = async (e) => {
    e.preventDefault();

    setAlert(null);
    setLoading(true);

    try {
      await signupUser({
        name,
        email,
        password,
      });

      navigate("/login", {
        state: { signupSuccess: true },
      });
    } catch (err) {
      setAlert({
        type: "error",
        title: "Signup Failed",
        message:
          err.response?.data?.detail || "Signup failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page signup-page">
      <div className="auth-floral-background" aria-hidden="true">
        <div className="auth-glow glow-one" />
        <div className="auth-glow glow-two" />
        <div className="auth-glow glow-three" />

        <div className="auth-decoration decoration-top-left" />
        <div className="auth-decoration decoration-bottom-right" />

        <Flower2 className="floral-icon corner corner-tl" />
        <Flower className="floral-icon corner corner-tr" />
        <Flower className="floral-icon corner corner-bl" />
        <Flower2 className="floral-icon corner corner-br" />

        <Sparkles className="floral-icon side l-1" />
        <Sprout className="floral-icon side l-2" />
        <Heart className="floral-icon side l-3" />
        <Leaf className="floral-icon side l-4" />
        <Flower className="floral-icon side l-5" />

        <Gift className="floral-icon side r-1" />
        <Clover className="floral-icon side r-2" />
        <Star className="floral-icon side r-3" />
        <Cloud className="floral-icon side r-4" />
        <Sun className="floral-icon side r-5" />

        <Sparkles className="floral-icon tiny tiny-one" />
        <Star className="floral-icon tiny tiny-two" />
        <Heart className="floral-icon tiny tiny-three" />
        <Sparkles className="floral-icon tiny tiny-four" />
      </div>

      <section className="auth-card">
        <div className="auth-logo-icon">
          <Flower2 size={26} strokeWidth={1.8} />
        </div>

        <div className="auth-brand">
          <h1>DREAMPLAN</h1>
          <div className="auth-brand-line" />
        </div>

        <h2 className="auth-heading">Create Account</h2>

        <p className="auth-description">
          Start planning your dreams with DreamPlan.
        </p>

        <form onSubmit={handleSignup}>
          <div className="auth-form-group">
            <label htmlFor="signup-name">Full Name</label>

            <input
              id="signup-name"
              type="text"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="signup-email">Email Address</label>

            <input
              id="signup-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="signup-password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                minLength={8}
                maxLength={128}
                required
              />

              <button
                type="button"
                className="auth-password-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            <span>{loading ? "Creating Account..." : "Create Account"}</span>
            {!loading && <span className="auth-button-arrow">→</span>}
          </button>
        </form>

        <p className="auth-signup">
          Already have an account? <Link to="/login">Login</Link>
        </p>

        <div className="auth-footer">
          Made for your dreams and beautiful plans
        </div>
      </section>

      {alert && (
        <CustomAlert
          type={alert.type}
          title={alert.title}
          message={alert.message}
          onClose={closeAlert}
        />
      )}
    </main>
  );
}

export default SignupPage;
