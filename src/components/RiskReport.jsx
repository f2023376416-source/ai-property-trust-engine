import React, { useEffect, useRef } from "react";
import { 
  ShieldCheck, ShieldAlert, AlertTriangle, 
  MapPin, DollarSign, Layers, CheckCircle2, 
  FileText, HelpCircle, Download, ArrowLeft, 
  Calendar, User, Eye, Sparkles
} from "lucide-react";
import { formatPKR } from "../services/analyzer";
import L from "leaflet";

export default function RiskReport({ report, onBack, onTriggerPremium }) {
  const {
    title,
    location,
    size,
    askingPrice,
    formattedPrice,
    priceCheck,
    documentCheck,
    listingCheck,
    locationCheck,
    sellerCheck,
    trustScore,
    riskRating,
    questions
  } = report;

  const mapContainerRef = useRef(null);
  const leafletMapInstance = useRef(null);

  useEffect(() => {
    if (mapContainerRef.current && !leafletMapInstance.current) {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
      });

      let lat = 31.4721;
      let lng = 74.4532;

      if (locationCheck.coordinates) {
        const match = locationCheck.coordinates.match(/([0-9.]+)[^0-9.]+([0-9.]+)/);
        if (match) {
          lat = parseFloat(match[1]);
          lng = parseFloat(match[2]);
        }
      }

      leafletMapInstance.current = L.map(mapContainerRef.current, {
        zoomControl: false,
        dragging: false,
        scrollWheelZoom: false,
        doubleClickZoom: false,
        boxZoom: false
      }).setView([lat, lng], 14);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap'
      }).addTo(leafletMapInstance.current);

      L.marker([lat, lng]).addTo(leafletMapInstance.current);

      setTimeout(() => {
        if (leafletMapInstance.current) {
          leafletMapInstance.current.invalidateSize();
        }
      }, 250);
    }

    return () => {
      if (leafletMapInstance.current) {
        leafletMapInstance.current.remove();
        leafletMapInstance.current = null;
      }
    };
  }, [locationCheck.coordinates]);

  // Determine styling based on Risk score
  let scoreColorClass = "score-low-risk"; // High Trust
  let bannerClass = "banner-low-risk";
  if (trustScore < 50) {
    scoreColorClass = "score-high-risk";
    bannerClass = "banner-high-risk";
  } else if (trustScore < 80) {
    scoreColorClass = "score-med-risk";
    bannerClass = "banner-med-risk";
  }

  // Calculate percentage of asking price relative to the market range for gauge rendering
  const renderPriceGauge = () => {
    if (!priceCheck.estimatedMin || !priceCheck.estimatedMax) return null;
    
    const min = priceCheck.estimatedMin;
    const max = priceCheck.estimatedMax;
    const range = max - min;
    
    // Position of asking price. Normalize it so 0% = min - 30% range, 100% = max + 30% range
    const lowerBound = min - range * 0.4;
    const upperBound = max + range * 0.4;
    const totalSpan = upperBound - lowerBound;
    
    const minPercent = ((min - lowerBound) / totalSpan) * 100;
    const maxPercent = ((max - lowerBound) / totalSpan) * 100;
    
    let askPercent = ((askingPrice - lowerBound) / totalSpan) * 100;
    askPercent = Math.max(0, Math.min(100, askPercent));

    return (
      <div className="price-gauge-wrapper">
        <div className="gauge-track-container">
          <div className="gauge-track">
            {/* Market Range zone */}
            <div 
              className="market-range-fill" 
              style={{ left: `${minPercent}%`, width: `${maxPercent - minPercent}%` }}
            >
              <span className="market-range-label">Fair Range</span>
            </div>
            {/* Asking Price dot */}
            <div 
              className={`asking-price-pin ${askingPrice > max ? "pin-over" : askingPrice < min ? "pin-under" : "pin-fair"}`}
              style={{ left: `${askPercent}%` }}
            >
              <div className="pin-pulse"></div>
              <div className="pin-tooltip">{formattedPrice}</div>
            </div>
          </div>
        </div>
        
        <div className="gauge-axis-labels">
          <span>{formatPKR(lowerBound)}</span>
          <span className="bold-label">{formatPKR(min)}</span>
          <span className="bold-label">{formatPKR(max)}</span>
          <span>{formatPKR(upperBound)}</span>
        </div>
      </div>
    );
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="risk-report-view animate-fade-in">
      <div className="report-navbar">
        <button onClick={onBack} className="back-btn-link">
          <ArrowLeft size={16} />
          <span>Back to Analyzer</span>
        </button>
        <button onClick={handlePrint} className="secondary-btn print-btn">
          <Download size={16} />
          <span>Print / Save PDF</span>
        </button>
      </div>

      {/* Hero Banner Section */}
      <div className={`report-hero-banner ${bannerClass}`}>
        <div className="banner-details">
          <span className="report-pill">Lahore Property Intelligence Report</span>
          <h1>{title}</h1>
          <div className="property-specs">
            <span><MapPin size={16} /> {location}</span>
            <span><Layers size={16} /> {size}</span>
            <span><Calendar size={16} /> Scanned: Just Now</span>
          </div>
        </div>

        <div className="banner-score-card">
          <div className="score-dial-outer">
            <svg className="score-svg" viewBox="0 0 100 100">
              <circle className="circle-bg" cx="50" cy="50" r="42" />
              <circle 
                className={`circle-progress ${scoreColorClass}`} 
                cx="50" 
                cy="50" 
                r="42" 
                style={{ strokeDasharray: `${2 * Math.PI * 42}`, strokeDashoffset: `${2 * Math.PI * 42 * (1 - trustScore / 100)}` }}
              />
            </svg>
            <div className="score-inner-text">
              <span className="score-num">{trustScore}</span>
              <span className="score-denom">/100</span>
              <span className="score-label">TRUST INDEX</span>
            </div>
          </div>
          <div className="score-rating-text">
            <h3>{riskRating}</h3>
            <p>{trustScore >= 80 ? "This deal appears highly credible. Standard checks apply." : trustScore >= 50 ? "Moderate risks found. Proceed with diligence and ask key questions." : "Significant risk signals detected. Do not pay any token money prior to full audit."}</p>
          </div>
        </div>
      </div>

      {/* Main Report Body */}
      <div className="report-content-grid">
        <div className="report-main-column">
          
          {/* Market Check Card */}
          <div className="glass-card report-section-card price-check-card">
            <div className="section-title">
              <DollarSign size={20} />
              <h2>AI Market Price Check</h2>
            </div>
            
            <div className="price-metrics-row">
              <div className="price-block">
                <span className="block-label">Asking Price</span>
                <span className="block-val price-asking">{formattedPrice}</span>
              </div>
              <div className="price-block">
                <span className="block-label">Estimated Fair Range</span>
                <span className="block-val price-estimated">
                  {priceCheck.estimatedMin 
                    ? `${formatPKR(priceCheck.estimatedMin)} – ${formatPKR(priceCheck.estimatedMax)}` 
                    : "Unavailable"}
                </span>
              </div>
            </div>

            {renderPriceGauge()}

            <div className={`status-alert-box ${priceCheck.status}`}>
              {priceCheck.status === "consistent" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
              <p>{priceCheck.message}</p>
            </div>
          </div>

          {/* Legal Documents Audit Card */}
          <div className="glass-card report-section-card document-check-card">
            <div className="section-title">
              <FileText size={20} />
              <h2>Document Verification Registry</h2>
            </div>

            <div className={`status-alert-box ${documentCheck.status}`}>
              {documentCheck.status === "consistent" ? <CheckCircle2 size={18} /> : <ShieldAlert size={18} />}
              <p>{documentCheck.message}</p>
            </div>

            <div className="document-list-grid">
              <div className="doc-category">
                <h4>Verified Documents ({documentCheck.verified.length})</h4>
                {documentCheck.verified.length > 0 ? (
                  <ul>
                    {documentCheck.verified.map((doc, i) => (
                      <li key={i} className="doc-item doc-ok">
                        <CheckCircle2 size={16} />
                        <span>{doc}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="no-docs-message">No fully verified papers found.</p>
                )}
              </div>

              <div className="doc-category">
                <h4>Missing / Flagged Papers ({documentCheck.missing.length + documentCheck.flagged.length})</h4>
                <ul>
                  {documentCheck.flagged.map((doc, i) => (
                    <li key={i} className="doc-item doc-error">
                      <ShieldAlert size={16} />
                      <div className="flagged-doc-desc">
                        <span className="bold-doc">{doc.name}</span>
                        <span className="flag-reason">{doc.reason}</span>
                      </div>
                    </li>
                  ))}
                  {documentCheck.missing.map((doc, i) => (
                    <li key={i} className="doc-item doc-warning">
                      <AlertTriangle size={16} />
                      <span>{doc} (Missing)</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Listing & Geospatial Authenticity */}
          <div className="grid-split-row">
            <div className="glass-card report-section-card flex-1">
              <div className="section-title">
                <Eye size={20} />
                <h2>Listing & Photo Authenticity</h2>
              </div>
              <div className={`status-alert-box ${listingCheck.status}`}>
                {listingCheck.status === "consistent" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                <p>{listingCheck.message}</p>
              </div>
              <div className="check-details-list">
                <div className="detail-line">
                  <span>Publication Age:</span>
                  <strong>{listingCheck.ageDays === 0 ? "Published Today" : `${listingCheck.ageDays} days ago`}</strong>
                </div>
                <div className="detail-line">
                  <span>Market Duplication:</span>
                  <strong>{listingCheck.duplicateCount === 0 ? "Unique listing" : `${listingCheck.duplicateCount} duplicate listings found`}</strong>
                </div>
                {listingCheck.imageDetails.map((img, i) => (
                  <div key={i} className="detail-flag-alert">
                    <ShieldAlert size={14} />
                    <span><strong>{img.caption}:</strong> {img.reason}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-card report-section-card flex-1">
              <div className="section-title">
                <MapPin size={20} />
                <h2>Geospatial & Boundary Verification</h2>
              </div>
              <div className={`status-alert-box ${locationCheck.status === "consistent" ? "consistent" : "warning"}`}>
                {locationCheck.status === "consistent" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                <p>{locationCheck.message}</p>
              </div>
              <div className="report-map-wrapper" style={{ marginBottom: "16px" }}>
                <div ref={mapContainerRef} style={{ height: "150px", borderRadius: "10px", border: "1px solid rgba(255,255,255,0.08)", zIndex: 1 }}></div>
              </div>
              <div className="check-details-list">
                <div className="detail-line">
                  <span>Plot Coordinates:</span>
                  <strong>{locationCheck.coordinates}</strong>
                </div>
                <div className="detail-line">
                  <span>Zoning Status:</span>
                  <strong>{locationCheck.status === "consistent" ? "Consistent boundaries" : "Boundary anomaly detected"}</strong>
                </div>
                <p className="geospatial-notes">{locationCheck.notes}</p>
              </div>
            </div>
          </div>

          {/* Seller Credibility Check */}
          <div className="glass-card report-section-card seller-check-card">
            <div className="section-title">
              <User size={20} />
              <h2>Seller & Broker Credentials</h2>
            </div>
            <div className={`status-alert-box ${sellerCheck.status}`}>
              {sellerCheck.status === "consistent" ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
              <p>{sellerCheck.message}</p>
            </div>
            <div className="seller-profile-row">
              <div className="seller-avatar">
                {sellerCheck.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div className="seller-profile-info">
                <h3>{sellerCheck.name}</h3>
                <p>{sellerCheck.agency}</p>
              </div>
              <div className="seller-rating-metric">
                <span className="metric-score">{sellerCheck.rating}%</span>
                <span className="metric-label">AI Credibility Index</span>
              </div>
            </div>
          </div>

        </div>

        {/* Sidebar Questions & Verification Call-to-action */}
        <div className="report-sidebar-column">
          
          {/* Dynamic 8 Questions */}
          <div className="glass-card questions-card sticky-sidebar-element">
            <div className="questions-header">
              <HelpCircle size={22} className="pulse-icon" />
              <h3>The 8 Questions to Ask</h3>
            </div>
            <p className="questions-intro">
              Our AI recommends asking the broker/seller these exact questions before paying any token money.
            </p>
            <ol className="questions-list">
              {questions.map((q, idx) => (
                <li key={idx} className="question-item">
                  <span className="question-num">{idx + 1}</span>
                  <p className="question-text">{q}</p>
                </li>
              ))}
            </ol>
            <div className="questions-disclaimer">
              <ShieldCheck size={12} />
              <span>Questions formulated based on specific risk indicators flagged.</span>
            </div>
          </div>

          {/* Monetization/Inspection Upgrade Card */}
          <div className="glass-card physical-inspection-card">
            <div className="card-decoration-glow"></div>
            <Sparkles className="premium-icon" size={24} />
            <h3>Request Physical Property Verification</h3>
            <p>
              Remote buyers & Overseas Pakistanis: Don't take any chances. We will send a certified field inspector to the plot location in Lahore to verify boundaries, map overlap, and inspect documents.
            </p>
            <ul className="inspection-features">
              <li>✓ Surveyor boundary check & demarcation</li>
              <li>✓ In-person verification at Land Record Authority</li>
              <li>✓ Video inspection & local neighbourhood check</li>
              <li>✓ Complete Verified Seal Report in 48 hours</li>
            </ul>
            <button 
              className="primary-btn premium-btn w-full"
              onClick={onTriggerPremium}
            >
              Book Inspection Report (Rs. 2,500)
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
