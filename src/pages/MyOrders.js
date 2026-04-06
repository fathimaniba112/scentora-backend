import React, { useEffect, useState } from "react";
import { getMyOrders } from "../api/orderApi";

const MyOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    getMyOrders()
      .then((res) => setOrders(res.data))
      .catch((err) => console.error(err));
  }, []);

  return (
    <div className="orders-page">
      <h2>My Orders</h2>

      {orders.length === 0 ? (
        <p>No orders found</p>
      ) : (
        orders.map((order) => (
          <div key={order._id} className="order-card">
            <p><strong>Order ID:</strong> {order.orderId}</p>
            <p><strong>Amount:</strong> ₹{order.amount}</p>
            <p><strong>Status:</strong> {order.status}</p>
            <p><strong>Date:</strong> {new Date(order.createdAt).toLocaleDateString()}</p>

            <div className="products">
              {order.products.map((p, i) => (
                <p key={i}>{p.name} × {p.quantity}</p>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  );
};

export default MyOrders;
