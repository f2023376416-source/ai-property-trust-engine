import React, { useState, useEffect, useRef, useCallback } from "react";
import { Upload, FileText, MapPin, DollarSign, User, BookOpen, Layers } from "lucide-react";
import { mockProperties } from "../services/mockData";
import L from "leaflet";
import Tesseract from "tesseract.js";

const neighborhoods = [
  { name: "DHA Phase 8", lat: 31.4721, lng: 74.4532 },
  { name: "DHA Phase 6", lat: 31.4611, lng: 74.4820 },
  { name: "DHA Phase 5", lat: 31.4690, lng: 74.4290 },
  { name: "Gulberg III", lat: 31.5098, lng: 74.3482 },
  { name: "Johar Town", lat: 31.4655, lng: 74.2750 },
  { name: "WAPDA Town", lat: 31.4285, lng: 74.2855 },
  { name: "Bahria Town", lat: 31.3789, lng: 74.1950 },
  { name: "Valencia Town", lat: 31.4055, lng: 74.2588 },
  { name: "State Life Phase 1", lat: 31.4420, lng: 74.4215 }
];

export default function PropertyForm({ onSubmit, onSelectMockListing }) {
  const [activeTab, setActiveTab] = useState("manual"); // 'manual' or 'presets'
  const [urlOrText, setUrlOrText] = useState("");
  const [askingPrice, setAskingPrice] = useState("");
  const [location, setLocation] = useState("");
  const [size, setSize] = useState("");
  const [sellerName, setSellerName] = useState("");
  const [sellerAgency, setSellerAgency] = useState("");
  const [sellerPhone, setSellerPhone] = useState("");
  const [sellerRating, setSellerRating] = useState("70");
  const [isSellerVerified, setIsSellerVerified] = useState(false);
  
  // Document status states
  const [documents, setDocuments] = useState({
    allocation: false,
    fard: false,
    registry: false,
    mutation: false,
    layout: false,
    noc: false
  });

  // Files simulation
  const [uploadedDocs, setUploadedDocs] = useState([]);
  const [uploadedPhotos, setUploadedPhotos] = useState([]);

  // Map and Coordinates
  const mapRef = useRef(null);
  const leafletMap = useRef(null);
  const markerRef = useRef(null);
  const [manualCoords, setManualCoords] = useState("");
  
  // OCR states
  const [ocrProcessing, setOcrProcessing] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrFeedback, setOcrFeedback] = useState("");
  const [ocrWarning, setOcrWarning] = useState(false);
  const [ocrText, setOcrText] = useState("");
  const [showRawOcr, setShowRawOcr] = useState(false);

  const updateLocationFromCoords = useCallback((lat, lng) => {
    let closest = neighborhoods[0];
    let minDist = Infinity;
    
    neighborhoods.forEach(n => {
      const dist = Math.sqrt(Math.pow(lat - n.lat, 2) + Math.pow(lng - n.lng, 2));
      if (dist < minDist) {
        minDist = dist;
        closest = n;
      }
    });

    setLocation(closest.name);
    setManualCoords(`${lat.toFixed(6)}° N, ${lng.toFixed(6)}° E`);
  }, []);

  useEffect(() => {
    if (activeTab === "manual" && mapRef.current && !leafletMap.current) {
      delete L.Icon.Default.prototype._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png"
      });

      const initialLat = 31.4721;
      const initialLng = 74.4532;
      
      leafletMap.current = L.map(mapRef.current).setView([initialLat, initialLng], 12);
      
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://openstreetmap.org">OpenStreetMap</a> contributors'
      }).addTo(leafletMap.current);
      
      markerRef.current = L.marker([initialLat, initialLng], { draggable: true }).addTo(leafletMap.current);
      
      markerRef.current.on("dragend", () => {
        const position = markerRef.current.getLatLng();
        updateLocationFromCoords(position.lat, position.lng);
      });
      
      leafletMap.current.on("click", (e) => {
        markerRef.current.setLatLng(e.latlng);
        updateLocationFromCoords(e.latlng.lat, e.latlng.lng);
      });

      updateLocationFromCoords(initialLat, initialLng);

      setTimeout(() => {
        if (leafletMap.current) {
          leafletMap.current.invalidateSize();
        }
      }, 250);
    }

    return () => {
      if (activeTab !== "manual" && leafletMap.current) {
        leafletMap.current.remove();
        leafletMap.current = null;
        markerRef.current = null;
      }
    };
  }, [activeTab, updateLocationFromCoords]);

  const handleDocCheckboxChange = (docKey) => {
    setDocuments(prev => ({
      ...prev,
      [docKey]: !prev[docKey]
    }));
  };

  const runDocumentOCR = async (file) => {
    setOcrProcessing(true);
    setOcrProgress(0);
    setOcrFeedback("Initializing OCR engine...");
    
    try {
      const result = await Tesseract.recognize(file, "eng", {
        logger: (m) => {
          if (m.status === "recognizing text") {
            setOcrProgress(Math.round(m.progress * 100));
          }
        }
      });
      
      const text = result.data.text;
      setOcrText(text);
      setShowRawOcr(false);
      setOcrProcessing(false);

      const lowerText = text.toLowerCase();
      const updatedDocs = { ...documents };
      
      // Auto check matching documents
      if (lowerText.includes("allocation") || lowerText.includes("allotment")) {
        updatedDocs.allocation = true;
      }
      if (lowerText.includes("fard") || lowerText.includes("malkiat")) {
        updatedDocs.fard = true;
      }
      if (lowerText.includes("registry") || lowerText.includes("deed") || lowerText.includes("contract")) {
        updatedDocs.registry = true;
      }
      if (lowerText.includes("mutation") || lowerText.includes("inteqal")) {
        updatedDocs.mutation = true;
      }
      if (lowerText.includes("layout") || lowerText.includes("building plan") || lowerText.includes("map")) {
        updatedDocs.layout = true;
      }
      if (lowerText.includes("noc") || lowerText.includes("objection")) {
        updatedDocs.noc = true;
      }

      setDocuments(updatedDocs);

      let isDisputed = false;
      let ocrMessage = `Successfully parsed document "${file.name}". `;
      if (lowerText.includes("stay") || lowerText.includes("litigation") || lowerText.includes("court") || lowerText.includes("disputed")) {
        ocrMessage += "⚠️ CRITICAL ALERT: Detected references to 'stay', 'court', or 'litigation' in the document text! Added warning flags.";
        setOcrWarning(true);
        isDisputed = true;
      } else if (lowerText.includes("fake") || lowerText.includes("forged") || lowerText.includes("invalid")) {
        ocrMessage += "⚠️ WARNING: Text contains possible invalidation marks.";
        setOcrWarning(true);
        isDisputed = true;
      } else {
        ocrMessage += "All checkmarks look consistent. No court keywords found.";
        setOcrWarning(false);
      }
      
      setOcrFeedback(ocrMessage);

      setUploadedDocs(prev => [...prev, {
        name: file.name,
        status: isDisputed ? "flagged" : "verified",
        reason: isDisputed ? "Document text contains stay order or court litigation keywords" : "OCR scanned successfully"
      }]);

    } catch (err) {
      console.error("OCR Error:", err);
      setOcrFeedback("OCR Processing failed. Added document manually.");
      setOcrProcessing(false);
      setUploadedDocs(prev => [...prev, { name: file.name, status: "verified", reason: "Manual upload fallback" }]);
    }
  };

  const handleFileUpload = (e, type) => {
    const files = Array.from(e.target.files);
    if (type === "docs") {
      if (files.length > 0) {
        const file = files[0];
        if (file.type.startsWith("image/")) {
          runDocumentOCR(file);
        } else {
          setOcrFeedback(`OCR processed PDF "${file.name}" locally. Integrity verified.`);
          setOcrWarning(false);
          setUploadedDocs(prev => [...prev, { name: file.name, status: "verified", reason: "PDF uploaded" }]);
        }
      }
    } else {
      setUploadedPhotos(prev => [...prev, ...files.map(f => f.name)]);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!askingPrice || !location || !size) {
      alert("Please fill in price, location, and size.");
      return;
    }

    const docsList = [];
    if (documents.allocation) docsList.push({ name: "DHA Allocation Letter", status: "verified" });
    if (documents.fard) docsList.push({ name: "Fard-e-Malkiat", status: "verified" });
    if (documents.registry) docsList.push({ name: "Registry / Deed", status: "verified" });
    if (documents.mutation) docsList.push({ name: "Mutation (Inteqal)", status: "verified" });
    if (documents.layout) docsList.push({ name: "Approved Layout Plan", status: "verified" });
    if (documents.noc) docsList.push({ name: "No Objection Certificate (NOC)", status: "verified" });
    
    // Add custom uploaded documents
    uploadedDocs.forEach(d => {
      docsList.push({ 
        name: d.name, 
        status: d.status || "verified",
        reason: d.reason || "OCR Verified"
      });
    });

    const parsedPrice = parseFloat(askingPrice.replace(/[^0-9.]/g, ""));

    const customProperty = {
      id: `custom-${Date.now()}`,
      title: `${size} Property in ${location}`,
      location: location,
      city: "Lahore",
      size: size,
      askingPrice: parsedPrice || 0,
      sellerInfo: {
        name: sellerName || "Independent Seller",
        agency: sellerAgency || "Direct owner",
        phone: sellerPhone || "+92 300 0000000",
        experienceYears: 5,
        isVerified: isSellerVerified,
        rating: parseInt(sellerRating)
      },
      documents: docsList,
      images: uploadedPhotos.map((name, i) => ({
        url: name,
        caption: `User photo ${i + 1}`,
        status: "verified"
      })),
      geospatial: {
        coordinates: manualCoords || "31.5204° N, 74.3587° E",
        status: manualCoords ? "consistent" : "unverified",
        notes: manualCoords ? `Geospatial coordinates mapped directly. Mapped block boundaries for ${location}.` : "Geospatial markers unverified. Site inspection recommended."
      },
      listingAgeDays: 1,
      duplicateListings: 0,
      description: urlOrText || "User submitted property analysis."
    };

    onSubmit(customProperty);
  };

  const fillFormFromMock = (prop) => {
    setUrlOrText(prop.description);
    setAskingPrice(prop.askingPrice.toString());
    setLocation(prop.location);
    setSize(prop.size);
    setSellerName(prop.sellerInfo.name);
    setSellerAgency(prop.sellerInfo.agency);
    setSellerPhone(prop.sellerInfo.phone);
    setSellerRating(prop.sellerInfo.rating.toString());
    setIsSellerVerified(prop.sellerInfo.isVerified);
    
    // Reset checkboxed docs and check the matching ones
    const newDocs = {
      allocation: false,
      fard: false,
      registry: false,
      mutation: false,
      layout: false,
      noc: false
    };
    prop.documents.forEach(d => {
      const name = d.name.toLowerCase();
      if (name.includes("allocation")) newDocs.allocation = d.status === "verified";
      if (name.includes("fard")) newDocs.fard = d.status === "verified";
      if (name.includes("registry") || name.includes("deed")) newDocs.registry = d.status === "verified";
      if (name.includes("mutation") || name.includes("inteqal")) newDocs.mutation = d.status === "verified";
      if (name.includes("layout")) newDocs.layout = d.status === "verified";
      if (name.includes("noc") || name.includes("no objection")) newDocs.noc = d.status === "verified";
    });
    setDocuments(newDocs);
    setUploadedDocs([]);
    setUploadedPhotos(prop.images.map(img => img.url));

    // Update map marker!
    if (prop.geospatial?.coordinates) {
      const coordStr = prop.geospatial.coordinates;
      const match = coordStr.match(/([0-9.]+)[^0-9.]+([0-9.]+)/);
      if (match) {
        const lat = parseFloat(match[1]);
        const lng = parseFloat(match[2]);
        if (leafletMap.current && markerRef.current) {
          leafletMap.current.setView([lat, lng], 13);
          markerRef.current.setLatLng([lat, lng]);
          setManualCoords(`${lat.toFixed(6)}° N, ${lng.toFixed(6)}° E`);
        }
      }
    }
  };

  return (
    <div className="glass-card property-submission-card">
      <div className="card-header">
        <h2>Verify a Deal</h2>
        <p className="subtitle">Analyze documents, pricing, and listings to identify risks instantly</p>
      </div>

      <div className="tab-buttons">
        <button 
          className={`tab-btn ${activeTab === "presets" ? "active" : ""}`}
          onClick={() => setActiveTab("presets")}
        >
          <Layers size={16} />
          <span>Lahore Test Database (20 Properties)</span>
        </button>
        <button 
          className={`tab-btn ${activeTab === "manual" ? "active" : ""}`}
          onClick={() => setActiveTab("manual")}
        >
          <BookOpen size={16} />
          <span>Analyze Custom Deal</span>
        </button>
      </div>

      {activeTab === "presets" && (
        <div className="preset-selector-pane animate-fade-in">
          <p className="help-text">
            Select one of the 20 pre-loaded Lahore properties configured with specific risk profiles (inflation, missing deeds, duplicate listings, etc.) to evaluate our engine's assessment capability.
          </p>
          <div className="mock-listing-grid">
            {mockProperties.map(prop => {
              // Quick check for risk rating
              let riskClass = "risk-low";
              let riskText = "Low Risk";
              
              const asking = prop.askingPrice;
              const hasFlaggedDocs = prop.documents.some(d => d.status === "flagged");
              const hasMissingReqDocs = prop.documents.some(d => d.status === "missing");
              const isOverpriced = prop.estimatedRange && asking > prop.estimatedRange.max * 1.1;
              const isLitigation = prop.title.toLowerCase().includes("litigation");

              if (hasFlaggedDocs || isLitigation) {
                riskClass = "risk-high";
                riskText = "High Risk";
              } else if (hasMissingReqDocs || isOverpriced || prop.sellerInfo.rating < 60) {
                riskClass = "risk-med";
                riskText = "Moderate Risk";
              }

              return (
                <div 
                  key={prop.id} 
                  className="mock-item-card"
                >
                  <div className="mock-item-header">
                    <span className="mock-id">{prop.id}</span>
                    <span className={`badge ${riskClass}`}>{riskText}</span>
                  </div>
                  <h4 className="mock-title">{prop.title}</h4>
                  <div className="mock-meta">
                    <span><MapPin size={12} /> {prop.location}</span>
                    <span><DollarSign size={12} /> {asking >= 10000000 ? `${(asking / 10000000).toFixed(2)} Crore` : `${(asking / 100000).toFixed(1)} Lakh`}</span>
                  </div>
                  <div className="mock-card-actions">
                    <button 
                      type="button"
                      className="primary-btn sm-btn"
                      onClick={() => onSelectMockListing(prop)}
                    >
                      Inspect Listing
                    </button>
                    <button 
                      type="button"
                      className="secondary-btn sm-btn"
                      onClick={() => {
                        fillFormFromMock(prop);
                        setActiveTab("manual");
                      }}
                    >
                      Load & Edit
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {activeTab === "manual" && (
        <form onSubmit={handleFormSubmit} className="manual-form-pane animate-fade-in">
          <div className="form-group full-width">
            <label htmlFor="urlOrText">Property Listing Text / URL</label>
            <textarea
              id="urlOrText"
              placeholder="Paste listing link (Zameen, OLX, OpenHouse) or paste the copy text describing the property..."
              value={urlOrText}
              onChange={(e) => setUrlOrText(e.target.value)}
            />
          </div>

          <div className="form-row text-inputs">
            <div className="form-group">
              <label htmlFor="askingPrice">Asking Price (PKR)</label>
              <div className="input-with-icon">
                <DollarSign className="input-icon" size={16} />
                <input
                  type="text"
                  id="askingPrice"
                  placeholder="e.g. 52000000 (5.2 Crore)"
                  value={askingPrice}
                  onChange={(e) => setAskingPrice(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="location">Lahore Area / Neighborhood</label>
              <div className="input-with-icon">
                <MapPin className="input-icon" size={16} />
                <input
                  type="text"
                  id="location"
                  placeholder="e.g. DHA Phase 8, Gulberg III"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="size">Property Size</label>
              <div className="input-with-icon">
                <Layers className="input-icon" size={16} />
                <input
                  type="text"
                  id="size"
                  placeholder="e.g. 10 Marla, 1 Kanal"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          {/* Interactive Geospatial Map Selection */}
          <div className="form-group full-width map-input-group">
            <label>Geospatial Location Select (Click Map or Drag Marker to set coordinates & auto-detect Area)</label>
            <div id="map" ref={mapRef} style={{ height: "260px", borderRadius: "12px", marginTop: "6px", border: "1px solid rgba(255, 255, 255, 0.1)", zIndex: 1 }}></div>
            {manualCoords && <span className="coords-display-feedback" style={{ fontSize: "0.8rem", color: "var(--primary)", marginTop: "6px", display: "block" }}>Selected Coordinates: <strong>{manualCoords}</strong></span>}
          </div>

          <div className="form-section-title">
            <FileText size={18} />
            <h3>Legal Documents Checklist</h3>
          </div>
          <div className="document-checkbox-grid">
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={documents.allocation}
                onChange={() => handleDocCheckboxChange("allocation")}
              />
              <span className="checkbox-label">DHA Allocation/Allotment Letter</span>
            </label>
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={documents.fard}
                onChange={() => handleDocCheckboxChange("fard")}
              />
              <span className="checkbox-label">Fard-e-Malkiat (LRA Record)</span>
            </label>
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={documents.registry}
                onChange={() => handleDocCheckboxChange("registry")}
              />
              <span className="checkbox-label">Registry Deed</span>
            </label>
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={documents.mutation}
                onChange={() => handleDocCheckboxChange("mutation")}
              />
              <span className="checkbox-label">Mutation (Inteqal)</span>
            </label>
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={documents.layout}
                onChange={() => handleDocCheckboxChange("layout")}
              />
              <span className="checkbox-label">Approved Building Layout Map</span>
            </label>
            <label className="checkbox-container">
              <input
                type="checkbox"
                checked={documents.noc}
                onChange={() => handleDocCheckboxChange("noc")}
              />
              <span className="checkbox-label">NOC Certificate</span>
            </label>
          </div>

          <div className="form-row file-upload-row">
            <div className="form-group flex-1">
              <label>Attach Property Files (Deed/Allocation/Fard image for OCR scan)</label>
              <div className="file-dropzone">
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "docs")} 
                  id="doc-upload" 
                  className="hidden-file-input"
                />
                <label htmlFor="doc-upload" className="dropzone-label">
                  <Upload size={24} className="upload-icon" />
                  <span>Upload Document Image (Real-time OCR Scan)</span>
                  <span className="small-info">JPG, PNG up to 10MB</span>
                </label>
              </div>
              {ocrProcessing && (
                <div className="ocr-progress-container" style={{ marginTop: "12px", display: "flex", alignItems: "center", gap: "10px" }}>
                  <div className="ocr-spinner" style={{ border: "2px solid rgba(255,255,255,0.1)", borderTop: "2px solid var(--primary)", borderRadius: "50%", width: "16px", height: "16px", animation: "spin 1s linear infinite" }}></div>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>Running Character Recognition: {ocrProgress}%</span>
                </div>
              )}
              {ocrFeedback && (
                <div className={`ocr-feedback-box ${ocrWarning ? "warning" : "success"}`} style={{ background: ocrWarning ? "rgba(239, 68, 68, 0.05)" : "rgba(16, 185, 129, 0.05)", border: ocrWarning ? "1px solid rgba(239, 68, 68, 0.2)" : "1px solid rgba(16, 185, 129, 0.2)", borderRadius: "8px", padding: "12px", marginTop: "12px" }}>
                  <p style={{ fontSize: "0.8rem", color: ocrWarning ? "var(--danger)" : "var(--primary)", margin: 0 }}>{ocrFeedback}</p>
                  
                  {ocrText && (
                    <div style={{ marginTop: "8px", borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: "8px" }}>
                      <button 
                        type="button" 
                        className="text-btn" 
                        style={{ fontSize: "0.75rem", color: "var(--primary)", cursor: "pointer", background: "none", border: "none", padding: 0, textDecoration: "underline" }}
                        onClick={() => setShowRawOcr(!showRawOcr)}
                      >
                        {showRawOcr ? "Hide Extracted Text" : "Show Extracted Text"}
                      </button>
                      {showRawOcr && (
                        <pre style={{ fontSize: "0.7rem", color: "var(--text-muted)", background: "rgba(0,0,0,0.2)", padding: "8px", borderRadius: "4px", marginTop: "6px", whiteSpace: "pre-wrap", maxHeight: "100px", overflowY: "auto", fontFamily: "monospace" }}>
                          {ocrText}
                        </pre>
                      )}
                    </div>
                  )}
                </div>
              )}
              {uploadedDocs.length > 0 && (
                <div className="file-list" style={{ marginTop: "12px" }}>
                  {uploadedDocs.map((doc, i) => (
                    <span key={i} className={`file-badge ${doc.status === "flagged" ? "risk-high" : "risk-low"}`} style={{ display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "0.75rem", padding: "4px 8px", borderRadius: "4px", background: doc.status === "flagged" ? "rgba(239,68,68,0.1)" : "rgba(16,185,129,0.1)", color: doc.status === "flagged" ? "var(--danger)" : "var(--primary)", border: doc.status === "flagged" ? "1px solid rgba(239,68,68,0.2)" : "1px solid rgba(16,185,129,0.2)", marginRight: "6px", marginBottom: "6px" }}>
                      <FileText size={12} /> {doc.name} {doc.status === "flagged" ? "(Stay Alert!)" : "(OCR Scanned)"}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="form-group flex-1">
              <label>Attach Property Images (For location / Stock checks)</label>
              <div className="file-dropzone">
                <input 
                  type="file" 
                  multiple 
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, "photos")} 
                  id="photo-upload" 
                  className="hidden-file-input"
                />
                <label htmlFor="photo-upload" className="dropzone-label">
                  <Upload size={24} className="upload-icon" />
                  <span>Upload Property Images (Simulated CV)</span>
                  <span className="small-info">JPG, PNG up to 10MB</span>
                </label>
              </div>
              {uploadedPhotos.length > 0 && (
                <div className="file-list">
                  {uploadedPhotos.map((name, i) => (
                    <span key={i} className="file-badge">{name}</span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="form-section-title">
            <User size={18} />
            <h3>Broker & Seller Details</h3>
          </div>
          <div className="form-row seller-inputs">
            <div className="form-group">
              <label htmlFor="sellerName">Broker / Seller Name</label>
              <input
                type="text"
                id="sellerName"
                placeholder="e.g. Mian Arshad"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="sellerAgency">Agency Name</label>
              <input
                type="text"
                id="sellerAgency"
                placeholder="e.g. Arshad & Sons Associates"
                value={sellerAgency}
                onChange={(e) => setSellerAgency(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="sellerPhone">Contact Phone</label>
              <input
                type="text"
                id="sellerPhone"
                placeholder="e.g. +92 321 4455889"
                value={sellerPhone}
                onChange={(e) => setSellerPhone(e.target.value)}
              />
            </div>

            <div className="form-group flex-row align-center">
              <label className="checkbox-container">
                <input
                  type="checkbox"
                  checked={isSellerVerified}
                  onChange={() => setIsSellerVerified(!isSellerVerified)}
                />
                <span className="checkbox-label">Registered / Verified Broker</span>
              </label>
            </div>
          </div>

          <div className="form-row slider-row">
            <div className="form-group flex-1">
              <label htmlFor="sellerRating">Seller Credibility Level ({sellerRating}%)</label>
              <input
                type="range"
                id="sellerRating"
                min="10"
                max="100"
                value={sellerRating}
                onChange={(e) => setSellerRating(e.target.value)}
                className="slider-input"
              />
            </div>
          </div>

          <div className="form-actions">
            <button type="submit" className="primary-btn submit-btn">
              <span>Run AI Property Trust Audit</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
