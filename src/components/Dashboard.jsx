import React, { useState } from "react";
import { Shield, TrendingUp, FileCheck, Layers, BookOpen } from "lucide-react";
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
        <div className="header-meta">
          <span className="online-indicator"></span>
          <span>PLRA & DHA Registry Feeds Live</span>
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
    </div>
  );
}
