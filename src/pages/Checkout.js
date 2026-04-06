import axios from "axios";
import { useEffect, useState } from "react";

const Checkout = ({ totalAmount }) => {
  const [cartItems, setCartItems] = useState([]);
  const [user, setUser] = useState(null);
const token = localStorage.getItem("token");

  // 🔹 Load user + cart
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    setUser(storedUser);

    const fetchCart = async () => {
      const res = await axios.get("http://localhost:5000/api/cart", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      setCartItems(res.data.items || []);
    };

    fetchCart();
  }, []);

  const handlePayment = async () => {
  try {
    if (!user || cartItems.length === 0) {
      alert("User or cart missing");
      return;
    }

    // 1️⃣ Create Razorpay order
// ✅ Convert cart items to Order schema format
const formattedProducts = cartItems.map(item => ({
  productId: item.product?._id || item.productId,
  quantity: item.quantity,
  price: item.product?.price || item.price,
}));

// ✅ Create Razorpay order
const { data } = await axios.post(
  "http://localhost:5000/api/payment/create-order",
  {
    amount: totalAmount,
    products: formattedProducts, // ✅ IMPORTANT FIX
  },
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);


    const options = {
      key: data.key,                // ✅ from backend
      amount: data.amount,          // ✅ FIX
      currency: data.currency,
      name: "Scentora",
      description: "Order Payment",
      order_id: data.orderId,       // ✅ FIX

      handler: async function (response) {
        try {
          const verifyRes = await axios.post(
            "http://localhost:5000/api/payment/verify-payment",
            {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }
          );

          if (verifyRes.data.success) {
            await axios.delete("http://localhost:5000/api/cart/clear", {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            });

            alert("Payment Successful 🎉");
            window.location.href = "/userhome";
          } else {
            alert("Payment Failed ❌");
          }
        } catch (err) {
          console.error("Verify payment error:", err);
          alert("Payment verification failed");
        }
      },

      theme: { color: "#3399cc" },
    };

    const rzp = new window.Razorpay(options);
    rzp.open();
  } catch (error) {
    console.error(error);
    alert("Something went wrong");
  }
};


  return (
    <button onClick={handlePayment}>
      Pay ₹{totalAmount}
    </button>
  );
};

export default Checkout;
