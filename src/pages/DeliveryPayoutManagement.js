import React, { useState, useEffect } from "react";
import axios from "axios";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  FiDollarSign,
  FiUsers,
  FiTrendingUp,
  FiCheckCircle,
  FiCreditCard,
  FiDownload,
} from "react-icons/fi";

const DeliveryPayoutManagement = () => {
  const [payoutSummary, setPayoutSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedBoy, setSelectedBoy] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState("");

  useEffect(() => {
    fetchPayoutSummary();
  }, []);

  const fetchPayoutSummary = async () => {
    try {
      const token = localStorage.getItem("adminToken");
      const res = await axios.get("http://localhost:5000/api/delivery/payout-summary", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPayoutSummary(res.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const markAsPaid = async (deliveryBoyId, amount) => {
    try {
      const token = localStorage.getItem("adminToken");
      await axios.post(
        `http://localhost:5000/api/delivery/mark-paid/${deliveryBoyId}`,
        { amount: parseFloat(amount) },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("Payment marked as paid successfully!");
      setSelectedBoy(null);
      setPaymentAmount("");
      fetchPayoutSummary();
    } catch (error) {
      console.error(error);
      alert(error.response?.data?.message || "Failed to mark payment");
    }
  };

  const downloadPayoutsPDF = () => {
    if (!payoutSummary?.deliveryBoys || payoutSummary.deliveryBoys.length === 0) {
      alert("No payout data available");
      return;
    }

    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text("Delivery Boys Payout Report", 14, 15);

    doc.setFontSize(11);
    doc.text(`Total Delivery Boys: ${payoutSummary.totalDeliveryBoys}`, 14, 22);
    doc.text(`Total Unpaid Earnings: ₹${payoutSummary.totalUnpaidEarnings}`, 14, 28);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 34);

    const tableColumn = ["Name", "UID", "Total Deliveries", "Total Earnings", "Unpaid Earnings"];

    const tableRows = payoutSummary.deliveryBoys.map((boy) => [
      boy.name,
      boy.uid,
      boy.totalDeliveries,
      `₹${boy.totalEarnings}`,
      `₹${boy.currentEarnings}`
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 40,
      styles: { fontSize: 10 },
      headStyles: { fillColor: [215, 164, 65] }
    });

    doc.save("delivery-payouts.pdf");
  };

  if (loading) {
    return <div style={{ padding: 50, textAlign: "center" }}>Loading payout data...</div>;
  }

  return (
    <div>
      <h2>Delivery Payout Management</h2>

      {/* Summary Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "20px",
          marginBottom: "30px",
        }}
      >
        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            textAlign: "center",
          }}
        >
          <FiUsers size={30} color="#007bff" />
          <h3 style={{ margin: "10px 0", color: "#333" }}>Total Delivery Boys</h3>
          <p style={{ fontSize: "24px", fontWeight: "bold", color: "#007bff" }}>
            {payoutSummary?.totalDeliveryBoys || 0}
          </p>
        </div>

        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            textAlign: "center",
          }}
        >
          <FiDollarSign size={30} color="#28a745" />
          <h3 style={{ margin: "10px 0", color: "#333" }}>Total Unpaid Earnings</h3>
          <p style={{ fontSize: "24px", fontWeight: "bold", color: "#28a745" }}>
            ₹{payoutSummary?.totalUnpaidEarnings || 0}
          </p>
        </div>

        <div
          style={{
            background: "white",
            padding: "20px",
            borderRadius: "10px",
            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
            textAlign: "center",
          }}
        >
          <FiTrendingUp size={30} color="#ffc107" />
          <h3 style={{ margin: "10px 0", color: "#333" }}>Average per Delivery Boy</h3>
          <p style={{ fontSize: "24px", fontWeight: "bold", color: "#ffc107" }}>
            ₹{payoutSummary?.totalDeliveryBoys > 0
              ? Math.round((payoutSummary?.totalUnpaidEarnings || 0) / payoutSummary.totalDeliveryBoys)
              : 0}
          </p>
        </div>
      </div>

      {/* Delivery Boys Payout List */}
      <div
        style={{
          background: "white",
          borderRadius: "10px",
          boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "20px",
            borderBottom: "1px solid #eee",
            background: "#f8f9fa",
          }}
        >
          <h3 style={{ margin: 0 }}>Delivery Boys Earnings</h3>
        </div>

        <div style={{ padding: "20px" }}>
          {payoutSummary?.deliveryBoys?.length === 0 ? (
            <p style={{ textAlign: "center", color: "#666" }}>No delivery boys found.</p>
          ) : (
            <div style={{ display: "grid", gap: "15px" }}>
              {payoutSummary?.deliveryBoys?.map((boy) => (
                <div
                  key={boy.id}
                  style={{
                    border: "1px solid #eee",
                    borderRadius: "8px",
                    padding: "15px",
                    display: "grid",
                    gridTemplateColumns: "2fr 1fr 1fr 1fr",
                    alignItems: "center",
                    gap: "15px",
                  }}
                >
                  {/* Basic Info */}
                  <div>
                    <h4 style={{ margin: "0 0 5px 0", color: "#333" }}>
                      {boy.name}
                    </h4>
                    <p style={{ margin: 5, color: "#666", fontSize: "14px" }}>
                      UID: {boy.uid}
                    </p>
                    <p style={{ margin: 5, color: "#666", fontSize: "14px" }}>
                      {boy.totalDeliveries} deliveries completed
                    </p>
                  </div>

                  {/* Total Earnings */}
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "18px", fontWeight: "bold", color: "#007bff" }}>
                      ₹{boy.totalEarnings}
                    </div>
                    <div style={{ fontSize: "12px", color: "#666" }}>Total Earnings</div>
                  </div>

                  {/* Current Earnings */}
                  <div style={{ textAlign: "center" }}>
                    <div style={{ fontSize: "18px", fontWeight: "bold", color: "#28a745" }}>
                      ₹{boy.currentEarnings}
                    </div>
                    <div style={{ fontSize: "12px", color: "#666" }}>Unpaid</div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: "5px", justifyContent: "center" }}>
                    {boy.currentEarnings > 0 && (
                      <button
                        onClick={() => {
                          setSelectedBoy(boy);
                          setPaymentAmount(boy.currentEarnings.toString());
                        }}
                        style={{
                          padding: "8px 16px",
                          background: "#28a745",
                          color: "white",
                          border: "none",
                          borderRadius: "4px",
                          cursor: "pointer",
                          display: "flex",
                          alignItems: "center",
                          gap: "5px",
                        }}
                      >
                        <FiCreditCard />
                        Pay Now
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Payment Modal */}
      {selectedBoy && (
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
            maxWidth: "400px",
            width: "90%",
          }}>
            <h4>Mark Payment as Paid</h4>
            <p><strong>Delivery Boy:</strong> {selectedBoy.name}</p>
            <p><strong>Current Unpaid Earnings:</strong> ₹{selectedBoy.currentEarnings}</p>

            <div style={{ marginTop: "20px" }}>
              <label style={{ display: "block", marginBottom: "5px", fontWeight: "bold" }}>
                Payment Amount (₹):
              </label>
              <input
                type="number"
                value={paymentAmount}
                onChange={(e) => setPaymentAmount(e.target.value)}
                min="0"
                max={selectedBoy.currentEarnings}
                style={{
                  width: "100%",
                  padding: "8px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                }}
              />
            </div>

            <div style={{ marginTop: "20px", display: "flex", gap: "10px", justifyContent: "flex-end" }}>
              <button
                onClick={() => {
                  setSelectedBoy(null);
                  setPaymentAmount("");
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
                Cancel
              </button>
              <button
                onClick={() => markAsPaid(selectedBoy.id, paymentAmount)}
                disabled={!paymentAmount || parseFloat(paymentAmount) <= 0}
                style={{
                  padding: "8px 16px",
                  background: "#28a745",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: parseFloat(paymentAmount) > 0 ? "pointer" : "not-allowed",
                  opacity: parseFloat(paymentAmount) > 0 ? 1 : 0.6,
                }}
              >
                Mark as Paid
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryPayoutManagement;