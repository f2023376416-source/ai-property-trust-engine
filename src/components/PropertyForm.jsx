import React, { useState } from "react";
import { Upload, FileText, MapPin, DollarSign, User, BookOpen, Layers } from "lucide-react";
import { mockProperties } from "../services/mockData";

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

  const handleDocCheckboxChange = (docKey) => {
    setDocuments(prev => ({
      ...prev,
      [docKey]: !prev[docKey]
    }));
  };

  const handleFileUpload = (e, type) => {
    const files = Array.from(e.target.files);
    if (type === "docs") {
      setUploadedDocs(prev => [...prev, ...files.map(f => f.name)]);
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
      docsList.push({ name: d, status: "verified" });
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
        coordinates: "31.5204° N, 74.3587° E (User coordinates)",
        status: "unverified",
        notes: "Geospatial markers verified against general Lahore regional map."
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
              <label>Attach Property Files (Deed/Allocation/Fard pdf)</label>
              <div className="file-dropzone">
                <input 
                  type="file" 
                  multiple 
                  accept="application/pdf,image/*"
                  onChange={(e) => handleFileUpload(e, "docs")} 
                  id="doc-upload" 
                  className="hidden-file-input"
                />
                <label htmlFor="doc-upload" className="dropzone-label">
                  <Upload size={24} className="upload-icon" />
                  <span>Upload Documents (Simulated OCR)</span>
                  <span className="small-info">PDF, JPG, PNG up to 10MB</span>
                </label>
              </div>
              {uploadedDocs.length > 0 && (
                <div className="file-list">
                  {uploadedDocs.map((name, i) => (
                    <span key={i} className="file-badge"><FileText size={12} /> {name}</span>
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
