import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  FiPackage, FiClock, FiCheckCircle, FiTrendingUp,
  FiDollarSign, FiLogOut, FiList, FiGrid,   FiActivity
} from "react-icons/fi";
import "../css/DeliveryDashboard.css";

const DeliveryDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [deliveryBoy, setDeliveryBoy] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState(null);
  const [orders, setOrders] = useState([]);
  const [timeFilter, setTimeFilter] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("deliveryToken");
    const boyData = localStorage.getItem("deliveryBoy");
    if (!token || !boyData) { navigate("/delivery/login"); return; }
    setDeliveryBoy(JSON.parse(boyData));
    fetchDashboard();
  }, [navigate]);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("deliveryToken");
      const res = await axios.get("http://localhost:5000/api/delivery/dashboard", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setStats(res.data.stats);
      setIsOnline(JSON.parse(localStorage.getItem("deliveryBoy")).isOnline);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrders = async (status, period = null) => {
    try {
      const token = localStorage.getItem("deliveryToken");
      let url = `http://localhost:5000/api/delivery/orders?status=${status}`;
      if (period) url += `&period=${period}`;
      const res = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.orders);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchEarnings = async (period) => {
    try {
      const token = localStorage.getItem("deliveryToken");
      const res = await axios.get(`http://localhost:5000/api/delivery/earnings?period=${period}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.earnings); // assuming earnings come in similar format
    } catch (error) {
      console.error(error);
    }
  };

  const toggleOnlineStatus = async () => {
    try {
      const token = localStorage.getItem("deliveryToken");
      await axios.put("http://localhost:5000/api/delivery/status", 
        { isOnline: !isOnline },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsOnline(!isOnline);
      const boyData = JSON.parse(localStorage.getItem("deliveryBoy"));
      boyData.isOnline = !isOnline;
      localStorage.setItem("deliveryBoy", JSON.stringify(boyData));
    } catch (error) { console.error(error); }
  };

  const handleLogout = () => {
    localStorage.removeItem("deliveryToken");
    localStorage.removeItem("deliveryBoy");
    navigate("/account");
  };

  const handleCardClick = (section) => {
    setActiveSection(section);
    setTimeFilter(null);
    if (section === 'pending') {
      fetchOrders('pending');
    } else if (section === 'delivered') {
      // Show time buttons for delivered
    } else if (section === 'assigned') {
      // Show time buttons for assigned
    } else if (section === 'earnings') {
      // Show time buttons for earnings
    }
  };

  const handleTimeFilter = (period) => {
    setTimeFilter(period);
    if (activeSection === 'assigned') {
      fetchOrders('assigned', period);
    } else if (activeSection === 'earnings') {
      fetchEarnings(period);
    } else if (activeSection === 'delivered') {
      fetchOrders('delivered', period);
    }
  };

  const handleBack = () => {
    setActiveSection(null);
    setTimeFilter(null);
    setOrders([]);
  };

  if (loading) return <div className="dashboard-loader"><span></span></div>;

  return (
    <div className="dashboard-container">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand-logo">SCENTORA</div>
        <nav className="nav-menu">
          <div className="nav-item active"><FiGrid /> Dashboard</div>
          <div className="nav-item" onClick={() => navigate("/delivery/orders")}><FiList /> Orders</div>
         </nav>
        <button className="logout-link" onClick={handleLogout}><FiLogOut /> Logout</button>
      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="content-header">
          <div className="user-welcome">
            <h1>Delivery Dashboard</h1>
            <p>Welcome back, <span>{deliveryBoy?.firstName}</span></p>
          </div>

          <div className="header-actions">
            <div className={`status-badge ${isOnline ? 'online' : 'offline'}`}>
              {isOnline ? 'Accepting Orders' : 'Offline'}
            </div>
            <label className="status-toggle">
              <input type="checkbox" checked={isOnline} onChange={toggleOnlineStatus} />
              <span className="slider"></span>
            </label>
          </div>
        </header>

        {/* METRICS GRID */}
        <section className="stats-grid">
          <div className="status-card highlight" onClick={() => handleCardClick('pending')}>
            <div className="stat-icon"><FiClock /></div>
            <div className="stat-info">
              <h3>Pending Orders</h3>
              <p className="stat-value">{stats?.pendingOrders || 0}</p>
            </div>
          </div>

          <div className="status-card" onClick={() => handleCardClick('delivered')}>
            <div className="stat-icon"><FiCheckCircle /></div>
            <div className="stat-info">
              <h3>Delivered</h3>
              <p className="stat-value">{stats?.deliveredOrders || 0}</p>
            </div>
          </div>

          <div className="status-card" onClick={() => handleCardClick('assigned')}>
            <div className="stat-icon"><FiPackage /></div>
            <div className="stat-info">
              <h3>Total Assigned</h3>
              <p className="stat-value">{stats?.totalAssigned || 0}</p>
            </div>
          </div>

          <div className="status-card" onClick={() => handleCardClick('earnings')}>
            <div className="stat-icon"><FiDollarSign /></div>
            <div className="stat-info">
              <h3>Earnings</h3>
              <p className="stat-value">₹{stats?.totalEarnings || 0}</p>
            </div>
          </div>

          <div className="status-card" onClick={() => handleCardClick('completion')}>
            <div className="stat-icon"><FiActivity /></div>
            <div className="stat-info">
              <h3>Completion Rate</h3>
              <p className="stat-value">98%</p>
            </div>
          </div>
        </section>

        {activeSection && (
          <section className="active-section">
            <div className="section-header">
              <button className="back-button" onClick={handleBack}>← Back</button>
              <h2>{activeSection === 'pending' ? 'Pending Orders' : 
                   activeSection === 'delivered' ? 'Delivered Orders' :
                   activeSection === 'assigned' ? 'Total Assigned Orders' :
                   activeSection === 'earnings' ? 'Earnings' : 'Completion Rate'}</h2>
            </div>
            
            {(activeSection === 'assigned' || activeSection === 'earnings' || activeSection === 'delivered') && !timeFilter && (
              <div className="time-filters">
                <button onClick={() => handleTimeFilter('today')}>Today</button>
                <button onClick={() => handleTimeFilter('week')}>Week</button>
                <button onClick={() => handleTimeFilter('month')}>Month</button>
                <button onClick={() => handleTimeFilter('year')}>Year</button>
              </div>
            )}
            
            {timeFilter && (
              <div className="data-display">
                {activeSection === 'assigned' ? (
                  <div>
                    <h3>Orders for {timeFilter}</h3>
                    <p>Total: {orders ? orders.length : 0}</p>
                    {/* List orders */}
                    <div className="orders-list">
                      {orders && orders.map(order => (
                        <div key={order._id} className="order-item">
                          <p>Order #{order.orderId}</p>
                          <p>Customer: {order.userId?.firstName} {order.userId?.lastName}</p>
                          <p>Amount: ₹{order.amount}</p>
                          <p>Status: {order.deliveryStatus}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : activeSection === 'delivered' ? (
                  <div>
                    <h3>Delivered Orders for {timeFilter}</h3>
                    <p>Total: {orders ? orders.length : 0}</p>
                    {/* List delivered orders */}
                    <div className="orders-list">
                      {orders && orders.map(order => (
                        <div key={order._id} className="order-item">
                          <p>Order #{order.orderId}</p>
                          <p>Customer: {order.userId?.firstName} {order.userId?.lastName}</p>
                          <p>Delivered At: {new Date(order.deliveredAt).toLocaleString()}</p>
                          <p>Earnings: ₹{order.deliveryCharge}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <h3>Earnings for {timeFilter}</h3>
                    <p>Total: ₹{orders ? orders.reduce((sum, earning) => sum + earning.deliveryCharge, 0) : 0}</p>
                    {/* List earnings */}
                    <div className="earnings-list">
                      {orders && orders.map(earning => (
                        <div key={earning._id} className="earning-item">
                          <p>Order #{earning.orderId}</p>
                          <p>Amount: ₹{earning.deliveryCharge}</p>
                          <p>Date: {new Date(earning.deliveredAt).toLocaleDateString()}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {(activeSection === 'pending' || activeSection === 'delivered') && (
              <div className="orders-list">
                {orders && orders.map(order => (
                  <div key={order._id || order.id} className="order-item">
                    <p>Order #{order.orderId || order._id}</p>
                    <p>Customer: {order.userId?.firstName} {order.userId?.lastName}</p>
                    <p>Address: {order.deliveryAddress?.street || 'N/A'}</p>
                    <p>Status: {order.deliveryStatus}</p>
                    {activeSection === 'pending' && <button>Mark as Delivered</button>}
                  </div>
                ))}
              </div>
            )}
            
            {activeSection === 'completion' && (
              <div className="completion-details">
                <p>Your completion rate is 98%</p>
                <p>Total Orders: {stats?.totalAssigned || 0}</p>
                <p>Completed: {stats?.deliveredOrders || 0}</p>
              </div>
            )}
          </section>
        )}

        {!activeSection && (
          <section className="dashboard-row">
            {/* RECENT ACTIVITY */}
            <div className="activity-panel">
              <div className="panel-header">
                <h2>Recent Activity</h2>
                <button className="view-all">View All</button>
              </div>
              <div className="activity-list">
                <div className="activity-item">
                  <div className="activity-circle"></div>
                  <div className="activity-details">
                    <p>Order <strong>#ORD-123</strong> Delivered</p>
                    <small>Customer: Sharma • 12:45 PM</small>
                  </div>
                  <div className="activity-amount">+ ₹50</div>
                </div>
                {/* More items can be mapped here */}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};

export default DeliveryDashboard;