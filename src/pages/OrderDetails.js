import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";

const OrderDetails = () => {
  const { id } = useParams();
  const [order, setOrder] = useState({});
  const token = localStorage.getItem("token");

  useEffect(() => {
    axios.get(`http://localhost:5000/api/user/orders/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then(res => setOrder(res.data));
  }, [id]);

  return (
    <div className="container my-5">
      <h3>Order Details</h3>
      <p>Order ID: {order.orderId}</p>
      <p>Status: {order.status}</p>
      <p>Amount: ₹{order.amount}</p>

      <a
        href={`http://localhost:5000/api/user/orders/${id}/invoice`}
        target="_blank"
        rel="noreferrer"
      >
        Download Invoice
      </a>
    </div>
  );
};

export default OrderDetails;
