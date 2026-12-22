// import "./LoginPage.css";

// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { loginUser } from "../api/auth";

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

// function LoginPage() {
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleLogin = async (e) => {
//     e.preventDefault();

//     setError("");
//     setLoading(true);

//     try {
//       await loginUser({
//         email,
//         password,
//       });

//       navigate("/");
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           "Unable to login. Please check your email and password.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-page">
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
//         <Heart className="floral-icon side l-1" />
//         <Leaf className="floral-icon side l-2" />
//         <Sparkles className="floral-icon side l-3" />
//         <Sprout className="floral-icon side l-4" />

//         {/* Right side */}
//         <Star className="floral-icon side r-1" />
//         <Cloud className="floral-icon side r-2" />
//         <Gift className="floral-icon side r-3" />
//         <Clover className="floral-icon side r-4" />
//       </div>

//       {/* Login Card */}
//       <div className="auth-card">
//         <div className="auth-brand">
//           <h1>DREAMPLAN</h1>
//           <div className="auth-brand-line"></div>
//         </div>

//         <h2 className="auth-heading">Welcome Back!</h2>

//         <p className="auth-description">
//           Sign in to continue planning your beautiful days.
//         </p>

//         <form onSubmit={handleLogin}>
//           <div className="auth-form-group">
//             <label htmlFor="login-email">Email Address</label>

//             <input
//               id="login-email"
//               type="email"
//               placeholder="Enter your email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           <div className="auth-form-group">
//             <label htmlFor="login-password">Password</label>

//             <input
//               id="login-password"
//               type="password"
//               placeholder="Enter your password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//           </div>

//           {error && <div className="auth-error">{error}</div>}

//           <button type="submit" className="auth-button" disabled={loading}>
//             {loading ? "Signing In..." : "Login"}
//           </button>
//         </form>

//         <p className="auth-signup">
//           Don't have an account? <Link to="/signup">Create Account</Link>
//         </p>

//         <div className="auth-footer">
//           Made for your dreams and beautiful plans
//         </div>
//       </div>
//     </div>
//   );
// }

// export default LoginPage;

// import "./LoginPage.css";

// import { useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { loginUser } from "../api/auth";
// import { clearCachedData } from "../hooks/useCachedFetch";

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

// function LoginPage() {
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [error, setError] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleLogin = async (e) => {
//     e.preventDefault();

//     setError("");
//     setLoading(true);

//     try {
//       await loginUser({
//         email,
//         password,
//       });

//       // Clear previous user's cached data after successful login
//       clearCachedData();

//       navigate("/");
//     } catch (err) {
//       setError(
//         err.response?.data?.detail ||
//           "Unable to login. Please check your email and password.",
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="auth-page">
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
//         <Heart className="floral-icon side l-1" />
//         <Leaf className="floral-icon side l-2" />
//         <Sparkles className="floral-icon side l-3" />
//         <Sprout className="floral-icon side l-4" />

//         {/* Right side */}
//         <Star className="floral-icon side r-1" />
//         <Cloud className="floral-icon side r-2" />
//         <Gift className="floral-icon side r-3" />
//         <Clover className="floral-icon side r-4" />
//       </div>

//       {/* Login Card */}
//       <div className="auth-card">
//         <div className="auth-brand">
//           <h1>DREAMPLAN</h1>
//           <div className="auth-brand-line"></div>
//         </div>

//         <h2 className="auth-heading">Welcome Back!</h2>

//         <p className="auth-description">
//           Sign in to continue planning your beautiful days.
//         </p>

//         <form onSubmit={handleLogin}>
//           <div className="auth-form-group">
//             <label htmlFor="login-email">Email Address</label>

//             <input
//               id="login-email"
//               type="email"
//               placeholder="Enter your email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               required
//             />
//           </div>

//           <div className="auth-form-group">
//             <label htmlFor="login-password">Password</label>

//             <input
//               id="login-password"
//               type="password"
//               placeholder="Enter your password"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               required
//             />
//           </div>

//           {error && <div className="auth-error">{error}</div>}

//           <button type="submit" className="auth-button" disabled={loading}>
//             {loading ? "Signing In..." : "Login"}
//           </button>
//         </form>

//         <p className="auth-signup">
//           Don't have an account? <Link to="/signup">Create Account</Link>
//         </p>

//         <div className="auth-footer">
//           Made for your dreams and beautiful plans
//         </div>
//       </div>
//     </div>
//   );
// }

// export default LoginPage;

import "./LoginPage.css";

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

import { loginUser } from "../api/auth";
import { prefetchData } from "../utils/prefetchData";
import CustomAlert from "../components/CustomAlert";

function LoginPage() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const closeAlert = () => setAlert(null);

  const handleLogin = async (e) => {
    e.preventDefault();

    setAlert(null);
    setLoading(true);

    try {
      await loginUser({ email, password });
      await prefetchData();

      navigate("/");
    } catch (err) {
      setAlert({
        type: "error",
        title: "Login Failed",
        message:
          err.response?.data?.detail ||
          "Unable to login. Please check your email and password.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-page login-page">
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

        <Heart className="floral-icon side l-1" />
        <Leaf className="floral-icon side l-2" />
        <Sparkles className="floral-icon side l-3" />
        <Sprout className="floral-icon side l-4" />
        <Flower className="floral-icon side l-5" />

        <Star className="floral-icon side r-1" />
        <Cloud className="floral-icon side r-2" />
        <Gift className="floral-icon side r-3" />
        <Clover className="floral-icon side r-4" />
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

        <h2 className="auth-heading">Welcome Back!</h2>

        <p className="auth-description">
          Sign in to continue planning your beautiful days.
        </p>

        <form onSubmit={handleLogin}>
          <div className="auth-form-group">
            <label htmlFor="login-email">Email Address</label>

            <input
              id="login-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="auth-form-group">
            <label htmlFor="login-password">Password</label>

            <div className="auth-password-wrapper">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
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

            <div className="auth-forgot-password">
              <Link to="/forgot-password">Forgot Password?</Link>
            </div>
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            <span>{loading ? "Signing In..." : "Login"}</span>
            {!loading && <span className="auth-button-arrow">→</span>}
          </button>
        </form>

        <p className="auth-signup">
          Don't have an account? <Link to="/signup">Create Account</Link>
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

export default LoginPage;
