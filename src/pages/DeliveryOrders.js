import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FiPackage, FiMapPin, FiUser, FiCheckCircle, FiXCircle,
  FiArrowLeft, FiTruck, FiPhone, FiNavigation, FiCamera, FiDownload
} from "react-icons/fi";
import "../css/DeliveryOrders.css";

const DeliveryOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrder, setUpdatingOrder] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("deliveryToken");
    if (!token) { navigate("/delivery/login"); return; }
    fetchOrders();
  }, [navigate]);

  const fetchOrders = async () => {
    try {
      const token = localStorage.getItem("deliveryToken");
      const res = await axios.get("http://localhost:5000/api/delivery/orders", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setOrders(res.data.orders);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdatingOrder(orderId);
    try {
      const token = localStorage.getItem("deliveryToken");
      const res = await axios.put(
        `http://localhost:5000/api/delivery/orders/${orderId}/status`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setOrders(orders.map(order => order._id === orderId ? res.data.order : order));
    } catch (error) {
      alert("Failed to update status");
    } finally {
      setUpdatingOrder(null);
    }
  };

  const uploadDeliveryProof = async (orderId, file) => {
    if(!file) return;
    const formData = new FormData();
    formData.append("proof", file);
    try {
      const token = localStorage.getItem("deliveryToken");
      await axios.post(`http://localhost:5000/api/delivery/orders/${orderId}/proof`, formData, {
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "multipart/form-data" },
      });
      alert("Proof uploaded!");
      fetchOrders();
    } catch (error) {
      alert("Upload failed");
    }
  };

  const getNextStatus = (currentStatus) => {
    switch (currentStatus) {
      case "Pending": return "Picked";
      case "Picked": return "OutForDelivery";
      case "OutForDelivery": return ["Delivered", "Failed"];
      case "Failed": return "Pending";
      default: return null;
    }
  };

  const downloadOrdersPDF = () => {
    const doc = new jsPDF();
    doc.text("Delivery Orders Report", 20, 20);

    const tableColumn = ["Order ID", "Customer", "Address", "Items", "Status", "Payout"];
    const tableRows = [];

    orders.forEach(order => {
      const items = order.products?.map(item => `${item.productId?.productName} x${item.quantity}`).join(", ") || "";
      const row = [
        `#${order.orderId}`,
        `${order.userId?.firstName} ${order.userId?.lastName}`,
        `${order.deliveryAddress?.street}, ${order.deliveryAddress?.city}, ${order.deliveryAddress?.pincode}`,
        items,
        order.deliveryStatus,
        `Rs. ${order.deliveryCharge || 0}`
      ];
      tableRows.push(row);
    });

    doc.autoTable(tableColumn, tableRows, { startY: 30 });
    doc.save("delivery_orders_report.pdf");
  };

  if (loading) return <div className="order-loading"><span></span></div>;

  return (
    <div className="shipments-container">
      <header className="shipments-nav">
        <button onClick={() => navigate("/delivery/dashboard")} className="back-btn">
          <FiArrowLeft />
        </button>
        <div className="nav-title">
          <h1>Active Tasks</h1>
          <p>{orders.length} shipments assigned</p>
        </div>
      </header>

      <div className="shipments-list">
        {orders.length === 0 ? (
          <div className="empty-tasks">
            <div className="empty-icon"><FiPackage /></div>
            <h3>All caught up!</h3>
            <p>New assignments will appear here.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div key={order._id} className={`task-card status-border-${order.deliveryStatus.toLowerCase()}`}>
              
              <div className="task-header">
                <div className="task-id">
                  <span>ID:</span> #{order.orderId}
                </div>
                <div className={`task-status ${order.deliveryStatus.toLowerCase()}`}>
                  {order.deliveryStatus}
                </div>
              </div>

              <div className="task-body">
                <div className="customer-info">
                  <div className="info-row">
                    <FiUser className="icon" />
                    <div>
                      <strong>{order.userId?.firstName} {order.userId?.lastName}</strong>
                      <a href={`tel:${order.userId?.phone}`} className="phone-link">
                         <FiPhone /> Call Customer
                      </a>
                    </div>
                  </div>

                  <div className="info-row">
                    <FiMapPin className="icon" />
                    <div className="address-box">
                      <p>{order.deliveryAddress?.street}</p>
                      <small>{order.deliveryAddress?.city}, {order.deliveryAddress?.pincode}</small>
                    </div>
                    <button className="nav-icon-btn" title="Open in Maps">
                        <FiNavigation />
                    </button>
                  </div>
                </div>

                <div className="task-items">
                   <div className="item-count"><FiPackage /> {order.products?.length} Items</div>
                   <div className="item-tags">
                      {order.products?.map((item, i) => (
                        <span key={i} className="item-tag">{item.productId?.productName} x{item.quantity}</span>
                      ))}
                   </div>
                </div>
              </div>

              <div className="task-footer">
                <div className="earnings-preview">
                   <small>Payout</small>
                   <strong>₹{order.deliveryCharge}</strong>
                </div>

                <div className="action-buttons">
                  {order.deliveryStatus === "OutForDelivery" && !order.deliveryProof && (
                    <label className="btn-secondary">
                      <FiCamera /> Proof
                      <input type="file" accept="image/*" onChange={(e) => uploadDeliveryProof(order._id, e.target.files[0])} hidden />
                    </label>
                  )}

                  {(() => {
                    const next = getNextStatus(order.deliveryStatus);
                    if (!next) return null;
                    
                    return Array.isArray(next) ? (
                      next.map(s => (
                        <button 
                          key={s}
                          className={`btn-action ${s === 'Delivered' ? 'btn-green' : 'btn-red'}`}
                          onClick={() => updateOrderStatus(order._id, s)}
                          disabled={updatingOrder === order._id}
                        >
                          {s === 'Delivered' ? <FiCheckCircle /> : <FiXCircle />} {s}
                        </button>
                      ))
                    ) : (
                      <button 
                        className="btn-action btn-blue"
                        onClick={() => updateOrderStatus(order._id, next)}
                        disabled={updatingOrder === order._id}
                      >
                        <FiTruck /> Mark {next}
                      </button>
                    );
                  })()}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default DeliveryOrders;