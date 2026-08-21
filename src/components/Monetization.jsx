import React, { useState } from "react";
import { ShieldCheck, Check, Send, MapPin, Phone, Shield, CreditCard, X, Wallet } from "lucide-react";

export default function Monetization({ onClose, property }) {
  const [inspectionSubmitted, setInspectionSubmitted] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [inspectionDate, setInspectionDate] = useState("");
  const [notes, setNotes] = useState("");

  const [activeTier, setActiveTier] = useState("Basic AI Scan");
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("card"); // 'card', 'easypaisa', 'jazzcash'
  const [paymentSubmitted, setPaymentSubmitted] = useState(false);
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");

  const resetPaymentForm = () => {
    setSelectedPlan(null);
    setPaymentMethod("card");
    setPaymentSubmitted(false);
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setMobileNumber("");
    setCardHolder("");
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === "card") {
      if (!cardNumber || !cardExpiry || !cardCvv || !cardHolder) {
        alert("Please fill in all card details.");
        return;
      }
    } else {
      if (!mobileNumber) {
        alert("Please enter your mobile wallet number.");
        return;
      }
    }
    setPaymentSubmitted(true);
  };

  const pricingTiers = [
    {
      name: "Basic AI Scan",
      price: "Free",
      period: "forever",
      desc: "Fundamental deal consistency scoring & risk check",
      features: [
        "Automated price comparison",
        "Required documents checklist",
        "Seller profile rating",
        "Generic top-3 advice questions"
      ],
      cta: activeTier === "Basic AI Scan" ? "Current Plan" : "Downgrade",
      isPopular: false,
      disabled: activeTier === "Basic AI Scan"
    },
    {
      name: "Premium Report",
      price: "Rs. 2,000",
      period: "per property",
      desc: "Full document integrity audit and location checking",
      features: [
        "OCR detailed seal & stamp integrity analysis",
        "Geospatial plot overlay on LDA Master Plan",
        "Reverse image source lookup",
        "Tailored '8 Questions to Ask' based on specific risks",
        "Shareable verified audit URL"
      ],
      cta: activeTier === "Premium Report" ? "Active Plan" : "Upgrade Now",
      isPopular: true,
      disabled: activeTier === "Premium Report"
    },
    {
      name: "Investor Suite",
      price: "Rs. 10,000",
      period: "per month",
      desc: "Perfect for active Lahori property investors and dealers",
      features: [
        "Up to 15 Premium AI scans per month",
        "Historical area pricing trend analytics",
        "Priority queue processing (scans under 15 seconds)",
        "Downloadable PDF report backups"
      ],
      cta: activeTier === "Investor Suite" ? "Active Plan" : "Upgrade to Investor",
      isPopular: false,
      disabled: activeTier === "Investor Suite"
    },
    {
      name: "Professional (LREA / Law)",
      price: "Rs. 30,000",
      period: "per month",
      desc: "Full verification system for agencies & legal offices",
      features: [
        "Unlimited automated property scans",
        "Multiple agent accounts integration",
        "API access to Lahore valuation indices",
        "Custom branding on risk report exports",
        "Direct contact to land office surveyors"
      ],
      cta: activeTier === "Professional (LREA / Law)" ? "Active Plan" : "Upgrade to Agency Pro",
      isPopular: false,
      disabled: activeTier === "Professional (LREA / Law)"
    }
  ];

  const handleInspectionSubmit = (e) => {
    e.preventDefault();
    if (!buyerName || !buyerPhone || !inspectionDate) {
      alert("Please fill in Name, Phone, and Preferred Date.");
      return;
    }
    setInspectionSubmitted(true);
  };

  const getMockInspectorName = (loc = "") => {
    if (loc.toLowerCase().includes("dha")) {
      return "Lt. Col (R) Khalid Mahmood – Certified DHA & Cantonment Land Inspector";
    } else if (loc.toLowerCase().includes("gulberg") || loc.toLowerCase().includes("johar")) {
      return "Muhammad Shakeel Butt – Senior LDA Land Registrar & Surveyor";
    }
    return "Yasir Ali Chishti – Certified Revenue Records (Patwari) Auditor";
  };

  return (
    <div className="monetization-view animate-fade-in">
      <div className="monetization-header">
        <span className="premium-label">PRO SERVICE PORTAL</span>
        <h1>Unlock Premium Verification Services</h1>
        <p className="subtitle">Protect your hard-earned capital with comprehensive AI and physical inspections in Lahore.</p>
      </div>

      <div className="monetization-layout">
        
        {/* Subscriptions Grid */}
        <div className="pricing-grid-section">
          <h2>Subscription Plans</h2>
          <div className="pricing-cards-wrapper">
            {pricingTiers.map((tier, idx) => (
              <div key={idx} className={`glass-card pricing-card ${tier.isPopular ? "popular-card" : ""}`}>
                {tier.isPopular && <div className="popular-badge">RECOMMENDED</div>}
                <div className="tier-header">
                  <h3>{tier.name}</h3>
                  <div className="tier-price">
                    <span className="price-amount">{tier.price}</span>
                    <span className="price-period">/ {tier.period}</span>
                  </div>
                  <p className="tier-desc">{tier.desc}</p>
                </div>
                <ul className="tier-features-list">
                  {tier.features.map((feat, i) => (
                    <li key={i}>
                      <Check size={14} className="check-icon" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <button 
                  className={`primary-btn tier-btn ${tier.isPopular ? "popular-btn" : "secondary-btn"}`}
                  disabled={tier.disabled}
                  onClick={() => setSelectedPlan(tier)}
                >
                  {tier.cta}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Physical Verification Section */}
        <div className="physical-verification-section">
          <div className="glass-card inspection-booking-card">
            <div className="card-decoration-glow"></div>
            
            <div className="inspection-title-block">
              <Shield className="shield-icon" size={28} />
              <div>
                <h2>Verified Property Inspection</h2>
                <p>Send an expert land surveyor physically to the location</p>
              </div>
            </div>

            {!inspectionSubmitted ? (
              <form onSubmit={handleInspectionSubmit} className="inspection-form animate-fade-in">
                <div className="form-group-info-box">
                  <p>
                    <strong>How it works:</strong> A verified inspector in Lahore will physically visit the plot/house, perform boundary marking, inspect coordinates on society grids, verify records directly at the land registry office (PLRA/DHA/LDA), and issue a seal-certified verification document.
                  </p>
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label>Target Location (DHA, Gulberg, etc.)</label>
                    <div className="input-display-box">
                      <MapPin size={16} />
                      <span>{property?.location || "Lahore"}</span>
                    </div>
                  </div>
                  <div className="form-group flex-1">
                    <label>Property Size</label>
                    <div className="input-display-box">
                      <span>{property?.size || "N/A"}</span>
                    </div>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="buyerName">Your Full Name</label>
                  <input 
                    type="text" 
                    id="buyerName"
                    placeholder="e.g. Tariq Khan (Overseas Investor)"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row">
                  <div className="form-group flex-1">
                    <label htmlFor="buyerPhone">Phone Number / WhatsApp</label>
                    <input 
                      type="text" 
                      id="buyerPhone"
                      placeholder="e.g. +92 300 1234567"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group flex-1">
                    <label htmlFor="inspectionDate">Preferred Visit Date</label>
                    <input 
                      type="date" 
                      id="inspectionDate"
                      value={inspectionDate}
                      onChange={(e) => setInspectionDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="notes">Special Instructions for Inspector</label>
                  <textarea 
                    id="notes"
                    placeholder="e.g. Please verify if plot overlaps with the neighboring grid or check if the registry is active at the LDA office..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </div>

                <button type="submit" className="primary-btn inspect-submit-btn w-full">
                  <Send size={16} />
                  <span>Book Inspection (Rs. 2,500)</span>
                </button>
              </form>
            ) : (
              <div className="inspection-success-card animate-fade-in">
                <div className="success-icon-wrapper">
                  <ShieldCheck size={48} className="glow-icon" />
                </div>
                <h3>Inspection Booking Confirmed!</h3>
                <p className="success-desc">
                  We have successfully scheduled a physical verification audit for the property located at <strong>{property?.location}</strong>.
                </p>

                <div className="assigned-inspector-card">
                  <span className="card-badge">ASSIGNED INSPECTOR</span>
                  <h4>{getMockInspectorName(property?.location)}</h4>
                  <div className="inspector-meta">
                    <span><Phone size={12} /> Contact: +92 300 8499212</span>
                    <span>Status: Scheduled for {new Date(inspectionDate).toLocaleDateString()}</span>
                  </div>
                </div>

                <p className="whatsapp-info">
                  Our coordinator will reach out to you via WhatsApp shortly to finalize coordination details and request any specific registry copies.
                </p>

                <button 
                  className="secondary-btn w-full"
                  onClick={() => setInspectionSubmitted(false)}
                >
                  Book Another Visit
                </button>
              </div>
            )}
          </div>
        </div>

      </div>

      <div className="monetization-footer">
        <button className="text-btn-link" onClick={onClose}>
          Return to Scan Result
        </button>
      </div>

      {/* Premium Subscription Checkout Modal Overlay */}
      {selectedPlan && (
        <div className="checkout-backdrop animate-fade-in" onClick={resetPaymentForm}>
          <div className="checkout-modal animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <button className="close-checkout-btn" onClick={resetPaymentForm}>
              <X size={20} />
            </button>

            {!paymentSubmitted ? (
              <form onSubmit={handlePaymentSubmit} className="checkout-form">
                <div className="checkout-header">
                  <ShieldCheck size={28} className="checkout-icon" />
                  <div>
                    <h3>Complete Your Secure Purchase</h3>
                    <p>Upgrade to <strong>{selectedPlan.name}</strong></p>
                  </div>
                </div>

                <div className="checkout-summary-box">
                  <span className="summary-label">Amount due now:</span>
                  <div className="summary-price-row">
                    <span className="summary-price">{selectedPlan.price}</span>
                    <span className="summary-period">/ {selectedPlan.period}</span>
                  </div>
                </div>

                <div className="payment-method-tabs">
                  <button
                    type="button"
                    className={`payment-tab ${paymentMethod === "card" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("card")}
                  >
                    <CreditCard size={16} />
                    <span>Card</span>
                  </button>
                  <button
                    type="button"
                    className={`payment-tab ${paymentMethod === "easypaisa" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("easypaisa")}
                  >
                    <Wallet size={16} />
                    <span>EasyPaisa</span>
                  </button>
                  <button
                    type="button"
                    className={`payment-tab ${paymentMethod === "jazzcash" ? "active" : ""}`}
                    onClick={() => setPaymentMethod("jazzcash")}
                  >
                    <Wallet size={16} />
                    <span>JazzCash</span>
                  </button>
                </div>

                {paymentMethod === "card" ? (
                  <div className="payment-form-fields animate-fade-in">
                    <div className="checkout-form-group">
                      <label htmlFor="cardHolder">Cardholder Name</label>
                      <input
                        type="text"
                        id="cardHolder"
                        placeholder="e.g. Tariq Khan"
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        required
                      />
                    </div>
                    <div className="checkout-form-group">
                      <label htmlFor="cardNumber">Card Number</label>
                      <input
                        type="text"
                        id="cardNumber"
                        placeholder="e.g. 4000 1234 5678 9010"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(e.target.value)}
                        required
                      />
                    </div>
                    <div className="checkout-form-row">
                      <div className="checkout-form-group flex-1">
                        <label htmlFor="cardExpiry">Expiry Date</label>
                        <input
                          type="text"
                          id="cardExpiry"
                          placeholder="MM/YY"
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(e.target.value)}
                          required
                        />
                      </div>
                      <div className="checkout-form-group flex-1">
                        <label htmlFor="cardCvv">CVV / CVC</label>
                        <input
                          type="password"
                          id="cardCvv"
                          placeholder="123"
                          value={cardCvv}
                          onChange={(e) => setCardCvv(e.target.value)}
                          required
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="payment-form-fields animate-fade-in">
                    <div className="checkout-form-group">
                      <label htmlFor="mobileNumber">Registered Mobile Number</label>
                      <input
                        type="text"
                        id="mobileNumber"
                        placeholder="e.g. 03001234567"
                        value={mobileNumber}
                        onChange={(e) => setMobileNumber(e.target.value)}
                        required
                      />
                    </div>
                    <div className="checkout-wallet-instruction">
                      <p>
                        <strong>Instructions:</strong> Please ensure your {paymentMethod === "easypaisa" ? "EasyPaisa" : "JazzCash"} mobile wallet app is open and you have sufficient balance. You will receive a direct push notification on your phone to approve the secure token checkout request.
                      </p>
                    </div>
                  </div>
                )}

                <button type="submit" className="primary-btn checkout-submit-btn w-full">
                  <span>Complete Secure Payment</span>
                </button>
              </form>
            ) : (
              <div className="checkout-success-view animate-fade-in">
                <div className="success-icon-wrapper">
                  <ShieldCheck size={48} className="glow-icon" />
                </div>
                <h3>Purchase Completed!</h3>
                <p>
                  You are successfully upgraded to <strong>{selectedPlan.name}</strong>. Enjoy full access to Lahore Property trust scores and premium survey features.
                </p>
                <div className="success-plan-card">
                  <span>ACTIVE PLAN</span>
                  <h4>{selectedPlan.name}</h4>
                  <p>Secure subscription active • Verified by AI Trust Engine</p>
                </div>
                <button
                  type="button"
                  className="primary-btn w-full"
                  onClick={() => {
                    setActiveTier(selectedPlan.name);
                    resetPaymentForm();
                  }}
                >
                  Return to Dashboard
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
