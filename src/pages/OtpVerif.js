import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";

export default function OtpVerify() {
  const location = useLocation();
  const navigate = useNavigate();

 const formData = location.state?.formData;
const email = formData?.email;

  const [otp, setOtp] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const [message, setMessage] = useState("");
useEffect(() => {
  if (!formData) {
    navigate("/account");
  }
}, [formData, navigate]);

  // 🔴 If user refreshes or opens page directly
  useEffect(() => {
    if (!email) {
      navigate("/account");
    }
  }, [email, navigate]);

  // Countdown timer
  useEffect(() => {
    if (timeLeft === 0) {
      setCanResend(true);
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const verifyOtp = async (e) => {
  e.preventDefault();

  if (!otp || otp.length !== 6) {
    setMessage("Please enter a valid 6-digit OTP");
    return;
  }

  try {
    // 🔐 STEP 1: Verify OTP
    await axios.post("http://localhost:5000/api/auth/verify-otp", {
      email,
      otp,
    });

    // 🧾 STEP 2: Register user after OTP success
    await axios.post("http://localhost:5000/api/auth/register", {
      ...formData,
      otp,
    });

    setMessage("Account created successfully 🎉");

    // 🔁 Redirect to home or login
    setTimeout(() => {
      navigate("/account");

    }, 1000);

  } catch (err) {
    setMessage(err.response?.data?.message || "OTP verification failed ❌");
  }
};


  const resendOtp = async () => {
    try {
      await axios.post("http://localhost:5000/api/auth/send-otp", { email });
      setMessage("New OTP sent to your email 📧");
      setTimeLeft(60);
      setCanResend(false);
      setOtp("");
    } catch (err) {
      setMessage("Failed to resend OTP");
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center min-vh-100">
      <div className="card shadow-lg p-4 otp-card">
        <h3 className="text-center mb-3">OTP Verification</h3>

        <p className="text-center text-muted mb-4">
          Enter the 6-digit OTP sent to <strong>{email}</strong>
        </p>

        <form onSubmit={verifyOtp}>
          <input
            type="text"
            className="form-control text-center mb-3 otp-input"
            placeholder="Enter OTP"
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            required
          />

          <button type="submit" className="btn btn-dark w-100 mb-3">
            Verify OTP
          </button>
        </form>

        {!canResend ? (
          <p className="text-center text-secondary">
            OTP expires in <strong>{timeLeft}s</strong>
          </p>
        ) : (
          <button
            className="btn btn-outline-secondary w-100"
            onClick={resendOtp}
          >
            Resend OTP
          </button>
        )}

        {message && (
          <div className="alert alert-info text-center mt-3">
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
