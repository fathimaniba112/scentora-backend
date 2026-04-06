import React, { useState } from "react";
import "../css/account.css";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Account = () => {
    const [activeTab, setActiveTab] = useState("register");
    const [otpSent, setOtpSent] = useState(false);
    const [otp, setOtp] = useState("");
    const [loginData, setLoginData] = useState({
        email: "",
        password: "",
      });
const handleLoginChange = (e) => {
  setLoginData({
    ...loginData,
    [e.target.name]: e.target.value,
  });
};

const handleLogin = async (e) => {
  e.preventDefault();

  try {
    const res = await axios.post(
      "http://localhost:5000/api/auth/login",
      loginData
    );

    localStorage.setItem("token", res.data.token);
    localStorage.setItem("user", JSON.stringify(res.data.user));

    alert("Login successful 🎉");

    navigate("/userhome"); // ✅ FIXED
  } catch (err) {
    alert(err.response?.data?.message || "Invalid email or password");
  }
};



    const navigate = useNavigate();

      const [formData, setFormData] = useState({
        email: "",
        title: "",
        firstName: "",
        lastName: "",
        countryCode: "+91",
        phone: "",
        dobDay: "",
        dobMonth: "",
        dobYear: "",
        password: "",
        location: "India",
      });
const sendOtp = async () => {
  await axios.post("http://localhost:5000/api/auth/send-otp", {
    email: formData.email,
  });

  alert("OTP sent");

  navigate("/verify-otp", {
    state: {
      formData, // ✅ pass ALL user data
    },
  });
};



      const handleChange = (e) => {
        setFormData({
          ...formData,
          [e.target.name]: e.target.value,
        });
      };

const handleContinue = async (e) => {
  e.preventDefault();

  try {
    await sendOtp();
  } catch (err) {
    alert(err.response?.data?.message || "Failed to send OTP");
  }
};

const [adminData, setAdminData] = useState({
  email: "",
  password: "",
});
const handleAdminChange = (e) => {
  setAdminData({
    ...adminData,
    [e.target.name]: e.target.value,
  });
};
const handleAdminLogin = async (e) => {
  e.preventDefault();

  try {
    const res = await axios.post(
      "http://localhost:5000/api/admin/login",
      adminData
    );

    // ✅ ADD THESE LINES HERE
    localStorage.setItem("adminToken", res.data.token);

    // optional: store admin info
    localStorage.setItem("adminProfile", JSON.stringify(res.data.admin));

    // redirect to admin dashboard
    navigate("/admin-home");

  } catch (err) {
    alert(err.response?.data?.message || "Invalid admin credentials");
  }
};

const [deliveryData, setDeliveryData] = useState({
  uid: "",
  password: "",
});
const handleDeliveryChange = (e) => {
  setDeliveryData({
    ...deliveryData,
    [e.target.name]: e.target.value,
  });
};
const handleDeliveryLogin = async (e) => {
  e.preventDefault();

  try {
    const res = await axios.post(
      "http://localhost:5000/api/delivery/login",
      deliveryData
    );

    localStorage.setItem("deliveryToken", res.data.token);
    localStorage.setItem("deliveryBoy", JSON.stringify(res.data.deliveryBoy));

    alert("Delivery Boy Login successful 🎉");

    navigate("/delivery/dashboard");
  } catch (err) {
    alert(err.response?.data?.message || "Invalid uid or password");
  }
};


 

  return (
    <div className="account-page container">
      <div className="row justify-content-center">
        <div className="col-lg-6 col-md-8 col-sm-12">

          <h1 className="account-title text-center">ACCOUNT</h1>

          <div className="account-tabs d-flex justify-content-center">
            <button
              className={`tab-btn ${activeTab === "signin" ? "active" : ""}`}
              onClick={() => setActiveTab("signin")}
              type="button"
            >
              SIGN IN
            </button>

            <button
              className={`tab-btn ${activeTab === "register" ? "active" : ""}`}
              onClick={() => setActiveTab("register")}
              type="button"
            >
              REGISTER
            </button>
           <button
              className={`tab-btn ${activeTab === "admin" ? "active" : ""}`}
              onClick={() => setActiveTab("admin")}
              type="button"
            >
              ADMIN
            </button>
            <button
              className={`tab-btn ${activeTab === "delivery" ? "active" : ""}`}
              onClick={() => setActiveTab("delivery")}
              type="button"
            >
              DELIVERY BOY
            </button>

          </div>

          <div className="tab-divider"></div>
{activeTab === "signin" && (
  <>
    <div className="account-text">
      <p>
        Sign in to your <strong>SCENTORA</strong> account to manage your orders
        and personal information.
      </p>
    </div>

    <form className="signin-form" onSubmit={handleLogin}>
      <div className="form-group mb-4">
        <label>Email</label>
        <input
          type="email"
          name="email"
          value={loginData.email}
          onChange={handleLoginChange}
          className="form-control custom-input"
          required
        />
      </div>

      <div className="form-group mb-4">
        <label>Password</label>
        <input
          type="password"
          name="password"
          value={loginData.password}
          onChange={handleLoginChange}
          className="form-control custom-input"
          required
        />
      </div>

      <button type="submit" className="continue-btn w-100">
        SIGN IN
      </button>
    </form>
  </>
)}

          {activeTab === "register" && (
            <>
              {/* TEXT */}
              <div className="account-text">
                <p>
                  Create a global <strong>SCENTORA</strong> account to manage your
                  personal information and enjoy faster checkout.
                </p>
                <p>
                  You can also shop as a guest without creating an account.
                </p>
              </div>

              {/* FORM */}
              <form className="register-form" onSubmit={handleContinue}>

                <div className="form-group mb-4">
                  <label>Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="form-control custom-input"
                    required
                  />
                </div>

                <div className="form-group mb-4">
                  <label>Title</label>
                  <select
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className="form-control custom-input"
                  >
                    <option value="">Select</option>
                    <option>Ms</option>
                    <option>Mr</option>
                    <option>Mrs</option>
                  </select>
                </div>

                <div className="form-group mb-4">
                  <label>First name</label>
                  <input
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    className="form-control custom-input"
                  />
                </div>

                <div className="form-group mb-4">
                  <label>Last name</label>
                  <input
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    className="form-control custom-input"
                  />
                </div>

                <div className="row">
                  <div className="col-md-4 mb-4">
                    <label>Country code</label>
                    <select
                      name="countryCode"
                      value={formData.countryCode}
                      onChange={handleChange}
                      className="form-control custom-input"
                    >
                      <option value="+91">+91 (IN)</option>
                      <option value="+1">+1 (US)</option>
                      <option value="+44">+44 (UK)</option>
                    </select>
                  </div>

                  <div className="col-md-8 mb-4">
                    <label>Telephone (optional)</label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      className="form-control custom-input"
                    />
                  </div>
                </div>

                <div className="row mb-4">
                  <div className="col-md-4">
                    <select name="dobDay" onChange={handleChange} className="form-control custom-input">
                      <option value="">Day</option>
                      {[...Array(31)].map((_, i) => (
                        <option key={i}>{i + 1}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <select name="dobMonth" onChange={handleChange} className="form-control custom-input">
                      <option value="">Month</option>
                      {["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"].map(m => (
                        <option key={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  <div className="col-md-4">
                    <select name="dobYear" onChange={handleChange} className="form-control custom-input">
                      <option value="">Year</option>
                      {[...Array(100)].map((_, i) => (
                        <option key={i}>{2025 - i}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group mb-4">
                  <label>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="form-control custom-input"
                    required
                  />
                </div>

                <div className="form-group mb-5">
                  <label>Location of residence</label>
                  <select
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    className="form-control custom-input"
                  >
                    <option>India</option>
                    <option>United States</option>
                    <option>United Kingdom</option>
                    <option>France</option>
                  </select>
                </div>
 

                <button type="submit" className="continue-btn w-100">
                  CONTINUE
                </button>

              </form>
            </>
          )}
          {activeTab === "admin" && (
  <>
    <div className="account-text">
      <p>
        Login as <strong>ADMIN</strong> to manage products, orders, and users.
      </p>
    </div>

    <form className="signin-form" onSubmit={handleAdminLogin}>
      <div className="form-group mb-4">
        <label>Email</label>
        <input
          type="email"
          name="email"
          value={adminData.email}
          onChange={handleAdminChange}
          className="form-control custom-input"
          required
        />
      </div>

      <div className="form-group mb-4">
        <label>Password</label>
        <input
          type="password"
          name="password"
          value={adminData.password}
          onChange={handleAdminChange}
          className="form-control custom-input"
          required
        />
      </div>

      <button type="submit" className="continue-btn w-100">
        CONTINUE
      </button>
    </form>
  </>
)}

          {activeTab === "delivery" && (
  <>
    <div className="account-text">
      <p>
        Login as <strong>DELIVERY BOY</strong> using your UID and password.
      </p>
    </div>

    <form className="signin-form" onSubmit={handleDeliveryLogin}>
      <div className="form-group mb-4">
        <label>UID</label>
        <input
          type="text"
          name="uid"
          value={deliveryData.uid}
          onChange={handleDeliveryChange}
          className="form-control custom-input"
          required
        />
      </div>

      <div className="form-group mb-4">
        <label>Password</label>
        <input
          type="password"
          name="password"
          value={deliveryData.password}
          onChange={handleDeliveryChange}
          className="form-control custom-input"
          required
        />
      </div>

      <button type="submit" className="continue-btn w-100">
        SIGN IN
      </button>
    </form>
  </>
)}

        </div>
      </div>
    </div>
  );
};

export default Account;
