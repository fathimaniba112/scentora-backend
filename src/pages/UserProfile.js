import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "../css/UserProfile.css";
import UserHeaderMain from "../pages/user-header";

const API = process.env.REACT_APP_API_URL;

const UserProfile = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const BASE_URL = process.env.REACT_APP_API_URL.replace("/api", "");

  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("profile");

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    phone: "",
    location: "",
    avatar: null
  });

  const authHeader = () => ({
    headers: { Authorization: `Bearer ${token}` }
  });

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    loadProfile();
    loadOrders();
  }, []);

  const loadProfile = async () => {
    try {
      const res = await axios.get(`${API}/user/profile`, authHeader());
      setUser(res.data);
      setFormData({
        firstName: res.data.firstName || "",
        lastName: res.data.lastName || "",
        phone: res.data.phone || "",
        location: res.data.location || "",
        avatar: null
      });
    } catch {
      toast.error("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const loadOrders = async () => {
    try {
      const res = await axios.get(`${API}/orders/my-orders`, authHeader());
      setOrders(res.data || []);
    } catch {
      toast.error("Failed to load orders");
    }
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value
    }));
  };

  const updateProfile = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      Object.keys(formData).forEach((key) => {
        if (formData[key]) data.append(key, formData[key]);
      });

      await axios.put(`${API}/user/profile`, data, authHeader());
      toast.success("Profile updated successfully");
      loadProfile();
    } catch {
      toast.error("Profile update failed");
    }
  };

  if (loading || !user) {
    return (
      <div className="loader-container">
        <div className="spinner"></div>
        <p>Setting up your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="profile-page-wrapper">
     < UserHeaderMain/>
      <ToastContainer position="bottom-center" autoClose={2500} hideProgressBar />

      <main className="user-profile-container">
        {/* HERO SECTION */}
        <section className="profile-hero">
          <div className="profile-banner"></div>
          <div className="hero-content">
            <div className="avatar-wrapper">
              <img
                src={
                  formData.avatar
                    ? URL.createObjectURL(formData.avatar)
                    : user.avatar
                    ? `${BASE_URL}/${user.avatar}`
                    : "/avatar.png"
                }
                alt="Profile"
                className="avatar-img"
              />
              <label htmlFor="avatarUpload" className="avatar-edit-badge" title="Change Photo">
                <svg width="16" height="16" fill="currentColor" viewBox="0 0 24 24"><path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/></svg>
              </label>
              <input type="file" id="avatarUpload" name="avatar" accept="image/*" onChange={handleChange} hidden />
            </div>
            <div className="hero-text">
              <h1>{user.firstName} {user.lastName}</h1>
              <p>{user.email}</p>
            </div>
          </div>
        </section>

        {/* NAVIGATION TABS */}
        <nav className="profile-nav-tabs">
          {["profile", "orders", "activity"].map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "tab-btn active" : "tab-btn"}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
              {activeTab === tab && <motion.div layoutId="activeTab" className="active-underline" />}
            </button>
          ))}
        </nav>

        {/* CONTENT AREA */}
        <div className="content-grid">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="tab-panel"
            >
              {activeTab === "profile" && (
                <div className="settings-card">
                  <div className="card-header">
                    <h2>Personal Information</h2>
                    <p>Update your profile details and contact information.</p>
                  </div>
                  <form onSubmit={updateProfile} className="account-form">
                    <div className="form-row">
                      <div className="input-group">
                        <label>First Name</label>
                        <input type="text" name="firstName" value={formData.firstName} onChange={handleChange} required />
                      </div>
                      <div className="input-group">
                        <label>Last Name</label>
                        <input type="text" name="lastName" value={formData.lastName} onChange={handleChange} required />
                      </div>
                    </div>
                    <div className="form-row">
                      <div className="input-group">
                        <label>Phone Number</label>
                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} placeholder="+1 234..." />
                      </div>
                      <div className="input-group">
                        <label>Location / Country</label>
                        <input type="text" name="location" value={formData.location} onChange={handleChange} />
                      </div>
                    </div>
                    <div className="form-actions">
                      <button type="submit" className="btn-primary">Save Changes</button>
                    </div>
                  </form>
                </div>
              )}

              {activeTab === "activity" && (
                <div className="settings-card">
                  <div className="card-header">
                    <h2>Security Log</h2>
                    <p>Monitor your recent login attempts for account safety.</p>
                  </div>
                  <div className="activity-timeline">
                    {user.loginHistory?.length ? (
                      user.loginHistory.slice(-5).reverse().map((log, i) => (
                        <div className="timeline-item" key={i}>
                          <div className="timeline-marker"></div>
                          <div className="timeline-content">
                            <span className="log-status">Successful Login</span>
                            <span className="log-time">{new Date(log.loggedAt).toLocaleString()}</span>
                          </div>
                        </div>
                      ))
                    ) : <p className="empty-state">No recent activity.</p>}
                  </div>
                </div>
              )}

              {activeTab === "orders" && (
                <div className="orders-container">
                  {orders.length === 0 ? (
                    <div className="empty-orders">
                      <p>You haven't placed any orders yet.</p>
                      <button onClick={() => navigate("/shop")} className="btn-outline">Start Shopping</button>
                    </div>
                  ) : (
                    orders.map((order) => (
                      <div key={order._id} className="order-item-card">
                        <div className="order-item-header">
                          <div className="order-meta">
                            <span className="order-id">ID: #{order.orderId.slice(-8).toUpperCase()}</span>
                            <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className={`status-badge ${order.status.toLowerCase()}`}>
                            {order.status}
                          </div>
                        </div>
                        
                        <div className="order-product-list">
                          {order.products.map((p, i) => {
                            if (!p.productId) return null;
                            return (
                              <div key={i} className="mini-product-row">
                                <img 
                                  src={p.productId.image ? `${BASE_URL}/uploads/${p.productId.image}` : "/placeholder.png"} 
                                  alt={p.productId.productName} 
                                  onError={(e) => e.target.src = "/cake-placeholder.png"}
                                />
                                <div className="p-details">
                                  <h6>{p.productId.productName}</h6>
                                  <p>Qty: {p.quantity} • {p.productId.category}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="order-footer">
                          <div className="total-label">Order Total</div>
                          <div className="total-amount">₹{order.amount.toLocaleString()}</div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default UserProfile;