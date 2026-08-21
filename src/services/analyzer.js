import { marketAverages } from "./mockData";

/**
 * Normalizes price into readable PKR text (e.g. Crore, Lakh)
 */
export function formatPKR(amount) {
  if (amount >= 10000000) {
    return `Rs. ${(amount / 10000000).toFixed(2)} Crore`;
  } else if (amount >= 100000) {
    return `Rs. ${(amount / 100000).toFixed(2)} Lakh`;
  }
  return `Rs. ${amount.toLocaleString()}`;
}

/**
 * Analyzes a property object and returns a detailed Property Risk Report
 */
export function analyzeProperty(property) {
  const result = {
    propertyId: property.id || "custom",
    title: property.title || "Custom Submitted Property",
    location: property.location || "Unknown Location",
    size: property.size || "Unknown Size",
    askingPrice: property.askingPrice || 0,
    formattedPrice: formatPKR(property.askingPrice || 0),
    
    // AI Checks
    priceCheck: {
      estimatedMin: 0,
      estimatedMax: 0,
      deviationPercent: 0,
      status: "info", // "consistent", "warning", "critical"
      message: ""
    },
    documentCheck: {
      verified: [],
      flagged: [],
      missing: [],
      status: "info",
      message: ""
    },
    listingCheck: {
      ageDays: property.listingAgeDays || 0,
      duplicateCount: property.duplicateListings || 0,
      imageStatus: "verified",
      imageDetails: [],
      status: "info",
      message: ""
    },
    locationCheck: {
      coordinates: property.geospatial?.coordinates || "Not Provided",
      status: property.geospatial?.status || "unverified", // "consistent", "flagged", "unverified"
      notes: property.geospatial?.notes || "No geospatial data provided.",
      message: ""
    },
    sellerCheck: {
      name: property.sellerInfo?.name || "Private Seller",
      agency: property.sellerInfo?.agency || "Not specified",
      isVerified: property.sellerInfo?.isVerified || false,
      rating: property.sellerInfo?.rating || 50,
      status: "info",
      message: ""
    },
    
    trustScore: 100,
    riskRating: "Low Risk", // Low, Medium, High
    questions: []
  };

  // 1. PRICE CHECK
  let matchedRange = null;
  // Try to find matching market range by location and size
  for (const locKey of Object.keys(marketAverages)) {
    if (result.location.toLowerCase().includes(locKey.toLowerCase())) {
      const sizes = marketAverages[locKey];
      for (const sizeKey of Object.keys(sizes)) {
        if (result.size.toLowerCase().includes(sizeKey.toLowerCase())) {
          matchedRange = sizes[sizeKey];
          break;
        }
      }
    }
    if (matchedRange) break;
  }

  if (matchedRange) {
    result.priceCheck.estimatedMin = matchedRange.min;
    result.priceCheck.estimatedMax = matchedRange.max;
    
    const price = result.askingPrice;
    if (price > matchedRange.max) {
      const dev = ((price - matchedRange.max) / matchedRange.max) * 100;
      result.priceCheck.deviationPercent = Math.round(dev);
      result.priceCheck.status = dev > 15 ? "critical" : "warning";
      result.priceCheck.message = `Price appears ~${result.priceCheck.deviationPercent}% above estimated market range.`;
      // Deduct score
      result.trustScore -= Math.min(25, Math.round(dev * 1.2));
    } else if (price < matchedRange.min) {
      const dev = ((matchedRange.min - price) / matchedRange.min) * 100;
      result.priceCheck.deviationPercent = -Math.round(dev);
      result.priceCheck.status = dev > 15 ? "critical" : "warning";
      result.priceCheck.message = `Price is ~${Math.abs(result.priceCheck.deviationPercent)}% below estimated market range. This could indicate litigation, boundary disputes, or urgent distressed sale.`;
      result.trustScore -= Math.min(20, Math.round(dev * 0.8));
    } else {
      result.priceCheck.status = "consistent";
      result.priceCheck.message = "Asking price is consistent with estimated local market range.";
    }
  } else {
    // Custom logic if no market average matches
    result.priceCheck.estimatedMin = Math.round(result.askingPrice * 0.9);
    result.priceCheck.estimatedMax = Math.round(result.askingPrice * 1.05);
    result.priceCheck.status = "info";
    result.priceCheck.message = "Insufficient neighborhood historical data for automated check. Comparing with regional trends.";
  }

  // 2. DOCUMENT CHECK
  const docs = property.documents || [];
  const requiredDocs = result.location.toLowerCase().includes("dha")
    ? ["DHA Allocation Letter", "DHA Transfer Receipt"]
    : ["Fard-e-Malkiat", "Registry"];

  // Analyze provided documents
  docs.forEach(doc => {
    if (doc.status === "verified") {
      result.documentCheck.verified.push(doc.name);
    } else if (doc.status === "flagged") {
      result.documentCheck.flagged.push({ name: doc.name, reason: doc.reason });
      result.trustScore -= 20; // Heavy deduction for forged/altered stamps
    } else if (doc.status === "missing") {
      result.documentCheck.missing.push(doc.name);
      result.trustScore -= 10;
    }
  });

  // Check if required documents are missing entirely
  requiredDocs.forEach(reqDoc => {
    const found = docs.find(d => d.name.toLowerCase().includes(reqDoc.toLowerCase()) || reqDoc.toLowerCase().includes(d.name.toLowerCase()));
    if (!found) {
      result.documentCheck.missing.push(reqDoc);
      result.trustScore -= 15;
    }
  });

  // Set document status
  if (result.documentCheck.flagged.length > 0) {
    result.documentCheck.status = "critical";
    result.documentCheck.message = `Critical alert: Alterations or invalid marks detected in: ${result.documentCheck.flagged.map(d => d.name).join(", ")}.`;
  } else if (result.documentCheck.missing.length > 0) {
    result.documentCheck.status = "warning";
    result.documentCheck.message = `Warning: Missing critical documentation: ${result.documentCheck.missing.join(", ")}.`;
  } else {
    result.documentCheck.status = "consistent";
    result.documentCheck.message = "All major property documents present and verified.";
  }

  // 3. LISTING CHECK (Images & Duplications)
  const images = property.images || [];
  images.forEach(img => {
    if (img.status === "flagged") {
      result.listingCheck.imageDetails.push({ caption: img.caption, reason: img.reason });
      result.trustScore -= 10;
    }
  });

  if (result.listingCheck.imageDetails.length > 0) {
    result.listingCheck.imageStatus = "flagged";
  }

  if (result.listingCheck.imageStatus === "flagged") {
    result.listingCheck.status = "warning";
    result.listingCheck.message = "Photos flag: Image matching stock assets or external listings found.";
  } else if (result.listingCheck.duplicateCount > 3) {
    result.listingCheck.status = "warning";
    result.listingCheck.message = `High marketplace duplication detected (${result.listingCheck.duplicateCount} copies found). Possible ghost/stale listing.`;
    result.trustScore -= 10;
  } else {
    result.listingCheck.status = "consistent";
    result.listingCheck.message = "Listing images and publication data appear authentic.";
  }

  // 4. LOCATION/GEOSPATIAL CHECK
  if (result.locationCheck.status === "flagged") {
    result.locationCheck.message = `Warning: Geospatial verification mismatch. ${result.locationCheck.notes}`;
    result.trustScore -= 20;
  } else if (result.locationCheck.status === "consistent") {
    result.locationCheck.message = "Coordinates align with official Lahori land layouts & boundary surveys.";
  } else {
    result.locationCheck.message = "Geospatial data unverified. Site inspection recommended to verify plot boundaries.";
    result.trustScore -= 5;
  }

  // 5. SELLER CHECK
  if (result.sellerCheck.isVerified) {
    result.sellerCheck.status = "consistent";
    result.sellerCheck.message = `Verified Agent (${result.sellerCheck.name}) with ${result.sellerCheck.rating}% trust rating.`;
  } else {
    result.sellerCheck.status = "warning";
    result.sellerCheck.message = `Unverified agent/seller. Rating: ${result.sellerCheck.rating}/100. Exercise caution.`;
    result.trustScore -= Math.round((100 - result.sellerCheck.rating) * 0.15);
  }

  // Final trust score calibration
  result.trustScore = Math.max(10, Math.min(100, result.trustScore));

  if (result.trustScore >= 80) {
    result.riskRating = "Low Risk";
  } else if (result.trustScore >= 50) {
    result.riskRating = "Moderate Risk";
  } else {
    result.riskRating = "High Risk";
  }

  // 6. TAILORED 8 QUESTIONS GENERATION
  const questions = [];

  // Generate question 1: Price specific
  if (result.priceCheck.status === "critical" && result.priceCheck.deviationPercent > 0) {
    questions.push(`The asking price of ${result.formattedPrice} is ~${result.priceCheck.deviationPercent}% above the typical market range for ${result.location} (${formatPKR(result.priceCheck.estimatedMin)} – ${formatPKR(result.priceCheck.estimatedMax)}). What specific premium features, structural specifications, or designer finishes justify this high markup?`);
  } else if (result.priceCheck.status === "critical" && result.priceCheck.deviationPercent < 0) {
    questions.push(`The property is listed at ${result.formattedPrice}, which is ~${Math.abs(result.priceCheck.deviationPercent)}% below the market range for ${result.location} (${formatPKR(result.priceCheck.estimatedMin)} – ${formatPKR(result.priceCheck.estimatedMax)}). Is there any active litigation (Deewani Case), family partition conflict, or structural fault explaining this distressed rate?`);
  } else {
    questions.push(`The price is aligned with local market ranges. Will the final transaction be conducted on the basis of the official DC Rate (District Collector rate) or the actual market value, and how will it impact the CVT and stamp duty calculation?`);
  }

  // Generate question 2 & 3: Document specific
  if (result.documentCheck.flagged.length > 0) {
    const item = result.documentCheck.flagged[0];
    questions.push(`Our AI scan flagged irregularities in the ${item.name} (${item.reason}). Can we schedule a joint visit to the DHA Office / Sub-Registrar Office to verify the original file contents directly from the master ledger before paying any token?`);
  }
  
  if (result.documentCheck.missing.length > 0) {
    questions.push(`The listing lacks key documents: ${result.documentCheck.missing.slice(0, 2).join(" and ")}. Why are these documents missing, and can you provide copy drafts of them for legal examination by our lawyers prior to drafting the sale agreement?`);
  } else {
    questions.push(`All core documents are listed as present. Are the original registry deeds, mutations (Inteqal), or society allocation files physically in your possession, or are they mortgaged at a bank for a loan?`);
  }

  if (result.location.toLowerCase().includes("dha")) {
    questions.push(`As a DHA property, does it currently hold a clean 'NDC' (No Demand Certificate)? If not, are there any outstanding development charges, non-completion fees, or utility dues that need to be cleared before transfer?`);
  } else {
    questions.push(`Since this is a registry-system land (outside DHA), is the property's record fully updated online in the Punjab Land Records Authority (PLRA) portal? Can we generate an e-Fard online to verify ownership details immediately?`);
  }

  // Generate question 4: Geospatial / Boundary specific
  if (result.locationCheck.status === "flagged") {
    questions.push(`Geospatial data reveals plot boundaries do not align with the listing claim. Can you show us the official physical demarcation (Nishandehi) done by the society surveyor to verify the exact physical boundaries of the plot?`);
  } else {
    questions.push(`Can you confirm if the plot is clear of any physical encumbrances, high-voltage electric wiring overhead, or sewerage line crossovers? When was the last time a physical boundary verification (Nishandehi) was performed?`);
  }

  // Generate question 5: Image / Authenticity specific
  if (result.listingCheck.imageStatus === "flagged") {
    questions.push(`The elevation/interior photos uploaded seem to be stock images or copied from another listing. Can we schedule an immediate video walkthrough or in-person visit to inspect the actual current physical state of the building?`);
  } else {
    questions.push(`The photos show a fully completed house. Are the building plans, structural integrity certificates, and completion certificates certified by the LDA/DHA? Who was the primary builder or contractor for this house?`);
  }

  // Generate question 6: Seller Credibility specific
  if (!result.sellerCheck.isVerified) {
    questions.push(`You are listed as an independent/unverified broker. Will the actual owner listed on the registry/allocation letter be present in person for the negotiations and the signing of the Bayana (earnest money agreement)?`);
  } else {
    questions.push(`As an agent representing this listing, do you hold a direct, written authorization mandate from the actual owner, or is this listing sourced through multiple layers of sub-agents?`);
  }

  // Generate question 7: Registry & Legal issues (Standard Lahore checks)
  questions.push(`Is the seller the sole owner, or are there other legal heirs (such as women heirs or minors) who must sign the transfer deed? Will all legal heirs be present at the time of transfer to prevent future inheritance claims?`);

  // Generate question 8: Token money details
  questions.push(`What is the minimum refundable token money required to block this deal? Will the token receipt explicitly state that the token is fully refundable if the property documents fail official society/registrar verification?`);

  // Fill up to 8 questions if anything fell short
  while (questions.length < 8) {
    questions.push(`Can we inspect the latest physical utility bills (Electricity, Gas, and Water) to ensure there are no unpaid legacy arrears or pending disconnection notices?`);
  }

  // Slice exactly to 8 questions
  result.questions = questions.slice(0, 8);

  return result;
}
