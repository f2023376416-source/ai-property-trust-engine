import React, { useState } from "react";
import { Shield, TrendingUp, FileCheck, Layers, BookOpen, X } from "lucide-react";
import PropertyForm from "./PropertyForm";
import AnalysisPipeline from "./AnalysisPipeline";
import RiskReport from "./RiskReport";
import Monetization from "./Monetization";
import { analyzeProperty } from "../services/analyzer";

export default function Dashboard() {
  const [viewState, setViewState] = useState("input"); // 'input', 'scanning', 'report', 'premium'
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [generatedReport, setGeneratedReport] = useState(null);
  const [recentReports, setRecentReports] = useState(() => {
    const saved = localStorage.getItem("antigravity_property_reports");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved reports", e);
      }
    }
    return [];
  });

  const [activeTier, setActiveTier] = useState(() => localStorage.getItem("antigravity_active_tier") || "Basic AI Scan");

  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem("antigravity_user_profile");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error(e);
      }
    }
    return {
      name: "Lahore Buyer",
      email: "buyer@lahoretrust.pk",
      avatar: "LB"
    };
  });

  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [editName, setEditName] = useState(userProfile.name);
  const [editEmail, setEditEmail] = useState(userProfile.email);

  const handleUpgradeTier = (newTier) => {
    setActiveTier(newTier);
    localStorage.setItem("antigravity_active_tier", newTier);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!editName.trim()) return;
    
    const initials = editName.split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase() || "US";
    const newProfile = {
      name: editName,
      email: editEmail || "user@lahoretrust.pk",
      avatar: initials
    };
    
    setUserProfile(newProfile);
    localStorage.setItem("antigravity_user_profile", JSON.stringify(newProfile));
    setShowSettingsModal(false);
  };

  // Stats bar mock values
  const stats = [
    { label: "AI Scans Handled", val: "1,492", change: "+12% this week" },
    { label: "Lahore Scam Alerts Flagged", val: "184", change: "22% forged files" },
    { label: "Verified Listings (Lahore)", val: "849", change: "OpenHouse integrated" },
    { label: "Overseas Audits Pending", val: "42", change: "99% satisfaction" }
  ];

  const handlePropertySubmit = (property) => {
    setSelectedProperty(property);
    setViewState("scanning");
  };

  const handleAnalysisComplete = () => {
    const report = analyzeProperty(selectedProperty);
    setGeneratedReport(report);
    
    // Save to history
    setRecentReports(prev => {
      const filtered = prev.filter(r => r.propertyId !== report.propertyId);
      const updated = [report, ...filtered].slice(0, 6);
      localStorage.setItem("antigravity_property_reports", JSON.stringify(updated));
      return updated;
    });

    setViewState("report");
  };

  const handleSelectMock = (prop) => {
    setSelectedProperty(prop);
    setViewState("scanning");
  };

  const handleLoadSavedReport = (report) => {
    setGeneratedReport(report);
    setSelectedProperty(report);
    setViewState("report");
  };

  return (
    <div className="dashboard-layout">
      {/* Upper header branding */}
      <header className="main-header">
        <div className="logo-wrapper">
          <Shield className="logo-icon" size={28} />
          <div className="logo-text">
            <h1>ANTIGRAVITY <span className="highlight">TRUST ENGINE</span></h1>
            <p>Lahore Property Intelligence Layer</p>
          </div>
        </div>
        <div className="header-meta" style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div className="connection-badge" style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
            <span className="online-indicator" style={{ display: "inline-block", width: "8px", height: "8px", borderRadius: "50%", background: "#10b981", boxShadow: "0 0 8px #10b981" }}></span>
            <span>PLRA Feeds Active</span>
          </div>
          
          <div 
            className="user-profile-widget" 
            style={{ display: "flex", alignItems: "center", gap: "10px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "30px", padding: "4px 12px 4px 6px", cursor: "pointer", transition: "all 0.2s" }}
            onClick={() => {
              setEditName(userProfile.name);
              setEditEmail(userProfile.email);
              setShowSettingsModal(true);
            }}
          >
            <div className="user-avatar" style={{ width: "28px", height: "28px", borderRadius: "50%", background: "linear-gradient(135deg, var(--primary) 0%, #4facfe 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.75rem", fontWeight: "700", color: "#0d0f12" }}>
              {userProfile.avatar}
            </div>
            <div className="user-profile-details" style={{ display: "flex", flexDirection: "column", gap: "1px" }}>
              <span className="user-name" style={{ fontSize: "0.75rem", fontWeight: "600", color: "var(--text-primary)" }}>{userProfile.name}</span>
              <span className="user-tier-badge" style={{ fontSize: "0.6rem", color: "var(--primary)", fontWeight: "700", letterSpacing: "0.5px" }}>{activeTier}</span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Stats Banner */}
      <section className="stats-banner-row">
        {stats.map((st, i) => (
          <div key={i} className="glass-card stat-item">
            <span className="stat-label">{st.label}</span>
            <div className="stat-val-row">
              <span className="stat-value">{st.val}</span>
              <span className="stat-change">{st.change}</span>
            </div>
          </div>
        ))}
      </section>

      {/* Dynamic View States */}
      <main className="dashboard-content">
        {viewState === "input" && (
          <div className="submissions-wrapper animate-fade-in">
            <div className="intro-info-card glass-card">
              <div className="intro-badge"><TrendingUp size={14} /> <span>MARKET VIGILANCE</span></div>
              <h2>Don't lose your life savings to property fraud in Lahore</h2>
              <p>
                Pakistan’s property platforms help you <em>find</em> houses. The AI Property Trust Engine answers the most critical question: <strong>"Should I trust this deal?"</strong> Paste any listing from Zameen/OLX or upload files to check documents (OCR), listing duplication, location consistency, and broker ratings instantly.
              </p>
              <div className="feature-badges">
                <span className="f-badge"><FileCheck size={12} /> OCR Document Scan</span>
                <span className="f-badge"><Layers size={12} /> Price Deviation Model</span>
                <span className="f-badge"><BookOpen size={12} /> 8 Dynamic Questions</span>
              </div>
            </div>

            {recentReports.length > 0 && (
              <div className="history-history-card glass-card animate-fade-in">
                <div className="history-header-row">
                  <TrendingUp size={16} className="history-icon" />
                  <h3>Your Recent Scans</h3>
                </div>
                <div className="history-grid">
                  {recentReports.map((rep, idx) => (
                    <div 
                      key={rep.propertyId || idx} 
                      className="history-item-bar"
                      onClick={() => handleLoadSavedReport(rep)}
                    >
                      <div className="history-item-info">
                        <span className="history-item-title">{rep.title}</span>
                        <span className="history-item-meta">{rep.size} • {rep.location}</span>
                      </div>
                      <div className="history-item-score-col">
                        <span className={`history-item-rating-badge ${rep.trustScore >= 80 ? "risk-low" : rep.trustScore >= 50 ? "risk-med" : "risk-high"}`}>
                          {rep.trustScore}/100
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <PropertyForm 
              onSubmit={handlePropertySubmit}
              onSelectMockListing={handleSelectMock}
            />
          </div>
        )}

        {viewState === "scanning" && (
          <AnalysisPipeline 
            property={selectedProperty}
            onComplete={handleAnalysisComplete}
          />
        )}

        {viewState === "report" && generatedReport && (
          <RiskReport 
            report={generatedReport}
            onBack={() => setViewState("input")}
            onTriggerPremium={() => setViewState("premium")}
          />
        )}

        {viewState === "premium" && (
          <Monetization 
            property={selectedProperty}
            activeTier={activeTier}
            onUpgrade={handleUpgradeTier}
            onClose={() => setViewState("report")}
          />
        )}
      </main>

      {/* Dashboard Footer */}
      <footer className="main-footer">
        <p>© {new Date().getFullYear()} Antigravity AI Property Trust Engine (Lahore Edition). All rights reserved.</p>
        <p className="legal-disclaimer">
          Disclaimer: AI Trust Scan reports are automated risk assessments compiling public data and simulated validation algorithms. These assessments do not constitute official legal advice or registered land titles deeds. Always check physical registers before making final transactions.
        </p>
      </footer>
      {/* Settings Modal Overlay */}
      {showSettingsModal && (
        <div className="checkout-backdrop animate-fade-in" onClick={() => setShowSettingsModal(false)} style={{ zIndex: 1000 }}>
          <div className="checkout-modal animate-slide-up" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "360px" }}>
            <button className="close-checkout-btn" onClick={() => setShowSettingsModal(false)}>
              <X size={20} />
            </button>
            
            <form onSubmit={handleSaveProfile} className="checkout-form" style={{ padding: "8px" }}>
              <div className="checkout-header" style={{ marginBottom: "20px" }}>
                <Shield className="checkout-icon" size={24} style={{ color: "var(--primary)" }} />
                <div>
                  <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Buyer Profile Settings</h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: "0.75rem", color: "var(--text-muted)" }}>Configure your Lahore property search preferences</p>
                </div>
              </div>

              <div className="checkout-form-group" style={{ marginBottom: "12px" }}>
                <label htmlFor="prefName" style={{ fontSize: "0.75rem" }}>Full Name</label>
                <input 
                  type="text" 
                  id="prefName" 
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="e.g. Ali Ahmed"
                  required
                />
              </div>

              <div className="checkout-form-group" style={{ marginBottom: "16px" }}>
                <label htmlFor="prefEmail" style={{ fontSize: "0.75rem" }}>Email Address</label>
                <input 
                  type="email" 
                  id="prefEmail" 
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  placeholder="e.g. ali@gmail.com"
                  required
                />
              </div>

              <div className="user-tier-info-box" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.06)", borderRadius: "8px", padding: "12px", marginBottom: "20px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", marginBottom: "4px" }}>
                  <span style={{ color: "var(--text-muted)" }}>Current Subscription:</span>
                  <strong style={{ color: "var(--primary)" }}>{activeTier}</strong>
                </div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                  Upgraded accounts get instant physical site coordination & scanned deed reports.
                </div>
              </div>

              <button type="submit" className="primary-btn checkout-submit-btn w-full">
                <span>Save Settings</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
