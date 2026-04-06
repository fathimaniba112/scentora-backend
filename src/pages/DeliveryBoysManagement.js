import React, { useState, useEffect } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FiPlus,
  FiEdit,
  FiTrash2,
  FiMail,
  FiPhone,
  FiPackage,
  FiDollarSign,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle,
  FiSearch, // Added for potential future search
  FiX,
  FiLoader,
  FiDownload,
} from "react-icons/fi";

// --- STYLES CONFIGURATION ---
const colors = {
  primary: "#2563eb", // Blue
  primaryHover: "#1d4ed8",
  success: "#10b981", // Emerald
  successBg: "#d1fae5",
  successText: "#065f46",
  danger: "#ef4444", // Red
  dangerBg: "#fee2e2",
  dangerText: "#991b1b",
  warning: "#f59e0b", // Amber
  warningBg: "#fef3c7",
  warningText: "#92400e",
  textMain: "#1f2937",
  textSec: "#6b7280",
  bgPage: "#f3f4f6",
  bgCard: "#ffffff",
  border: "#e5e7eb",
};

const styles = {
  pageContainer: {
    padding: "40px 20px",
    backgroundColor: colors.bgPage,
    minHeight: "100vh",
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
    color: colors.textMain,
  },
  headerContainer: {
    maxWidth: "1200px",
    margin: "0 auto 30px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "15px",
  },
  title: {
    fontSize: "28px",
    fontWeight: "700",
    color: "#111827",
    margin: 0,
  },
  buttonGroup: {
    display: "flex",
    gap: "12px",
  },
  btnPrimary: {
    backgroundColor: colors.primary,
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    boxShadow: "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
    transition: "all 0.2s",
  },
  btnSecondary: {
    backgroundColor: "white",
    color: colors.textMain,
    border: `1px solid ${colors.border}`,
    padding: "10px 20px",
    borderRadius: "8px",
    fontWeight: "600",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.2s",
  },
  btnDanger: {
    backgroundColor: colors.danger,
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "6px",
    cursor: "pointer",
    fontWeight: "600",
  },
  formCard: {
    backgroundColor: colors.bgCard,
    padding: "30px",
    borderRadius: "12px",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    maxWidth: "800px",
    margin: "0 auto 30px",
    border: `1px solid ${colors.border}`,
  },
  formGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
    gap: "20px",
    marginBottom: "24px",
  },
  inputGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "14px",
    fontWeight: "600",
    color: colors.textMain,
  },
  input: {
    padding: "10px 12px",
    border: `1px solid ${colors.border}`,
    borderRadius: "6px",
    fontSize: "15px",
    outline: "none",
    transition: "border-color 0.2s",
    width: "100%",
    boxSizing: "border-box", // Fix width issues
  },
  gridContainer: {
    maxWidth: "1200px",
    margin: "0 auto",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
    gap: "24px",
  },
  card: {
    backgroundColor: colors.bgCard,
    borderRadius: "16px",
    border: `1px solid ${colors.border}`,
    overflow: "hidden",
    boxShadow: "0 2px 4px 0 rgba(0, 0, 0, 0.05)",
    transition: "transform 0.2s, box-shadow 0.2s",
    display: "flex",
    flexDirection: "column",
  },
  cardHeader: {
    padding: "20px",
    display: "flex",
    alignItems: "center",
    gap: "15px",
    borderBottom: `1px solid ${colors.bgPage}`,
  },
  avatar: {
    width: "56px",
    height: "56px",
    borderRadius: "50%",
    backgroundColor: "#eff6ff",
    color: colors.primary,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "20px",
    fontWeight: "700",
    border: `1px solid #dbeafe`,
  },
  cardBody: {
    padding: "20px",
    flex: 1,
  },
  infoRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: colors.textSec,
    fontSize: "14px",
    marginBottom: "8px",
  },
  statsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1fr",
    gap: "10px",
    marginTop: "20px",
  },
  statBox: {
    backgroundColor: "#f9fafb",
    borderRadius: "8px",
    padding: "10px",
    textAlign: "center",
    border: `1px solid ${colors.border}`,
  },
  statValue: {
    fontSize: "16px",
    fontWeight: "700",
    display: "block",
    marginBottom: "2px",
  },
  statLabel: {
    fontSize: "11px",
    color: colors.textSec,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  cardFooter: {
    padding: "15px 20px",
    backgroundColor: "#f9fafb",
    borderTop: `1px solid ${colors.border}`,
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  badge: (isActive) => ({
    padding: "4px 10px",
    borderRadius: "20px",
    fontSize: "12px",
    fontWeight: "600",
    backgroundColor: isActive ? colors.successBg : colors.dangerBg,
    color: isActive ? colors.successText : colors.dangerText,
    display: "flex",
    alignItems: "center",
    gap: "4px",
  }),
  actionBtn: {
    padding: "8px",
    borderRadius: "50%",
    border: "none",
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: "8px",
    transition: "background 0.2s",
  },
  modalOverlay: {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.5)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    backdropFilter: "blur(2px)",
  },
};

const DeliveryBoysManagement = () => {
  const [deliveryBoys, setDeliveryBoys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBoy, setEditingBoy] = useState(null);
  
  // UI State for Delete Modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
  });
  const [showTestEmail, setShowTestEmail] = useState(false);
  const [testEmailAddress, setTestEmailAddress] = useState("");

  useEffect(() => {
    fetchDeliveryBoys();
  }, []);

  const fetchDeliveryBoys = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.get("http://localhost:5000/api/delivery/delivery-boys", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setDeliveryBoys(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("adminToken");

      if (editingBoy) {
        await axios.put(
          `http://localhost:5000/api/delivery/delivery-boys/${editingBoy._id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("Delivery boy updated successfully!");
      } else {
        const res = await axios.post(
          "http://localhost:5000/api/delivery/register-delivery-boy",
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        
        const { deliveryBoy, message } = res.data;
        let alertMessage = message;
        if (deliveryBoy) {
          alertMessage += `\n\nUID: ${deliveryBoy.uid}\nPassword: ${deliveryBoy.password}\n\nPlease share these credentials with the delivery boy securely.`;
        }
        alert(alertMessage);
      }

      setShowForm(false);
      setEditingBoy(null);
      setFormData({ firstName: "", lastName: "", email: "", phone: "", password: "" });
      fetchDeliveryBoys();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Operation failed");
    }
  };

  const handleEdit = (boy) => {
    setEditingBoy(boy);
    setFormData({
      firstName: boy.firstName,
      lastName: boy.lastName,
      email: boy.email,
      phone: boy.phone,
    });
    setShowForm(true);
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const confirmDelete = (id) => {
    setItemToDelete(id);
    setShowDeleteModal(true);
  };

  const handleDelete = async () => {
    if (!itemToDelete) return;

    try {
      const token = localStorage.getItem("adminToken");
      await axios.delete(`http://localhost:5000/api/delivery/delivery-boys/${itemToDelete}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      // Removed alert for cleaner UX, or use a toast library here
      fetchDeliveryBoys();
    } catch (error) {
      console.error(error);
      alert("Failed to deactivate delivery boy");
    } finally {
      setShowDeleteModal(false);
      setItemToDelete(null);
    }
  };

  const testEmailConfig = async () => {
    if (!testEmailAddress) {
      alert("Please enter a test email address");
      return;
    }

    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.post(
        "http://localhost:5000/api/delivery/test-email",
        { testEmail: testEmailAddress },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert(res.data.message);
      setShowTestEmail(false);
      setTestEmailAddress("");
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Email test failed");
    }
  };

  const downloadDeliveryBoysPDF = () => {
    const doc = new jsPDF();
    doc.text("Delivery Boys Report", 20, 20);

    const tableColumn = ["Name", "Email", "Phone", "UID", "Total Deliveries", "Total Earnings", "Current Earnings", "Status"];
    const tableRows = [];

    deliveryBoys.forEach(boy => {
      const row = [
        `${boy.firstName} ${boy.lastName}`,
        boy.email,
        boy.phone,
        boy.uid,
        boy.totalDeliveries || 0,
        `Rs. ${boy.totalEarnings || 0}`,
        `Rs. ${boy.currentEarnings || 0}`,
        boy.isOnline ? "Online" : "Offline"
      ];
      tableRows.push(row);
    });

    doc.autoTable(tableColumn, tableRows, { startY: 30 });
    doc.save("delivery_boys_report.pdf");
  };

  // Helper for Initials
  const getInitials = (first, last) => {
    return `${first?.charAt(0) || ""}${last?.charAt(0) || ""}`.toUpperCase();
  };

  if (loading) {
    return (
      <div style={{ ...styles.pageContainer, display: "flex", justifyContent: "center", alignItems: "center", height: "100vh" }}>
        <div style={{ textAlign: "center" }}>
          <FiLoader size={40} color={colors.primary} style={{ animation: "spin 1s linear infinite" }} />
          <p style={{ marginTop: 15, color: colors.textSec }}>Loading dashboard...</p>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={styles.pageContainer}>
      
      {/* --- HEADER --- */}
      <div style={styles.headerContainer}>
        <div>
          <h2 style={styles.title}>Delivery Management</h2>
          <p style={{ margin: "5px 0 0", color: colors.textSec }}>Manage your fleet, track earnings, and monitor status.</p>
        </div>
        <div style={styles.buttonGroup}>
          <button onClick={downloadDeliveryBoysPDF} style={styles.btnSecondary}>
            <FiDownload /> Download PDF
          </button>
          <button onClick={() => setShowTestEmail(true)} style={styles.btnSecondary}>
            <FiMail /> Test Email
          </button>
          <button
            onClick={() => {
              setShowForm(true);
              setEditingBoy(null);
              setFormData({ firstName: "", lastName: "", email: "", phone: "", password: "" });
            }}
            style={styles.btnPrimary}
          >
            <FiPlus size={18} /> Add Delivery Boy
          </button>
        </div>
      </div>

      {/* --- FORMS (Toggleable) --- */}
      {(showForm || showTestEmail) && (
        <div style={{...styles.formCard, animation: "fadeIn 0.3s ease-out"}}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", paddingBottom: "15px", borderBottom: `1px solid ${colors.border}` }}>
            <h3 style={{ margin: 0, fontSize: "18px" }}>
              {showTestEmail ? "Test Email Configuration" : editingBoy ? "Edit Profile" : "Register New Delivery Boy"}
            </h3>
            <button 
              onClick={() => { setShowForm(false); setShowTestEmail(false); setEditingBoy(null); }}
              style={{ background: "none", border: "none", cursor: "pointer", color: colors.textSec }}
            >
              <FiX size={20} />
            </button>
          </div>

          {showTestEmail ? (
            // TEST EMAIL FORM
            <div>
              <p style={{ color: colors.textSec, marginBottom: "15px" }}>Send a test email to verify your SMTP settings.</p>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <input
                  type="email"
                  value={testEmailAddress}
                  onChange={(e) => setTestEmailAddress(e.target.value)}
                  placeholder="your-email@example.com"
                  style={{ ...styles.input, flex: 1 }}
                />
                <button onClick={testEmailConfig} style={styles.btnPrimary}>Send Test</button>
              </div>
              <p style={{ fontSize: "13px", color: colors.warningText, marginTop: "15px", display: "flex", alignItems: "center", gap: "5px" }}>
                 <FiAlertCircle /> Ensure Gmail 2FA is on and you are using an App Password.
              </p>
            </div>
          ) : (
            // REGISTER/EDIT FORM
            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>First Name *</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                    style={styles.input}
                    placeholder="e.g. John"
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Last Name *</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                    style={styles.input}
                    placeholder="e.g. Doe"
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Email Address *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    style={styles.input}
                    placeholder="john@example.com"
                  />
                </div>
                <div style={styles.inputGroup}>
                  <label style={styles.label}>Phone Number *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    style={styles.input}
                    placeholder="+1 234 567 8900"
                  />
                </div>
                {!editingBoy && (
                  <div style={{ ...styles.inputGroup, gridColumn: "1 / -1" }}>
                    <label style={styles.label}>Password *</label>
                    <input
                      type="password"
                      value={formData.password}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      required
                      minLength="6"
                      style={styles.input}
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                )}
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setEditingBoy(null); }}
                  style={styles.btnSecondary}
                >
                  Cancel
                </button>
                <button type="submit" style={styles.btnPrimary}>
                  {editingBoy ? "Update Profile" : "Register Account"}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* --- GRID LIST --- */}
      <div style={styles.gridContainer}>
        {deliveryBoys.length === 0 ? (
          <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "60px 20px", background: "white", borderRadius: "12px", border: `1px solid ${colors.border}` }}>
            <div style={{ width: "80px", height: "80px", background: "#f3f4f6", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
              <FiPackage size={40} color="#9ca3af" />
            </div>
            <h3 style={{ color: colors.textMain }}>No Delivery Boys Found</h3>
            <p style={{ color: colors.textSec, marginBottom: "20px" }}>Get started by registering your first delivery partner.</p>
            <button onClick={() => setShowForm(true)} style={{...styles.btnPrimary, margin: "0 auto"}}>Register Now</button>
          </div>
        ) : (
          deliveryBoys.map((boy) => (
            <div key={boy._id} style={styles.card} className="hover-card">
              {/* Card Header */}
              <div style={styles.cardHeader}>
                <div style={styles.avatar}>
                  {getInitials(boy.firstName, boy.lastName)}
                </div>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", fontSize: "16px", color: colors.textMain }}>
                    {boy.firstName} {boy.lastName}
                  </h4>
                  <span style={{ fontSize: "12px", color: colors.primary, backgroundColor: "#dbeafe", padding: "2px 6px", borderRadius: "4px", fontWeight: "600" }}>
                    {boy.uid}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div style={styles.cardBody}>
                <div style={styles.infoRow}>
                  <FiMail size={14} /> {boy.email}
                </div>
                <div style={styles.infoRow}>
                  <FiPhone size={14} /> {boy.phone}
                </div>

                <div style={styles.statsGrid}>
                  <div style={styles.statBox}>
                    <span style={{...styles.statValue, color: colors.primary}}>{boy.totalDeliveries || 0}</span>
                    <span style={styles.statLabel}>Orders</span>
                  </div>
                  <div style={styles.statBox}>
                    <span style={{...styles.statValue, color: colors.success}}>Rs. {boy.totalEarnings || 0}</span>
                    <span style={styles.statLabel}>Earned</span>
                  </div>
                  <div style={styles.statBox}>
                    <span style={{...styles.statValue, color: colors.warning}}>Rs. {boy.currentEarnings || 0}</span>
                    <span style={styles.statLabel}>Pending</span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div style={styles.cardFooter}>
                <div style={{ display: "flex", gap: "8px" }}>
                   {/* Online Status */}
                   <div style={styles.badge(boy.isOnline)}>
                      <div style={{ width: 6, height: 6, borderRadius: "50%", background: boy.isOnline ? colors.successText : colors.dangerText }}></div>
                      {boy.isOnline ? "Online" : "Offline"}
                   </div>
                </div>

                <div>
                  <button
                    onClick={() => handleEdit(boy)}
                    style={{ ...styles.actionBtn, backgroundColor: "#f3f4f6", color: colors.textMain }}
                    title="Edit Details"
                  >
                    <FiEdit size={16} />
                  </button>
                  <button
                    onClick={() => confirmDelete(boy._id)}
                    style={{ ...styles.actionBtn, backgroundColor: colors.dangerBg, color: colors.dangerText }}
                    title="Deactivate Account"
                  >
                    <FiTrash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* --- DELETE CONFIRMATION MODAL --- */}
      {showDeleteModal && (
        <div style={styles.modalOverlay}>
          <div style={{ background: "white", padding: "30px", borderRadius: "12px", width: "90%", maxWidth: "400px", textAlign: "center", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)" }}>
             <div style={{ width: "50px", height: "50px", borderRadius: "50%", background: colors.dangerBg, color: colors.danger, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 15px" }}>
               <FiAlertCircle size={24} />
             </div>
             <h3 style={{ margin: "0 0 10px", color: colors.textMain }}>Deactivate Account?</h3>
             <p style={{ color: colors.textSec, marginBottom: "25px", fontSize: "14px", lineHeight: "1.5" }}>
               Are you sure you want to deactivate this delivery boy? They will no longer be able to log in or accept orders.
             </p>
             <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
               <button 
                onClick={() => setShowDeleteModal(false)}
                style={styles.btnSecondary}
               >
                 Cancel
               </button>
               <button 
                onClick={handleDelete}
                style={styles.btnDanger}
               >
                 Yes, Deactivate
               </button>
             </div>
          </div>
        </div>
      )}

      {/* CSS Animation Injection */}
      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(-10px); } to { opacity: 1; transform: translateY(0); } }
        .hover-card:hover { transform: translateY(-3px); box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1); }
      `}</style>
    </div>
  );
};

export default DeliveryBoysManagement;