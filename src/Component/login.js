import React, { useState } from "react";
import "./login.css";
import { useNavigate } from "react-router-dom";


// const API_BASE = "http://127.0.0.1:8000";
// const API_BASE = "https://cbt-backend-production-a2f9.up.railway.app";
const API_BASE = "https://api.geomaticsgalaxy.com";

function Login() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const [otpSent, setOtpSent] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [otp, setOtp] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };


  const formatIndianMobile = (mobile) => {
    let number = mobile.replace(/\D/g, "");

    if (number.startsWith("91") && number.length === 12) {
      return "+" + number;
    }

    if (number.startsWith("0") && number.length === 11) {
      number = number.slice(1);
    }

    if (number.length === 10) {
      return "+91" + number;
    }

    throw new Error("Please enter a valid 10-digit mobile number.");
  };


  async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hashBuffer))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }

  // ================= SEND OTP =================
  const handleSendOtp = async () => {
    if (!formData.mobile) {
      setError("Enter mobile number first.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // ✅ FIX: mobile format correct করা
      // const formattedMobile = formData.mobile.trim().startsWith("+")
      //   ? formData.mobile.trim()
      //   : "+91" + formData.mobile.trim();

      const formattedMobile = formatIndianMobile(formData.mobile);

      const res = await fetch(`${API_BASE}/auth/send-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          mobile: formattedMobile,
        }),
      });

      const data = await res.json();

      if (data.status === "error") {
        setError(data.message);
        setLoading(false);
        return;
      }

      setOtpSent(true);

    } catch (err) {
      setError("Failed to send OTP.");
    }

    setLoading(false);
  };

  // ================= VERIFY OTP =================
  const handleVerifyOtp = async () => {
    if (!otp) {
      setError("Enter OTP.");
      return;
    }

    setError("");
    setLoading(true);

    try {
      // ✅ FIX: mobile format correct করা (MOST IMPORTANT)
      const formattedMobile = formatIndianMobile(formData.mobile);

      const res = await fetch(`${API_BASE}/auth/verify-mobile`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          mobile: formattedMobile,
          otp: otp,
        }),
      });

      const data = await res.json();

      if (data.status === "error") {
        setError(data.message);
        setLoading(false);
        return;
      }

      setMobileVerified(true);

    } catch (err) {
      setError("OTP verification failed.");
    }

    setLoading(false);
  };

  // ================= LOGIN =================
  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setError("");

      // const hashedPassword = await hashPassword(formData.password);

      const res = await fetch(`${API_BASE}/login-student`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (data.status === "success") {
        localStorage.setItem("student_id", data.student_id);
        localStorage.setItem("student_name", data.name);
        navigate("/dashboard");
      } else {
        setError(data.error || "Invalid email or password");
      }

    } catch (err) {
      setError("Something went wrong");
    }

    setLoading(false);
  };

  // ================= REGISTER =================
  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");

    if (!mobileVerified) {
      setError("Please verify mobile first.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      // const hashedPassword = await hashPassword(formData.password);

      const res = await fetch(`${API_BASE}/register-student`, {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          name: formData.name,
          mobile: formatIndianMobile(formData.mobile),
          email: formData.email,
          password: formData.password,
        }),
      });

      const data = await res.json();

      if (data.status === "error") {
        setError(data.message);
        setLoading(false);
        return;
      }

      alert("Registration successful! Please login.");
      setIsLogin(true);

    } catch (err) {
      setError("Registration failed.");
    }

    setLoading(false);
  };

  return (
    <div className="login-container">

      {/* ONLY CENTER BOX */}
      <div className="login-box">

        <div className="login-icon">
          <i className="fa fa-user"></i>
        </div>

        <h2>{isLogin ? "Sign In" : "Create Account"}</h2>

        {error && <p className="error-text">{error}</p>}

        {isLogin ? (
          <form onSubmit={handleLogin}>
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {loading ? "Logging in..." : "Sign In"}
            </button>

            <p className="toggle-text">
              Forgot Password?{" "}
              <span onClick={() => navigate("/forgot-password")}>
                Reset here
              </span>
            </p>

            <p className="toggle-text">
              Don't have an account?{" "}
              <span onClick={() => setIsLogin(false)}>Sign Up</span>
            </p>
          </form>
        ) : (
          <form onSubmit={handleRegister}>
            <input
              type="tel"
              name="mobile"
              placeholder="Enter 10 digit mobile number"
              value={formData.mobile}
              onChange={handleChange}
              maxLength={10}
              inputMode="numeric"
              required
            />

            {!otpSent && (
              <button type="button" onClick={handleSendOtp}>
                Send OTP
              </button>
            )}

            {otpSent && !mobileVerified && (
              <>
                <input
                  type="text"
                  placeholder="Enter OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button type="button" onClick={handleVerifyOtp}>
                  Verify OTP
                </button>
              </>
            )}

            {mobileVerified && (
              <p style={{ color: "green" }}>Verified ✓</p>
            )}

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />

            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm Password"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />

            <button type="submit">
              {loading ? "Creating..." : "Sign Up"}
            </button>

            <p className="toggle-text">
              Already have an account?{" "}
              <span onClick={() => setIsLogin(true)}>Login</span>
            </p>
          </form>
        )}

      </div>
    </div>
  );

}

export default Login;