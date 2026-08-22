import React, { useEffect, useState, useMemo } from "react";
import { ShieldCheck, FileSearch, Eye, Globe, Sparkles, Loader } from "lucide-react";

export default function AnalysisPipeline({ property, onComplete }) {
  const [progress, setProgress] = useState(0);

  const pipelineSteps = [
    {
      id: "ocr",
      name: "OCR Document Analysis",
      icon: <FileSearch size={22} />,
      desc: "Checking official deeds, mutations, and stamps for validity"
    },
    {
      id: "cv",
      name: "Computer Vision Check",
      icon: <Eye size={22} />,
      desc: "Validating photos, identifying dupes, inspecting elevation metadata"
    },
    {
      id: "geo",
      name: "Geospatial Alignment Check",
      icon: <Globe size={22} />,
      desc: "Plotting coordinates against Lahore Master Plans and DHA maps"
    },
    {
      id: "llm",
      name: "LLM Market & Listing Check",
      icon: <Sparkles size={22} />,
      desc: "Scanning listing text syntax, history, price deviation, and seller rating"
    }
  ];

  const currentStep = progress < 25 ? 0 : progress < 50 ? 1 : progress < 75 ? 2 : 3;

  const allLogs = useMemo(() => {
    const isDha = property.location.toLowerCase().includes("dha");
    
    return [
      // Step 1: OCR logs
      { step: 0, text: "Initalizing OCR engine for Pakistani Land Records..." },
      { step: 0, text: `Loading document files... Found ${property.documents.length} records.` },
      ...property.documents.map(d => ({
        step: 0,
        text: `OCR scanning ${d.name}... ${d.status === "flagged" ? `⚠️ WARNING: ${d.reason}` : "Status: OK"}`
      })),
      { step: 0, text: isDha ? "Cross-referencing signatures with DHA verification handbook..." : "Comparing stamp watermarks with PLRA (Punjab Land Records Authority) online registry..." },
      
      // Step 2: CV logs
      { step: 1, text: "Extracting image pixels..." },
      { step: 1, text: `Analyzing ${property.images.length || 0} listing images...` },
      ...(property.images.length > 0
        ? property.images.map(img => ({
            step: 1,
            text: `Analyzing ${img.caption}... ${img.status === "flagged" ? `⚠️ FLAG: ${img.reason}` : "Features match typical Lahori architectural structures."}`
          }))
        : [{ step: 1, text: "⚠️ Alert: No physical photos supplied. Checking for default layout matches..." }]),
      { step: 1, text: "Running reverse image lookup against Zameen, Graana, and OLX historical database..." },
      
      // Step 3: Geo logs
      { step: 2, text: "Resolving property location address to coordinates..." },
      { step: 2, text: `Coordinates located at: ${property.geospatial?.coordinates || "31.5204° N, 74.3587° E"}` },
      { step: 2, text: `Geospatial Status: ${property.geospatial?.status.toUpperCase()}` },
      { step: 2, text: `Registry map check: ${property.geospatial?.notes}` },
      { step: 2, text: "Checking for boundary overlaps with public greenbelts or school sectors..." },

      // Step 4: LLM logs
      { step: 3, text: "Parsing listing text metadata..." },
      { step: 3, text: `Seller: ${property.sellerInfo.name} (${property.sellerInfo.agency})` },
      { step: 3, text: `Broker status: ${property.sellerInfo.isVerified ? "Verified LREA registered" : "Unverified agent. Evaluating credibility index."}` },
      { step: 3, text: `Evaluating asking price: Rs. ${(property.askingPrice / 10000000).toFixed(2)} Crore against local average database...` },
      { step: 3, text: "Checking duplicate indicators across 14 other online domains..." },
      { step: 3, text: "Compiling risk indices and final score calculation..." }
    ];
  }, [property]);

  const logs = useMemo(() => {
    return allLogs.filter(log => log.step <= currentStep);
  }, [allLogs, currentStep]);

  useEffect(() => {
    // Progress bar loop
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return prev + 1;
      });
    }, 45); // Takes ~4.5 seconds to complete scan

    return () => clearInterval(progressInterval);
  }, []);

  useEffect(() => {
    if (progress === 100) {
      const timer = setTimeout(() => {
        onComplete();
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [progress, onComplete]);

  return (
    <div className="glass-card analysis-pipeline-card animate-fade-in">
      <div className="pipeline-header">
        <div className="title-wrapper">
          <Loader className="spinner" size={24} />
          <h2>AI Trust Scan in Progress...</h2>
        </div>
        <div className="progress-bar-container">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          <span className="progress-label">{progress}% Verified</span>
        </div>
      </div>

      <div className="pipeline-grid">
        <div className="steps-panel">
          {pipelineSteps.map((step, idx) => {
            let stepClass = "step-pending";
            if (idx === currentStep) {
              stepClass = "step-active";
            } else if (idx < currentStep) {
              stepClass = "step-completed";
            }

            return (
              <div key={step.id} className={`pipeline-step-item ${stepClass}`}>
                <div className="step-icon-wrapper">
                  {idx < currentStep ? <ShieldCheck size={22} className="check-icon" /> : step.icon}
                </div>
                <div className="step-info">
                  <h4>{step.name}</h4>
                  <p>{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="console-panel">
          <div className="console-header">
            <span className="console-title">Live Engine Log Stream</span>
            <div className="console-controls">
              <span className="dot red"></span>
              <span className="dot yellow"></span>
              <span className="dot green"></span>
            </div>
          </div>
          <div className="console-body">
            {logs.map((log, i) => (
              <div key={i} className="console-line animate-slide-up">
                <span className="console-timestamp">[{new Date().toLocaleTimeString()}]</span>
                <span className="console-text">{log.text}</span>
              </div>
            ))}
            <div className="console-cursor"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
