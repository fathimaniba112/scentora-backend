import React, { useState, useEffect, useCallback } from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "../css/adminhome.css"
import { FiEye } from "react-icons/fi";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { FiDownload } from "react-icons/fi";


import {
  FaShoppingBag,
  FaBoxOpen,
  FaUsers,
  FaRupeeSign,
  FaHourglassHalf
} from "react-icons/fa";
import {
  FiCalendar,
  FiClock,
  FiBarChart2,
  FiTrendingUp
} from "react-icons/fi";
import { FiPlusCircle, FiAlertTriangle } from "react-icons/fi";
import { FaCheckCircle, FaTimesCircle, FaClock } from "react-icons/fa";
import axios from "axios";
import DeliveryBoysManagement from "./DeliveryBoysManagement";
import DeliveryPayoutManagement from "./DeliveryPayoutManagement";

const cssString = `
/* FIX EMPTY SPACE BELOW HEADER */
 

.topbar {
  position: fixed;
  width: 100%;
  top: 0;
  left: 0;
  z-index: 10;
}

.sidebar {
  top: 70px; /* correct */
}

/* Push main content down so it starts exactly below the header */
.main-section {
  padding-top: 95px !important;
}

:root {
  --bg-cream: #f6efe4;
  --gold: #d7a441;
  --dark-gold: #c49538;
  --text-main: #000000;
  --text-gray: #555555;
  --white: #ffffff;

  /* glassmorphism */
  --glass-bg: rgba(255, 255, 255, 0.55);
  --glass-border: rgba(255, 255, 255, 0.3);
}

.theme-dark {
  --bg-cream: #1a1a1a;
  --glass-bg: rgba(40, 40, 40, 0.6);
  --glass-border: rgba(80, 80, 80, 0.3);
  --text-main: #ffffff;
}

.admin-root {
  background: var(--bg-cream);
  min-height: 100vh;
  color: var(--text-main);
  transition: all 0.3s ease-in-out;
}

/* Topbar */
.topbar {
  height: 70px;
  backdrop-filter: blur(12px);
  background: var(--glass-bg);
  border-bottom: 1px solid var(--glass-border);
}

.brand-title {
  font-size: 20px;
  font-weight: bold;
  color: var(--text-main);
}

.brand-sub {
  font-size: 12px;
  color: var(--text-gray);
}

/* Mobile toggle */
.mobile-toggle {
  font-size: 24px;
  background: none;
  border: none;
  color: var(--text-main);
}

/* Sidebar */
.sidebar {
  position: fixed;
  top: 70px;
  left: 0;
  width: 240px;
  height: calc(100vh - 70px);
  background: var(--glass-bg);
  border-right: 1px solid var(--glass-border);
  backdrop-filter: blur(12px);
  padding: 15px;
  transition: 0.3s ease-in-out;
  overflow-y: auto;
}

.sidebar.closed {
  transform: translateX(-100%);
}

.sidebar .menu-btn {
  width: 100%;
  padding: 12px 15px;
  background: transparent;
  border: none;
  text-align: left;
  color: var(--text-main);
  font-weight: 500;
  border-radius: 10px;
  margin-bottom: 8px;
  transition: 0.2s;
}

.sidebar .menu-btn:hover {
  background: var(--gold);
  color: var(--white);
}

/* Main content */
.main-section {
  margin-left: 240px;
  padding: 25px;
  transition: 0.3s ease;
}

@media (max-width: 768px) {
  .main-section {
    margin-left: 0;
  }
}

/* Cards */
.card-box {
  padding: 25px;
  border-radius: 18px;
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  box-shadow: 0 8px 20px rgba(0,0,0,0.08);
  transition: 0.3s ease;
}

.card-box:hover {
  transform: translateY(-3px);
}

/* Dark mode switch */
.switch {
  position: relative;
  width: 46px;
  height: 24px;
  display: inline-block;
}

.switch input {
  display: none;
}

.slider {
  position: absolute;
  background: var(--gold);
  inset: 0;
  border-radius: 30px;
  transition: 0.3s;
}

.slider:before {
  content: "";
  position: absolute;
  width: 18px;
  height: 18px;
  left: 4px;
  top: 3px;
  background: white;
  border-radius: 50%;
  transition: 0.3s;
}

input:checked + .slider {
  background: var(--dark-gold);
}

input:checked + .slider:before {
  transform: translateX(20px);
}

/* Profile circle */
.profile-circle {
  width: 36px;
  height: 36px;
  background: var(--gold);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
  border-radius: 50%;
}

table {
  width: 100%;
  border-collapse: collapse;
}

td, th {
  border: 1px solid var(--glass-border);
  padding: 10px;
}

thead {
  background: var(--gold);
  color: white;
}

/* Status buttons */
.status-btn {
  padding: 10px 15px;
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: 8px;
  color: var(--text-main);
  font-weight: 500;
  transition: 0.3s;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.status-btn:hover {
  background: var(--gold);
  color: var(--white);
}

.icon {
  display: inline-flex;
  align-items: center;
}
`;

export default function AdminDashboardRedesign() {
const statusConfig = {
  Pending: {
    label: "Pending",
    icon: <FaClock />,
    color: "#d97706",
  },
  Success: {
    label: "Success",
    icon: <FaCheckCircle />,
    color: "#16a34a",
  },
  Cancelled: {
    label: "Cancelled",
    icon: <FaTimesCircle />,
    color: "#dc2626",
  },
};


  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [subMenu, setSubMenu] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [dark, setDark] = useState(false);

  // Delivery boys state
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

 const [productForm, setProductForm] = useState({
  productId: "",
  productName: "",
  price: "",
  stock: "",
  category: "",
  status: "",
  description: "",
  image: null,
  showIn: [],        // ✅ ADD THIS
});

  const [outOfStockProducts, setOutOfStockProducts] = useState([]);

  const fetchOutOfStock = async () => {
  try {
    const response = await fetch("http://127.0.0.1:5000/api/products/outofstock");
    const data = await response.json();
    setOutOfStockProducts(data);
  } catch (err) {
    console.error("Error fetching out-of-stock products:", err);
  }
};

const [products, setProducts] = useState([]);
const [loading, setLoading] = useState(false);
const fetchProducts = async () => {
  try {
    setLoading(true);

const response = await fetch("http://127.0.0.1:5000/api/products");

const data = await response.json();

    setProducts(data);
    setLoading(false);

  } catch (err) {
    console.error("Error fetching products:", err);
    setLoading(false);
  }
};

  // Fetch delivery boys
  const fetchDeliveryBoys = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const response = await fetch("http://localhost:5000/api/delivery/delivery-boys", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setDeliveryBoys(data.filter(boy => boy.isActive && boy.isOnline)); // Only active and online delivery boys
    } catch (err) {
      console.error("Error fetching delivery boys:", err);
    }
  };

  // Assign order to delivery boy
  const assignOrderToDeliveryBoy = async (orderId, deliveryBoyId) => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.post(
        "http://localhost:5000/api/delivery/assign-order",
        { orderId, deliveryBoyId, deliveryCharge: 50 },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Order assigned successfully!");
      fetchOrders(); // Refresh orders
      setShowAssignModal(false);
      setSelectedOrder(null);
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to assign order");
    }
  };


 
  const handleChange = (e) => {
    const { name, value } = e.target;
    setProductForm(prev => ({ ...prev, [name]: value }));
  };
const [imagePreview, setImagePreview] = useState(null);

const handleImage = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  setProductForm((prev) => ({
    ...prev,
    image: file, // ✅ single source of truth
  }));

  setImagePreview(URL.createObjectURL(file));
};


 const submitProduct = async () => {
  const formData = new FormData();

  Object.keys(productForm).forEach((key) => {
    if (productForm[key] !== undefined && productForm[key] !== null) {
      // Handle array values properly
      if (Array.isArray(productForm[key])) {
        productForm[key].forEach((item) => {
          formData.append(key, item);
        });
      } else {
        formData.append(key, productForm[key]);
      }
    }
  });

  console.log("Submitting product form:", productForm);
  console.log("Stock value being sent:", productForm.stock, "Type:", typeof productForm.stock);

  const url = editMode
    ? `http://localhost:5000/api/products/${editProductId}`
    : "http://localhost:5000/api/products/add";

  const method = editMode ? "PUT" : "POST";

  const response = await fetch(url, {
    method,
    body: formData,
  });

  if (!response.ok) {
    const text = await response.text();
    console.error("Server error:", text);
    try {
      const errorData = JSON.parse(text);
      alert(`Update failed: ${errorData.message || text}`);
    } catch {
      alert(`Update failed: ${text}`);
    }
    return;
  }

  const data = await response.json();
  alert(data.message);

  // reset
  setProductForm({
    productId: "",
    productName: "",
    price: "",
    stock: "",
    category: "",
    status: "",
    description: "",
  });

  setImagePreview(null);
  setEditMode(false);
  setEditProductId(null);
  fetchProducts();
  setSubMenu("viewProducts");
};

  useEffect(() => {
    if (sidebarOpen && window.innerWidth < 768) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [sidebarOpen]);

  const theme = dark ? "dark" : "light";

  const [adminProfile, setAdminProfile] = useState(() => {
  const saved = localStorage.getItem("adminProfile");
  if (saved) return JSON.parse(saved);
  return {
    adminId: "",
    name: "",
    email: "",
    address: "",
    phone: "",
    image: null,
  };
});

const handleProfileChange = (e) => {
  const { name, value } = e.target;
  setAdminProfile((prev) => ({ ...prev, [name]: value }));
};

const handleProfileImage = (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    setAdminProfile((prev) => ({ ...prev, image: reader.result }));
  };
  reader.readAsDataURL(file);
};

const saveProfile = () => {
  localStorage.setItem("adminProfile", JSON.stringify(adminProfile));
  alert("Profile saved successfully!");
};

const handleLogout = () => {
  localStorage.clear();
  window.location.href = "/login";
};

const [loginUsers, setLoginUsers] = useState([]);
const [loginLoading, setLoginLoading] = useState(false);
const fetchLoginUsers = async (type) => {
  try {
    const token = localStorage.getItem("adminToken"); // ✅ ADD HERE

    const res = await fetch(
      `http://localhost:5000/api/admin/login-users/${type}`,
      {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ ADD HERE
        },
      }
    );

    const data = await res.json();
    setLoginUsers(Array.isArray(data) ? data : []);
  } catch (error) {
    console.error("Failed to fetch login users", error);
    setLoginUsers([]);
  }
};

const deleteUser = async (userId) => {
  if (!window.confirm("Are you sure you want to delete this user?")) return;

  try {
    const token = localStorage.getItem("adminToken");

    const res = await fetch(
      `http://localhost:5000/api/auth/users/${userId}`,
      {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await res.json();

    
    
    alert(data.message);

    // Remove deleted user from UI instantly
    setLoginUsers((prev) => prev.filter((u) => u._id !== userId));
  } catch (error) {
    console.error("Failed to delete user", error);
  }
};
const downloadUsersPDF = () => {
  if (!loginUsers || loginUsers.length === 0) {
    alert("No data available");
    return;
  }

  const doc = new jsPDF();

  doc.setFontSize(18);
  doc.text("User Login Report", 14, 15);

  doc.setFontSize(11);
  doc.text(`Period: ${subMenu?.toUpperCase()}`, 14, 22);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);

  const tableColumn = ["User Name", "Email", "Last Login"];

  const tableRows = loginUsers.map((user) => [
    user.firstName || "-",
    user.email || "-",
    user.lastLogin
      ? new Date(user.lastLogin).toLocaleString()
      : "-"
  ]);

  // ✅ THIS LINE FIXES THE ERROR
  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 35,
    styles: { fontSize: 10 },
    headStyles: { fillColor: [215, 164, 65] }
  });

  doc.save(`user-log-${subMenu}.pdf`);
};

const [selectedProduct, setSelectedProduct] = useState(null);
const [showModal, setShowModal] = useState(false);
 
const viewProduct = async (id) => {
  const token = localStorage.getItem("adminToken");

  const res = await fetch(
    `http://localhost:5000/api/admin/products/${id}`,
    {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  );

  const data = await res.json();
  setSelectedProduct(data);
  setShowModal(true);
};


 
const deleteProduct = async (id) => {
  if (!window.confirm("Are you sure?")) return;

  await fetch(`http://localhost:5000/api/admin/products/${id}`, {
    method: "DELETE",
  });

  await fetchProducts(); // ✅ RELOAD FROM DATABASE
};

 const getBase64FromUrl = async (url) => {
  const res = await fetch(url);
  const blob = await res.blob();

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(blob);
    reader.onloadend = () => resolve(reader.result);
  });
};
const downloadProductsPDF = () => {
  if (!products || products.length === 0) {
    alert("No products found");
    return;
  }

  const doc = new jsPDF();
  doc.setFontSize(16);
  doc.text("Scentora Products", 14, 15);

  const rows = products.map((p) => [
    p.productId,
    p.productName,
    p.category,
    p.price,
    p.stock,
    p.status
  ]);

  doc.autoTable({
    head: [["Product ID","Name", "Category", "Price", "Stock", "Status"]],
    body: rows,
    startY: 25
  });

  doc.save("products.pdf");
};

const downloadOrdersPDF = () => {
  if (!orders || orders.length === 0) {
    alert("No orders found");
    return;
  }

  const doc = new jsPDF();
  doc.setFontSize(18);
  doc.text("Orders Report", 14, 15);

  doc.setFontSize(11);
  doc.text(`Status: ${orderStatus}`, 14, 22);
  doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);

  const tableColumn = ["Order ID", "Products", "Amount", "Status", "Delivery Status"];

  const tableRows = orders.map((order) => [
    order.orderId,
    Array.isArray(order.products) && order.products.length > 0
      ? order.products.map((p) => `${p.productId?.productName || "Unknown"} x ${p.quantity}`).join(", ")
      : "-",
    `₹${order.amount}`,
    order.status,
    order.deliveryStatus || "Not Assigned"
  ]);

  autoTable(doc, {
    head: [tableColumn],
    body: tableRows,
    startY: 35,
    styles: { fontSize: 10 },
    headStyles: { fillColor: [215, 164, 65] }
  });

  doc.save(`orders-${orderStatus}.pdf`);
};

const [editMode, setEditMode] = useState(false);
const [editProductId, setEditProductId] = useState(null);
const editProduct = (product) => {
setProductForm({
  productId: product.productId || "",
  productName: product.productName || "",
  price: product.price ?? "",
  stock: product.stock ?? "",
  category: product.category || "",
  status: product.status || "",
  description: product.description || "",
  image: null,
  showIn: Array.isArray(product.showIn) ? product.showIn : [], // ✅ FIX
});


  setImagePreview(`http://localhost:5000/uploads/${product.image}`);
  setEditProductId(product._id);
  setEditMode(true);
  setSubMenu("addProduct");
};

const handleShowIn = (e) => {
  const { value, checked } = e.target;

  setProductForm((prev) => {
    const safeShowIn = Array.isArray(prev.showIn) ? prev.showIn : [];

    return {
      ...prev,
      showIn: checked
        ? [...safeShowIn, value]
        : safeShowIn.filter((v) => v !== value),
    };
  });
};

//-----------------------------admin order----------------------------------------------------------------
const [orders, setOrders] = useState([]);
const token = localStorage.getItem("adminToken");
const [orderStatus, setOrderStatus] = useState("Pending");
   const [tab, setTab] = useState("Pending");

const fetchOrders = useCallback(async () => {
  try {
    const res = await axios.get(
      `http://localhost:5000/api/admin/orders/${orderStatus}`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );
    setOrders(res.data);
  } catch (err) {
    console.error("Error fetching orders:", err);
    setOrders([]);
  }
}, [orderStatus, token]);

useEffect(() => {
  console.log("Order status selected:", orderStatus);
  fetchOrders();
}, [orderStatus, fetchOrders]);



   const updateStatus = async (id, newStatus) => {
  try {
    const token = localStorage.getItem("adminToken");

    await axios.put(
      `http://localhost:5000/api/admin/orders/${id}`,
      { status: newStatus },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    alert(`Order marked as ${newStatus}`);
    fetchOrders(); // refresh list
  } catch (error) {
    console.error("Status update failed:", error);
    alert("Failed to update order");
  }
};
///e------------------------------------------------------------------------------------------------------
const [stats, setStats] = useState({
  totalOrders: 0,
  totalProducts: 0,
  totalCustomers: 0,
  totalRevenue: 0,
  pendingOrders: 0,
  successOrders: 0,
  cancelledOrders: 0
});

useEffect(() => {
  fetchDashboardStats();
}, []);

const fetchDashboardStats = async () => {
  try {
    const token = localStorage.getItem("adminToken"); // ✅ SAME KEY AS LOGIN

    const res = await axios.get(
      "http://localhost:5000/api/admin/dashboard-stats",
      {
        headers: {
          Authorization: `Bearer ${token}`, // ✅ REQUIRED
        },
      }
    );

    console.log("✅ Dashboard stats:", res.data);
    setStats(res.data);
  } catch (error) {
    console.error(
      "❌ Dashboard stats error:",
      error.response?.data || error.message
    );
  }
};



///e------------------------------------------------------------------------------------------------------
  return (
    <div className={`admin-root theme-${theme}`}>
      <style>{cssString}</style>

      {/* Top Bar */}
      <header className="topbar d-flex align-items-center justify-content-between px-3">
        <div className="d-flex align-items-center gap-3">
          <button
            className="btn btn-ghost mobile-toggle"
            onClick={() => setSidebarOpen((s) => !s)}
          >
            ☰
          </button>

          <div className="brand">
<div className="brand-title">
  {adminProfile?.name ? `Admin (${adminProfile.name})` : "Admin"}
</div>

            <div className="brand-sub">Perfume UAE Dashboard</div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-3">
          

          <label className="switch">
            <input type="checkbox" checked={dark} onChange={() => setDark(!dark)} />
            <span className="slider" />
          </label>

         
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "" : "closed"}`}>
        {["dashboard", "users", "products", "orders", "delivery-boys", "payouts", "settings"].map((item) => (
          <button
            key={item}
            className="menu-btn"
            onClick={() => {
              setActiveMenu(item);
              setSubMenu(null);
            }}
          >
            {item.toUpperCase()}
          </button>
        ))}
      </aside>

      {/* Main Content */}
      <main className="main-section">
{activeMenu === "dashboard" && (
  <div>
    <h1 className="section-title mb-4">Dashboard Overview</h1>

    <div className="row g-4">

      {/* Total Orders */}
      <div className="col-12 col-md-6 col-lg-4">
        <div className="stat-card">
          <div className="stat-icon">
            <FaShoppingBag />
          </div>
          <div className="stat-info">
            <h4>Total Orders</h4>
         <p className="stat-number">{stats.totalOrders}</p>

          </div>
        </div>
      </div>

      {/* Total Products */}
      <div className="col-12 col-md-6 col-lg-4">
        <div className="stat-card">
          <div className="stat-icon">
            <FaBoxOpen />
          </div>
          <div className="stat-info">
            <h4>Total Products</h4>
            <p className="stat-number">{stats.totalProducts}</p>

          </div>
        </div>
      </div>

      {/* Total Customers */}
      <div className="col-12 col-md-6 col-lg-4">
        <div className="stat-card">
          <div className="stat-icon">
            <FaUsers />
          </div>
          <div className="stat-info">
            <h4>Total Customers</h4>
           <p className="stat-number">{stats.totalCustomers}</p>

          </div>
        </div>
      </div>

      {/* Total Revenue */}
      <div className="col-12 col-md-6 col-lg-4">
        <div className="stat-card">
          <div className="stat-icon">
            <FaRupeeSign />
          </div>
          <div className="stat-info">
            <h4>Total Revenue</h4>
           <p className="stat-number">₹ {stats.totalRevenue}</p>

          </div>
        </div>
      </div>

      {/* Cancelled */}
      <div className="col-12 col-md-6 col-lg-4">
        <div className="stat-card">
          <div className="stat-icon text-danger">
            <FaTimesCircle />
          </div>
          <div className="stat-info">
            <h4>Cancelled</h4>
            <p className="stat-number">{stats.cancelledOrders}</p>
          </div>
        </div>
      </div>

      {/* Pending */}
      <div className="col-12 col-md-6 col-lg-4">
        <div className="stat-card">
          <div className="stat-icon text-warning">
            <FaHourglassHalf />
          </div>
          <div className="stat-info">
            <h4>Pending</h4>
            <p className="stat-number">{stats.pendingOrders}</p>

          </div>
        </div>
      </div>

      {/* Successed */}
      <div className="col-12 col-md-6 col-lg-4">
        <div className="stat-card">
          <div className="stat-icon text-success">
            <FaCheckCircle />
          </div>
          <div className="stat-info">
            <h4>Successed</h4>
           <p className="stat-number">{stats.successOrders}</p>

          </div>
        </div>
      </div>

        </div>

      </div>
)}

        {/* Users */}
        {activeMenu === "users" && (
          <div>
            <h2>User Logs</h2>

            <div className="my-3 d-flex gap-2 flex-wrap">

  {[
    { key: "today", label: "Today", icon: <FiClock /> },
    { key: "week", label: "Week", icon: <FiCalendar /> },
    { key: "month", label: "Month", icon: <FiBarChart2 /> },
    { key: "year", label: "Year", icon: <FiTrendingUp /> },
  ].map((item) => (
   <button
  key={item.key}
  className={`glass-btn ${subMenu === item.key ? "active" : ""}`}
  onClick={() => {
    setSubMenu(item.key);
    fetchLoginUsers(item.key); // ✅ HERE
  }}
>

      {item.icon}
      <span>{item.label}</span>
    </button>
  ))}

</div>

            {subMenu && (
              <div className="card-box mt-3">
                <h4>Users Logged: {subMenu.toUpperCase()}</h4>
               <div className="text-end mb-3">
  <button
    className="btn btn-outline-dark"
    onClick={downloadUsersPDF}
  >
    Download PDF
  </button>
</div>


<div className="user-table-wrapper">
  <table className="user-table">
                <thead>
  <tr>
    <th>User Name</th>
    <th>Email</th>
    <th>Login Time</th>
    <th>Action</th>
  </tr>
</thead>

             <tbody>
  {loginLoading ? (
    <tr>
      <td colSpan="4">Loading...</td>
    </tr>
  ) : loginUsers.length === 0 ? (
    <tr>
      <td colSpan="4">No users logged in</td>
    </tr>
  ) : (
    loginUsers.map((user) => (
      <tr key={user._id}>
        <td>{user.firstName}</td>
        <td>{user.email}</td>
        <td>
          {user.lastLogin
            ? new Date(user.lastLogin).toLocaleString()
            : "—"}
        </td>
        <td>
          <button
            className="btn btn-sm btn-danger"
            onClick={() => deleteUser(user._id)}
          >
            Delete
          </button>
        </td>
      </tr>
    ))
  )}
</tbody>


                </table>
              </div>
              </div>
            )}
          </div>
        )}

        {/* Products */}
        {activeMenu === "products" && (
          <div>
            <h2>Products</h2>

 <div className="my-3 d-flex gap-2 flex-wrap">

  <button
    className={`glass-btn-2 ${subMenu === "addProduct" ? "active" : ""}`}
    onClick={() => setSubMenu("addProduct")}
  >
    <FiPlusCircle />
    <span>Add Product</span>
  </button>

<button
  className={`glass-btn-2 ${subMenu === "outOfStock" ? "active" : ""}`}
  onClick={() => {
    setSubMenu("outOfStock");
    fetchOutOfStock();   // load out-of-stock items
  }}
>
  <FiAlertTriangle />
  <span>Out of Stock</span>
</button>

<button
  className={`glass-btn-2 ${subMenu === "viewProducts" ? "active" : ""}`}
  onClick={() => {
    setSubMenu("viewProducts");
    fetchProducts(); // load products from database
  }}
>
  <FiEye />
  <span>View Products</span>
</button>

</div>


{subMenu === "addProduct" && (
  <div className="product-form-card glass-box mt-4">

<h3 className="product-form-title">
  {editMode ? "Edit Product" : "Add New Product"}
</h3>

    <div className="row g-4 mt-2">

      {/* Product ID */}
      <div className="col-md-6">
        <label className="form-label-custom">🆔 Product ID</label>
       <input
  name="productId"
  value={productForm.productId}
  className="form-control form-input-custom"
  placeholder="Product ID"
  onChange={handleChange}
/>

      </div>

      {/* Product Name */}
      <div className="col-md-6">
        <label className="form-label-custom">🏷️ Product Name</label>
        <input
  name="productName"
  value={productForm.productName}
  className="form-control form-input-custom"
  placeholder="Product Name"
  onChange={handleChange}
/>

      </div>

      {/* Price */}
      <div className="col-md-6">
        <label className="form-label-custom">💰 Price</label>
     <input
  type="number"        // ✅ IMPORTANT
  name="price"
  value={productForm.price}
  className="form-control form-input-custom"
  placeholder="Price"
  onChange={handleChange}
/>


      </div>

{/* Stock */}
<div className="col-md-6">
  <label className="form-label-custom">📦 Stock</label>
  <input
  name="stock"
  type="number"
  value={productForm.stock}
  className="form-control form-input-custom"
  placeholder="Stock"
  onChange={(e) => {
    handleChange(e);
    const value = Number(e.target.value);
    setProductForm(prev => ({
      ...prev,
      status: value > 0 ? "Available" : "Out of Stock"
    }));
  }}
/>

</div>

{/* Category Dropdown */}
<div className="col-md-6">
  <label className="form-label-custom">🗂️ Category</label>
 <select
  name="category"
  value={productForm.category}
  className="form-control form-input-custom"
  onChange={handleChange}
>
  <option value="">Select Category</option>
  <option>Parfum / Extrait de Parfum</option>
  <option>Eau de Parfum (EDP)</option>
  <option>Eau de Toilette (EDT)</option>
  <option>Eau de Cologne (EDC)</option>
  <option>Eau Fraîche</option>
  <option>Body Mist / Body Spray</option>
  <option>Hair Mist / Hair Perfume</option>
  <option>Perfumed Body Lotion / Body Cream</option>
  <option>Perfume Oil / Roll-On Oil</option>
  <option>Solid Perfume</option>
</select>

</div>

{/* Auto Status - No manual typing */}
<div className="col-md-6">
  <label className="form-label-custom">✔️ Status</label>
 <input
  name="status"
  value={productForm.status}
  className="form-control form-input-custom"
  readOnly
/>

</div>

{/* Upload Image */}
<div className="col-12">
  <label className="form-label-custom">📸 Upload Product Image</label>

  <div className="upload-box">
    <span className="upload-text">Click to upload product image</span>
    <input
      type="file"
      accept="image/*"
      className="upload-input"
      onChange={handleImage}
    />
  </div>

  {/* Image Preview */}
  {imagePreview && (
    <div className="mt-3 text-center">
      <img
        src={imagePreview}
        alt="Product Preview"
        className="img-fluid rounded"
        style={{ maxHeight: "200px" }}
      />
    </div>
  )}
</div>


      {/* Description */}
      <div className="col-12">
        <label className="form-label-custom">📝 Description</label>
      <textarea
  name="description"
  rows="4"
  value={productForm.description}
  className="form-control form-input-custom"
  placeholder="Enter product description"
  onChange={handleChange}
/>
<label className="form-label-custom">📌 Show In</label>

<div className="d-flex gap-4 flex-wrap">
  <label>
    <input
      type="checkbox"
      value="iconics"
      checked={productForm.showIn?.includes("iconics")}
      onChange={handleShowIn}
    />{" "}
    Iconics
  </label>

  <label>
    <input
      type="checkbox"
      value="essentials"
      checked={productForm.showIn?.includes("essentials")}
      onChange={handleShowIn}
    />{" "}
    Essentials
  </label>

  <label>
    <input
      type="checkbox"
      value="featured"
      checked={productForm.showIn?.includes("featured")}
      onChange={handleShowIn}
    />{" "}
    Featured
  </label>

  <label>
    <input
      type="checkbox"
      value="hero"
      checked={productForm.showIn?.includes("hero")}
      onChange={handleShowIn}
    />{" "}
    Hero Banner
  </label>
</div>

      </div>

      {/* Submit Button */}
      <div className="col-12 mt-2">
       <button className="btn save-btn w-100" onClick={submitProduct}>
  {editMode ? "Update Product" : "Submit Product"}
</button>

      </div>

    </div>
  </div>
)}


{subMenu === "outOfStock" && (
  <div className="card-box mt-3">
    <h4>Out of Stock Products</h4>

    {outOfStockProducts.length === 0 ? (
      <p>No products are out of stock</p>
    ) : (
      <table>
        <thead>
          <tr>
            <th>Image</th>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
          </tr>
        </thead>
        <tbody>
          {outOfStockProducts.map((p) => (
            <tr key={p._id}>
              <td>
                <img
                  src={`http://localhost:5000/uploads/${p.image}`}
                  width="60"
                  height="60"
                  style={{ borderRadius: "6px" }}
                />
              </td>
              <td>{p.productId}</td>
              <td>{p.productName}</td>
              <td>{p.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )}
  </div>
)}
</div>
        )}
     {subMenu === "viewProducts" && (
  <>
    <div className="glass-box product-list-card mt-4">
      <h3 className="product-form-title">All Products</h3>
      <div className="d-flex justify-content-end mb-3">
  <button
    className="glass-btn-2"
    onClick={() => downloadProductsPDF(products)}

  >
    <FiDownload size={18} />
    Download PDF
  </button>
</div>


      {loading ? (
        <p>Loading products...</p>
      ) : products.length === 0 ? (
        <p>No products found.</p>
      ) : (
       <div className="product-table-wrap">
  <table className="product-table">
            <thead>
              <tr>
                <th>Image</th>
                <th>ID</th>
                <th>Name</th>
                <th >Price</th>
                <th>Stock</th>
                <th>Status</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <img className="product-thumb"
                      src={`http://localhost:5000/uploads/${p.image}`}
                      width="60"
                    />
                  </td>
                  <td>{p.productId}</td>
                  <td>{p.productName}</td>
                  <td>{p.price}</td>
                  <td>{p.stock}</td>
                  <td>{p.status}</td>
                  <td>{p.category}</td>
                 <td className="d-flex gap-2">
  <button
    className="btn btn-sm btn-info"
    onClick={() => viewProduct(p._id)}
  >
    View
  </button>

  <button
    className="btn btn-sm btn-warning"
    onClick={() => editProduct(p)}
  >
    Edit
  </button>

  <button
    className="btn btn-sm btn-danger"
    onClick={() => deleteProduct(p._id)}
  >
    Delete
  </button>
</td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>

    {/* ✅ MODAL */}
    {showModal && selectedProduct && (
      <div
        className="modal fade show d-block"
        style={{ backgroundColor: "rgba(0,0,0,0.5)", zIndex: 9999 }}
      >
        <div className="modal-dialog modal-lg modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Product Details</h5>
              <button
                className="btn-close"
                onClick={() => setShowModal(false)}
              />
            </div>

            <div className="modal-body">
              <img
                src={`http://localhost:5000/uploads/${selectedProduct.image}`}
                className="img-fluid mb-3"
                alt="product"
              />

              <p><b>ID:</b> {selectedProduct.productId}</p>
              <p><b>Name:</b> {selectedProduct.productName}</p>
              <p><b>Price:</b> ₹{selectedProduct.price}</p>
              <p><b>Stock:</b> {selectedProduct.stock}</p>
              <p><b>Status:</b> {selectedProduct.status}</p>
              <p><b>Category:</b> {selectedProduct.category}</p>
              <p><b>Description:</b> {selectedProduct.description}</p>
            </div>
          </div>
        </div>
      </div>
    )}
  </>
)}


 {/* Orders */}
{activeMenu === "orders" && (
  <div>
    <h2>Orders</h2>

    <div className="my-3 d-flex gap-3 flex-wrap">
  {Object.keys(statusConfig).map((key) => (
<button
  key={key}
  onClick={() => setOrderStatus(key)}
  className="status-btn"

  style={{
    border: `2px solid ${statusConfig[key].color}`,
    color: statusConfig[key].color
  }}
>
  <span className="icon">{statusConfig[key].icon}</span>
  {statusConfig[key].label}
</button>

))}


    </div>

    
      <div className="card-box mt-3">
<h4>Orders: {subMenu ? subMenu.toUpperCase() : orderStatus.toUpperCase()}</h4>

<div className="text-end mb-3">
  <button
    className="glass-btn-2"
    onClick={downloadOrdersPDF}
  >
    <FiDownload size={18} />
    Download PDF
  </button>
</div>

        <table>
    <thead>
  <tr>
    <th>Order ID</th>
     
     <th>Products</th>
    <th>Amount</th>
    <th>Status</th>
    <th>Delivery Status</th>
    {orderStatus === "Success" && <th>Assign Delivery</th>}
    {orderStatus === "Pending" && <th>Action</th>}
  </tr>
</thead>


 <tbody>
  {orders.map((order) => (
    <tr key={order._id}>
      <td>{order.orderId}</td>
       
     <td>
  {Array.isArray(order.products) && order.products.length > 0
    ? order.products.map((p) => (
        <div key={p._id}>
          {p.productId?.productName || "Unknown Product"} x {p.quantity}

        </div>
      ))
    : "—"}
</td>

      <td>₹{order.amount}</td>
      <td>{order.status}</td>
      <td>
        <span style={{
          padding: "4px 8px",
          borderRadius: "4px",
          fontSize: "12px",
          background: order.deliveryStatus === "Delivered" ? "#d4edda" :
                     order.deliveryStatus === "OutForDelivery" ? "#fff3cd" :
                     order.deliveryStatus === "Picked" ? "#cce5ff" : "#f8f9fa",
          color: order.deliveryStatus === "Delivered" ? "#155724" :
                 order.deliveryStatus === "OutForDelivery" ? "#856404" :
                 order.deliveryStatus === "Picked" ? "#004085" : "#6c757d"
        }}>
          {order.deliveryStatus || "Not Assigned"}
        </span>
      </td>

      {orderStatus === "Success" && (
        <td>
          {order.deliveryBoyId ? (
            <span style={{ color: "#28a745", fontWeight: "bold" }}>
              Assigned
            </span>
          ) : (
            <button
              onClick={() => {
                setSelectedOrder(order);
                setShowAssignModal(true);
                fetchDeliveryBoys();
              }}
              className="btn btn-sm btn-primary"
            >
              Assign
            </button>
          )}
        </td>
      )}

      {orderStatus === "Pending" && (
        <td>
          <button
            onClick={() => updateStatus(order._id, "Success")}
            className="btn btn-sm btn-success me-2"
          >
            Success
          </button>

          <button
            onClick={() => updateStatus(order._id, "Cancelled")}
            className="btn btn-sm btn-danger"
          >
            Cancel
          </button>
        </td>
      )}
    </tr>
  ))}
</tbody>


    </table>
      </div>
    
  </div>
)}

{/* Delivery Assignment Modal */}
{showAssignModal && selectedOrder && (
  <div style={{
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
  }}>
    <div style={{
      background: "white",
      padding: "20px",
      borderRadius: "10px",
      maxWidth: "500px",
      width: "90%",
      maxHeight: "80vh",
      overflow: "auto",
    }}>
      <h4>Assign Order to Delivery Boy</h4>
      <p><strong>Order ID:</strong> {selectedOrder.orderId}</p>
      <p><strong>Amount:</strong> ₹{selectedOrder.amount}</p>

      <div style={{ marginTop: "20px" }}>
        <h5>Available Delivery Boys:</h5>
        {deliveryBoys.length === 0 ? (
          <p style={{ color: "#dc3545" }}>No online delivery boys available</p>
        ) : (
          <div style={{ display: "grid", gap: "10px" }}>
            {deliveryBoys.map((boy) => (
              <div
                key={boy._id}
                style={{
                  border: "1px solid #dee2e6",
                  borderRadius: "5px",
                  padding: "10px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <strong>{boy.firstName} {boy.lastName}</strong>
                  <br />
                  <small>{boy.phone} | {boy.totalDeliveries} deliveries</small>
                </div>
                <button
                  onClick={() => assignOrderToDeliveryBoy(selectedOrder._id, boy._id)}
                  style={{
                    padding: "8px 16px",
                    background: "#28a745",
                    color: "white",
                    border: "none",
                    borderRadius: "4px",
                    cursor: "pointer",
                  }}
                >
                  Assign
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ marginTop: "20px", textAlign: "right" }}>
        <button
          onClick={() => {
            setShowAssignModal(false);
            setSelectedOrder(null);
          }}
          style={{
            padding: "8px 16px",
            background: "#6c757d",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}

{/* Delivery Boys */}
{activeMenu === "delivery-boys" && (
  <DeliveryBoysManagement />
)}

{/* Payouts */}
{activeMenu === "payouts" && (
  <DeliveryPayoutManagement />
)}

{/* Settings */}
{activeMenu === "settings" && (
  <div>
    <h2>Settings</h2>

    <div className="my-3 d-flex gap-2 flex-wrap">
      <button className="glass-btn3" onClick={() => setSubMenu("profile")}>
        <span>👤</span> Profile
      </button>
<button className="glass-btn3 danger" onClick={handleLogout}>
  <span>🚪</span> Logout
</button>

    </div>

 {subMenu === "profile" && (
  <div className="profile-card glass-box mt-4">
    <h3 className="profile-title">Admin Profile</h3>

    <div className="row g-4 mt-2">

      {/* TEXT FIELDS */}
      {[
        { key: "adminId", label: "Admin ID", icon: "🆔" },
        { key: "name", label: "Name", icon: "👤" },
        { key: "email", label: "Email", icon: "📧" },
        { key: "address", label: "Address", icon: "🏠" },
        { key: "phone", label: "Phone", icon: "📱" }
      ].map((field) => (
        <div className="col-md-6" key={field.key}>
          <label className="form-label-custom">
            {field.icon} {field.label}
          </label>
          <input
            name={field.key}
            className="form-control form-input-custom"
            placeholder={field.label}
            value={adminProfile[field.key] || ""}
            onChange={handleProfileChange}
          />
        </div>
      ))}

      {/* IMAGE UPLOAD */}
      <div className="col-12">
        <label className="form-label-custom">📷 Upload Profile Image</label>

        <div className="upload-box">
          {adminProfile.image ? (
            <img
              src={adminProfile.image}
              alt="Profile"
              width="90"
              height="90"
              style={{ borderRadius: "10px", marginBottom: "10px" }}
            />
          ) : (
            <span className="upload-text">Click to upload</span>
          )}

          <input type="file" className="upload-input" onChange={handleProfileImage} />
        </div>
      </div>

      {/* SAVE BUTTON */}
      <div className="col-12 mt-2">
        <button className="btn save-btn w-100" onClick={saveProfile}>
          Save Profile
        </button>
      </div>
    </div>
  </div>
)}
</div>)}
 
</main>

</div>
);
}
