import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../css/account.css";

const DeliveryLogin = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    uid: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/delivery/login", formData);

      localStorage.setItem("deliveryToken", res.data.token);
      localStorage.setItem("deliveryBoy", JSON.stringify(res.data.deliveryBoy));

      navigate("/delivery/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="account-container">
      <div className="account-form">
        <h2>Delivery Boy Login</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="uid">UID</label>
            <input
              type="text"
              id="uid"
              name="uid"
              value={formData.uid}
              onChange={handleChange}
              placeholder="Enter your UID (e.g., DB123456)"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="form-footer">
          <p>
            <a href="/" style={{ color: "#007bff", textDecoration: "none" }}>
              ← Back to Home
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DeliveryLogin;