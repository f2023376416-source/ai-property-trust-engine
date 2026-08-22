export const mockProperties = [
  {
    id: "lhr-001",
    title: "10 Marla Modern Design House",
    location: "DHA Phase 8, Block Y",
    city: "Lahore",
    size: "10 Marla",
    askingPrice: 52000000, // 5.2 Crore
    estimatedRange: { min: 47000000, max: 50000000 },
    sellerInfo: {
      name: "Chaudhary Sharafat",
      agency: "Lahore Real Estate Alliance",
      phone: "+92 300 8456721",
      experienceYears: 12,
      isVerified: false,
      rating: 68
    },
    documents: [
      { name: "DHA Allocation Letter", status: "verified" },
      { name: "DHA Transfer Receipt", status: "verified" },
      { name: "Approved Layout Plan", status: "missing" },
      { name: "No Objection Certificate (NOC)", status: "missing" }
    ],
    images: [
      { url: "house1_front.jpg", caption: "Front Elevation", status: "flagged", reason: "Slight pixel mismatch, possible stock photo" },
      { url: "house1_interior.jpg", caption: "Drawing Room", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4721° N, 74.4532° E",
      status: "consistent",
      notes: "Plot boundaries match DHA Phase 8 official town planning layout."
    },
    listingAgeDays: 4,
    duplicateListings: 1, // Fresh listing
    description: "Brand new 10 Marla luxury house in DHA Phase 8. Double unit, 5 bedrooms with attached baths. Spanish tiles, drawing room, TV lounge, solid ash wood doors, double kitchen. Urgent sale.",
    tags: ["DHA Phase 8", "10 Marla", "Brand New"]
  },
  {
    id: "lhr-002",
    title: "1 Kanal Plot - Hot Location Near Commercial",
    location: "DHA Phase 6, Block CCA",
    city: "Lahore",
    size: "1 Kanal",
    askingPrice: 78000000, // 7.8 Crore
    estimatedRange: { min: 75000000, max: 79000000 },
    sellerInfo: {
      name: "Mian Arshad",
      agency: "Arshad & Sons Associates",
      phone: "+92 321 4455889",
      experienceYears: 15,
      isVerified: true,
      rating: 94
    },
    documents: [
      { name: "DHA Allocation Letter", status: "verified" },
      { name: "Intimation Letter", status: "verified" },
      { name: "Site Plan", status: "verified" },
      { name: "NDC (No Demand Certificate)", status: "verified" }
    ],
    images: [
      { url: "plot2.jpg", caption: "Plot view", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4611° N, 74.4820° E",
      status: "consistent",
      notes: "Coordinates match exactly with plot number 142 in DHA Phase 6 Block CCA layout."
    },
    listingAgeDays: 12,
    duplicateListings: 0,
    description: "Outstanding 1 Kanal plot for sale in Block CCA, DHA Phase 6. Direct access from main boulevard. Near commercial area, park, and mosque. All dues paid.",
    tags: ["DHA Phase 6", "1 Kanal", "Plot"]
  },
  {
    id: "lhr-003",
    title: "5 Marla Brand New House - Budget Deal",
    location: "Bahria Town, Sector C",
    city: "Lahore",
    size: "5 Marla",
    askingPrice: 19500000, // 1.95 Crore
    estimatedRange: { min: 16000000, max: 17500000 }, // Overpriced by 11%+
    sellerInfo: {
      name: "Sajjad Qureshi",
      agency: "Express Realtors Lahore",
      phone: "+92 300 4599212",
      experienceYears: 2,
      isVerified: false,
      rating: 45
    },
    documents: [
      { name: "Registry / Deed", status: "missing" },
      { name: "Bahria Possession Letter", status: "verified" },
      { name: "Bahria Transfer Letter", status: "flagged", reason: "Date inconsistency in transfer ledger watermark" }
    ],
    images: [
      { url: "house3_front.jpg", caption: "Front Elevation", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.3789° N, 74.1950° E",
      status: "flagged",
      notes: "Listing coordinates point to a location in Sector D, but the advertisement claims Sector C."
    },
    listingAgeDays: 45,
    duplicateListings: 4, // Duplicate indicators
    description: "Beautiful 5 Marla house for sale in Bahria Town Lahore. Sector C, ready to move in. 3 bedrooms, wooden work, nice kitchen. Owner moving abroad, urgent sell.",
    tags: ["Bahria Town", "5 Marla", "Budget"]
  },
  {
    id: "lhr-004",
    title: "1 Kanal Classical Spanish Villa",
    location: "Gulberg III, near Kasuri Road",
    city: "Lahore",
    size: "1 Kanal",
    askingPrice: 145000000, // 14.5 Crore
    estimatedRange: { min: 140000000, max: 155000000 },
    sellerInfo: {
      name: "Zafar Estate",
      agency: "Zafar Estates & Builders",
      phone: "+92 300 8442211",
      experienceYears: 20,
      isVerified: true,
      rating: 98
    },
    documents: [
      { name: "Fard-e-Malkiat (Registry)", status: "verified" },
      { name: "LDA Approved Building Plan", status: "verified" },
      { name: "Latest Property Tax Receipt", status: "verified" },
      { name: "Mutation (Integqal)", status: "verified" }
    ],
    images: [
      { url: "villa4_front.jpg", caption: "Spanish Villa Front", status: "verified" },
      { url: "villa4_pool.jpg", caption: "Swimming Pool Area", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.5098° N, 74.3482° E",
      status: "consistent",
      notes: "Matches official LDA residential zoning plan for Gulberg III. No violations noted."
    },
    listingAgeDays: 8,
    duplicateListings: 0,
    description: "Luxurious Spanish design 1 Kanal house in Gulberg III. Built 2 years ago, imported fixtures, swimming pool, basement, home theater. Gated block, high security.",
    tags: ["Gulberg", "1 Kanal", "Luxury Villa"]
  },
  {
    id: "lhr-005",
    title: "10 Marla Plot in Block H-3",
    location: "Johar Town, Block H-3",
    city: "Lahore",
    size: "10 Marla",
    askingPrice: 31000000, // 3.1 Crore
    estimatedRange: { min: 32000000, max: 35000000 }, // Underpriced! Suspiciously cheap.
    sellerInfo: {
      name: "Naveed Malik",
      agency: "Direct Owner / Agent-free",
      phone: "+92 333 7776655",
      experienceYears: 0,
      isVerified: false,
      rating: 30
    },
    documents: [
      { name: "Fard-e-Malkiat", status: "flagged", reason: "Patwari stamp appears cloned/duplicated digitally" },
      { name: "Registry", status: "missing" },
      { name: "LDA NOC", status: "missing" }
    ],
    images: [],
    geospatial: {
      coordinates: "31.4655° N, 74.2750° E",
      status: "flagged",
      notes: "The coordinates put this plot directly inside a public park plot planned by LDA in Johar Town Block H-3."
    },
    listingAgeDays: 1,
    duplicateListings: 2,
    description: "Urgent selling 10 Marla plot in Block H3 Johar Town. Best price, owner needs money. All papers available (on hand). Call now, deal will close today.",
    tags: ["Johar Town", "10 Marla", "Plot", "Underpriced"]
  },
  {
    id: "lhr-006",
    title: "8 Marla House on Canal Road",
    location: "State Life Insurance Society, Phase 1",
    city: "Lahore",
    size: "8 Marla",
    askingPrice: 28500000, // 2.85 Crore
    estimatedRange: { min: 27000000, max: 29500000 },
    sellerInfo: {
      name: "Rana Ejaz",
      agency: "Elite Housing Solutions",
      phone: "+92 301 5566333",
      experienceYears: 6,
      isVerified: true,
      rating: 85
    },
    documents: [
      { name: "Society Registry", status: "verified" },
      { name: "Possession Letter", status: "verified" },
      { name: "Approved Building Map", status: "verified" }
    ],
    images: [
      { url: "house6_front.jpg", caption: "Front Elevation", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4420° N, 74.4215° E",
      status: "consistent",
      notes: "Plot boundaries verified with State Life Society Phase 1 registry maps."
    },
    listingAgeDays: 15,
    duplicateListings: 1,
    description: "Beautiful double storey 8 Marla house. State Life Phase 1. 4 bedrooms, drawing room, car porch. 1 min drive from Ring Road Interchange.",
    tags: ["State Life", "8 Marla", "House"]
  },
  {
    id: "lhr-007",
    title: "10 Marla Brand New House - Underpriced?",
    location: "Paragon City, Imperial Block",
    city: "Lahore",
    size: "10 Marla",
    askingPrice: 23000000, // 2.3 Crore
    estimatedRange: { min: 27000000, max: 29000000 }, // Underpriced ~18%
    sellerInfo: {
      name: "Asif Bajwa",
      agency: "Bajwa Brothers Real Estate",
      phone: "+92 305 9988112",
      experienceYears: 3,
      isVerified: false,
      rating: 50
    },
    documents: [
      { name: "Allotment Letter", status: "flagged", reason: "Serial number does not exist in Paragon Society online database check" },
      { name: "Possession Certificate", status: "missing" }
    ],
    images: [
      { url: "house7_front.jpg", caption: "House Front", status: "flagged", reason: "Image matches a listing in Rawalpindi Sector B-17 (Reverse Image Search hit)" }
    ],
    geospatial: {
      coordinates: "31.5492° N, 74.4580° E",
      status: "consistent",
      notes: "Location matches Imperial Block, but the lot is currently vacant ground, contradicting the 'completed house' listing."
    },
    listingAgeDays: 2,
    duplicateListings: 3,
    description: "Stunning 10 Marla ready house in Paragon City, Imperial Block. High-quality finishes, 5 bedrooms, tile flooring. Extremely urgent sale due to debt clearance.",
    tags: ["Paragon City", "10 Marla", "House", "Suspicious"]
  },
  {
    id: "lhr-008",
    title: "5 Marla House on Main Boulevard",
    location: "DHA Rehbar, Phase 11",
    city: "Lahore",
    size: "5 Marla",
    askingPrice: 16500000, // 1.65 Crore
    estimatedRange: { min: 15500000, max: 17000000 },
    sellerInfo: {
      name: "Chaudhary Nabeel",
      agency: "Rehbar Properties & Consultants",
      phone: "+92 322 8412999",
      experienceYears: 5,
      isVerified: true,
      rating: 80
    },
    documents: [
      { name: "DHA Allocation Letter", status: "verified" },
      { name: "DHA Transfer Receipt", status: "verified" }
    ],
    images: [
      { url: "house8_front.jpg", caption: "Elevation", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.3912° N, 74.3188° E",
      status: "consistent",
      notes: "Plot layout matches official DHA Rehbar Phase 11 Block A registry."
    },
    listingAgeDays: 9,
    duplicateListings: 1,
    description: "Fully completed 5 Marla double unit house. 3 bedrooms, 4 bathrooms, TV lounge, kitchen. Near commercial market and park. Direct deal with owner.",
    tags: ["DHA Rehbar", "5 Marla", "House"]
  },
  {
    id: "lhr-009",
    title: "1 Kanal Beautiful Designer House",
    location: "DHA Phase 5, Block G",
    city: "Lahore",
    size: "1 Kanal",
    askingPrice: 92000000, // 9.2 Crore
    estimatedRange: { min: 82000000, max: 87000000 }, // ~8% above market
    sellerInfo: {
      name: "Tariq Malik",
      agency: "Malik & Malik Estates",
      phone: "+92 300 4400551",
      experienceYears: 18,
      isVerified: true,
      rating: 90
    },
    documents: [
      { name: "DHA Allocation Letter", status: "verified" },
      { name: "DHA Completion Certificate", status: "verified" },
      { name: "Approved Sewerage Connection", status: "verified" }
    ],
    images: [
      { url: "house9_front.jpg", caption: "Front Elevation", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4690° N, 74.4290° E",
      status: "consistent",
      notes: "Sits on G Block prime corner, matches the registered dimensions."
    },
    listingAgeDays: 20,
    duplicateListings: 2, // Standard agency duplication
    description: "1 Kanal designer house in DHA Phase 5. Modern look, double kitchen, study room, servant quarters. High end wood work. Price is negotiable slightly.",
    tags: ["DHA Phase 5", "1 Kanal", "Designer House"]
  },
  {
    id: "lhr-010",
    title: "2 Kanal Commercial Plot on Main Broadway",
    location: "DHA Phase 8, Commercial Broadway",
    city: "Lahore",
    size: "2 Kanal",
    askingPrice: 480000000, // 48 Crore
    estimatedRange: { min: 450000000, max: 490000000 },
    sellerInfo: {
      name: "Khawaja Bilal",
      agency: "Prime Investment Group",
      phone: "+92 300 8489911",
      experienceYears: 22,
      isVerified: true,
      rating: 96
    },
    documents: [
      { name: "DHA Commercial Allotment Letter", status: "verified" },
      { name: "Approved Commercial Layout Plan", status: "verified" },
      { name: "LDA Commercial Permission Deed", status: "verified" }
    ],
    images: [
      { url: "comm10.jpg", caption: "Commercial site", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4820° N, 74.4680° E",
      status: "consistent",
      notes: "Corner commercial lot on 150 ft main Broadway. Verified DHA layout compliance."
    },
    listingAgeDays: 14,
    duplicateListings: 0,
    description: "Great commercial investment. 2 Kanal commercial plot for building plaza/corporate office. Height permission: G+8 floors. Heavy footfall area. Full commercial title.",
    tags: ["DHA Phase 8", "2 Kanal", "Commercial"]
  },
  {
    id: "lhr-011",
    title: "10 Marla Corner Plot - Block J",
    location: "WAPDA Town, Phase 1",
    city: "Lahore",
    size: "10 Marla",
    askingPrice: 28000000, // 2.8 Crore
    estimatedRange: { min: 27500000, max: 29000000 },
    sellerInfo: {
      name: "Raza Ali",
      agency: "Ali Associates WAPDA Town",
      phone: "+92 321 9455112",
      experienceYears: 8,
      isVerified: true,
      rating: 88
    },
    documents: [
      { name: "WAPDA Town Allotment", status: "verified" },
      { name: "Possession Certificate", status: "verified" },
      { name: "Approved Site Map", status: "verified" }
    ],
    images: [],
    geospatial: {
      coordinates: "31.4285° N, 74.2855° E",
      status: "consistent",
      notes: "Matches official plot register and local survey records in WAPDA Town Phase 1."
    },
    listingAgeDays: 7,
    duplicateListings: 1,
    description: "Perfect 10 Marla corner plot in Block J, WAPDA Town Lahore. Ideal for double unit construction. Face to park, wide streets, highly secure street.",
    tags: ["WAPDA Town", "10 Marla", "Plot"]
  },
  {
    id: "lhr-012",
    title: "5 Marla House Near Metro Station",
    location: "Gajjumata, Ferozepur Road",
    city: "Lahore",
    size: "5 Marla",
    askingPrice: 11000000, // 1.1 Crore
    estimatedRange: { min: 8000000, max: 9500000 }, // ~22% over estimated range
    sellerInfo: {
      name: "Irfan Dogar",
      agency: "Dogar Estate",
      phone: "+92 300 1234567",
      experienceYears: 1,
      isVerified: false,
      rating: 38
    },
    documents: [
      { name: "Fard-e-Malkiat", status: "flagged", reason: "Registry page has hand-written alterations on owner names" },
      { name: "LDA Approval Status", status: "missing" }
    ],
    images: [
      { url: "house12.jpg", caption: "House Front", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.3650° N, 74.3720° E",
      status: "consistent",
      notes: "Plot sits in a non-approved sub-society near Gajjumata. Roads are narrower than municipal standard (18ft instead of 30ft)."
    },
    listingAgeDays: 60,
    duplicateListings: 6, // Heavy duplication on cheap portals
    description: "Cheapest 5 Marla house. Ground floor, double unit option. Built 4 years ago. Very close to Metro Station. Urgent sale, price is slightly negotiable.",
    tags: ["Ferozepur Road", "5 Marla", "House", "High Risk"]
  },
  {
    id: "lhr-013",
    title: "1 Kanal Triple-A Quality House",
    location: "DHA Phase 6, Block K",
    city: "Lahore",
    size: "1 Kanal",
    askingPrice: 83000000, // 8.3 Crore
    estimatedRange: { min: 80000000, max: 84000000 },
    sellerInfo: {
      name: "Mian Arshad",
      agency: "Arshad & Sons Associates",
      phone: "+92 321 4455889",
      experienceYears: 15,
      isVerified: true,
      rating: 94
    },
    documents: [
      { name: "DHA Allocation Letter", status: "verified" },
      { name: "Completion Certificate", status: "verified" },
      { name: "Approved Sewerage Deed", status: "verified" }
    ],
    images: [
      { url: "house13_front.jpg", caption: "Front Elevation", status: "verified" },
      { url: "house13_kitchen.jpg", caption: "Kitchen", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4580° N, 74.4750° E",
      status: "consistent",
      notes: "Plot boundaries verified. House conforms to DHA Phase 6 building bye-laws."
    },
    listingAgeDays: 5,
    duplicateListings: 1,
    description: "1 Kanal solid built house. Block K, DHA Phase 6. Constructed by high-end contractor. Italian tiles, Grohe bath fittings, Turkish vanity. Direct deal.",
    tags: ["DHA Phase 6", "1 Kanal", "House"]
  },
  {
    id: "lhr-014",
    title: "10 Marla Plot in Lake City",
    location: "Lake City, Sector M-7",
    city: "Lahore",
    size: "10 Marla",
    askingPrice: 22500000, // 2.25 Crore
    estimatedRange: { min: 21000000, max: 23000000 },
    sellerInfo: {
      name: "Farhan Shah",
      agency: "Lake City Deal Desk",
      phone: "+92 300 8401122",
      experienceYears: 7,
      isVerified: true,
      rating: 89
    },
    documents: [
      { name: "Lake City Booking Form", status: "verified" },
      { name: "Possession Letter", status: "verified" },
      { name: "No Dues Certificate", status: "verified" }
    ],
    images: [],
    geospatial: {
      coordinates: "31.3520° N, 74.2380° E",
      status: "consistent",
      notes: "Matches official Lake City Sector M-7 master plan layout."
    },
    listingAgeDays: 10,
    duplicateListings: 0,
    description: "10 Marla plot for sale in Sector M-7 Lake City. Ready for construction. All utility connections (gas, electricity, water) paid. Close to Golf Course.",
    tags: ["Lake City", "10 Marla", "Plot"]
  },
  {
    id: "lhr-015",
    title: "5 Marla Flat in Gulberg Homes",
    location: "Gulberg II, Block H",
    city: "Lahore",
    size: "5 Marla",
    askingPrice: 18500000, // 1.85 Crore
    estimatedRange: { min: 18000000, max: 19500000 },
    sellerInfo: {
      name: "Zafar Estate",
      agency: "Zafar Estates & Builders",
      phone: "+92 300 8442211",
      experienceYears: 20,
      isVerified: true,
      rating: 98
    },
    documents: [
      { name: "LDA Sub-Lease Deed", status: "verified" },
      { name: "Building NOC", status: "verified" },
      { name: "Electricity Registry", status: "verified" }
    ],
    images: [
      { url: "flat15.jpg", caption: "Appartment Exterior", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.5210° N, 74.3522° E",
      status: "consistent",
      notes: "Verified apartment number matches floor plan and building registration in Block H."
    },
    listingAgeDays: 18,
    duplicateListings: 1,
    description: "Modern 2-bedroom flat in Gulberg II. Fully tiled, dedicated parking slot, elevators, standby generator. Perfect for small family or overseas rental asset.",
    tags: ["Gulberg", "5 Marla", "Apartment"]
  },
  {
    id: "lhr-016",
    title: "1 Kanal Plot - LDA Approved Society",
    location: "LDA Avenue 1, Block J",
    city: "Lahore",
    size: "1 Kanal",
    askingPrice: 24000000, // 2.4 Crore
    estimatedRange: { min: 23500000, max: 25000000 },
    sellerInfo: {
      name: "Nadeem Cheema",
      agency: "Cheema Associates & Builders",
      phone: "+92 300 9458291",
      experienceYears: 9,
      isVerified: true,
      rating: 92
    },
    documents: [
      { name: "LDA Allotment Letter", status: "verified" },
      { name: "Sui Gas Demand Notice", status: "verified" },
      { name: "Possession Certificate", status: "verified" }
    ],
    images: [],
    geospatial: {
      coordinates: "31.4120° N, 74.2250° E",
      status: "consistent",
      notes: "Plot is clear of litigation. LDA Avenue 1 official site registry updated as clear plot."
    },
    listingAgeDays: 3,
    duplicateListings: 0,
    description: "1 Kanal clear plot in J block LDA Avenue 1. Excellent height level. Highly secure block. Ready for transfer. Direct dealing with allotment holder.",
    tags: ["LDA Avenue 1", "1 Kanal", "Plot"]
  },
  {
    id: "lhr-017",
    title: "10 Marla Plot in Central Park Scheme",
    location: "Central Park Housing Scheme, Sector A",
    city: "Lahore",
    size: "10 Marla",
    askingPrice: 11500000, // 1.15 Crore
    estimatedRange: { min: 12000000, max: 13000000 }, // Slightly underpriced
    sellerInfo: {
      name: "Kamran Siddiqui",
      agency: "Siddiqui Estate & Consultants",
      phone: "+92 345 4488992",
      experienceYears: 4,
      isVerified: false,
      rating: 74
    },
    documents: [
      { name: "Society File Registration", status: "verified" },
      { name: "Allocation Letter", status: "verified" },
      { name: "NOC for Sewerage", status: "missing" }
    ],
    images: [],
    geospatial: {
      coordinates: "31.3280° N, 74.4020° E",
      status: "consistent",
      notes: "Located on Sector A boulevard, plot is verified as non-commercial residential."
    },
    listingAgeDays: 22,
    duplicateListings: 2,
    description: "10 Marla premium residential plot in Sector A Central Park. Direct transfer. Ideal investment for long term or immediate house building. Utilities are ready.",
    tags: ["Central Park", "10 Marla", "Plot"]
  },
  {
    id: "lhr-018",
    title: "5 Marla House in Al-Rehman Garden",
    location: "Al-Rehman Garden, Phase 2",
    city: "Lahore",
    size: "5 Marla",
    askingPrice: 13500000, // 1.35 Crore
    estimatedRange: { min: 11000000, max: 12000000 }, // Overpriced by 12%+
    sellerInfo: {
      name: "Tariq Butt",
      agency: "Lahore Property Hub",
      phone: "+92 300 7711442",
      experienceYears: 3,
      isVerified: false,
      rating: 61
    },
    documents: [
      { name: "Society Registry", status: "verified" },
      { name: "Approved Layout", status: "flagged", reason: "Ground building has illegal rear balcony extending over standard setback" }
    ],
    images: [
      { url: "house18_front.jpg", caption: "House Front", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.5780° N, 74.2250° E",
      status: "consistent",
      notes: "Address is correct but building footprints overlap with grid-greenbelts setback limits."
    },
    listingAgeDays: 14,
    duplicateListings: 1,
    description: "Beautiful 5 Marla double storey. Al Rehman Garden Phase 2. Good finishing, 3 beds. Near gate of society. Best option for living.",
    tags: ["Al-Rehman Garden", "5 Marla", "House"]
  },
  {
    id: "lhr-019",
    title: "1 Kanal Super Luxury Corner Mansion",
    location: "DHA Phase 6, Block H",
    city: "Lahore",
    size: "1 Kanal",
    askingPrice: 94000000, // 9.4 Crore
    estimatedRange: { min: 88000000, max: 92000000 },
    sellerInfo: {
      name: "Mian Arshad",
      agency: "Arshad & Sons Associates",
      phone: "+92 321 4455889",
      experienceYears: 15,
      isVerified: true,
      rating: 94
    },
    documents: [
      { name: "DHA Allocation Letter", status: "verified" },
      { name: "DHA Transfer Receipt", status: "verified" },
      { name: "DHA Building NOC", status: "verified" }
    ],
    images: [
      { url: "mansion19.jpg", caption: "Mansion Front", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4633° N, 74.4711° E",
      status: "consistent",
      notes: "Coordinates check out. House is built to corner specs with DHA approval."
    },
    listingAgeDays: 1,
    duplicateListings: 0,
    description: "Corner 1 Kanal marvel in DHA Phase 6. Triple storey basement mansion. Imported marble, home elevator, lush lawn, 6 bed suite. Premium buyer target.",
    tags: ["DHA Phase 6", "1 Kanal", "Luxury Mansion"]
  },
  {
    id: "lhr-020",
    title: "10 Marla Brand New House - Under Litigation Plot",
    location: "Valencia Town, Block K",
    city: "Lahore",
    size: "10 Marla",
    askingPrice: 28000000, // 2.8 Crore
    estimatedRange: { min: 31000000, max: 33000000 }, // Suspiciously underpriced
    sellerInfo: {
      name: "Shakeel Ahmad",
      agency: "Independent Agent Valencia",
      phone: "+92 301 2244668",
      experienceYears: 2,
      isVerified: false,
      rating: 40
    },
    documents: [
      { name: "Registry", status: "flagged", reason: "Valencia Town registry files show a court stay order (stay active until Oct 2026)" },
      { name: "Mutation Paper", status: "missing" },
      { name: "Latest Tax Receipt", status: "verified" }
    ],
    images: [
      { url: "house20_front.jpg", caption: "House Front", status: "verified" }
    ],
    geospatial: {
      coordinates: "31.4055° N, 74.2588° E",
      status: "consistent",
      notes: "Physical building is present, but registry boundaries overlap a disputed community green lane."
    },
    listingAgeDays: 3,
    duplicateListings: 4,
    description: "Urgent sales in Valencia Town Block K. 10 Marla house, full furnished. Owners leaving to UK next week. All dues clear. Direct transfer from society.",
    tags: ["Valencia Town", "10 Marla", "Litigation Risk"]
  }
];

// Helper database of market averages in Lahore based on location and size
export const marketAverages = {
  "DHA Phase 8": {
    "10 Marla": { min: 47000000, max: 50000000 },
    "1 Kanal": { min: 85000000, max: 92000000 },
    "2 Kanal": { min: 180000000, max: 210000000 }
  },
  "DHA Phase 6": {
    "10 Marla": { min: 42000000, max: 45000000 },
    "1 Kanal": { min: 75000000, max: 82000000 }
  },
  "DHA Phase 5": {
    "1 Kanal": { min: 82000000, max: 87000000 },
    "10 Marla": { min: 45000000, max: 49000000 }
  },
  "Bahria Town": {
    "5 Marla": { min: 16000000, max: 17500000 },
    "10 Marla": { min: 28000000, max: 32000000 },
    "1 Kanal": { min: 55000000, max: 62000000 }
  },
  "Gulberg": {
    "5 Marla": { min: 18000000, max: 20000000 },
    "10 Marla": { min: 38000000, max: 45000000 },
    "1 Kanal": { min: 135000000, max: 155000000 }
  },
  "Johar Town": {
    "5 Marla": { min: 17000000, max: 19500000 },
    "10 Marla": { min: 32000000, max: 36000000 },
    "1 Kanal": { min: 65000000, max: 75000000 }
  },
  "Valencia Town": {
    "10 Marla": { min: 31000000, max: 33000000 },
    "1 Kanal": { min: 58000000, max: 64000000 }
  },
  "WAPDA Town": {
    "10 Marla": { min: 27000000, max: 29500000 },
    "1 Kanal": { min: 50000000, max: 56000000 }
  },
  "State Life": {
    "8 Marla": { min: 27000000, max: 29500000 },
    "1 Kanal": { min: 55000000, max: 61000000 }
  },
  "Paragon City": {
    "10 Marla": { min: 27000000, max: 29000000 }
  },
  "LDA Avenue 1": {
    "1 Kanal": { min: 23500000, max: 25000000 }
  },
  "Al-Rehman Garden": {
    "5 Marla": { min: 11000000, max: 12000000 }
  },
  "Lake City": {
    "10 Marla": { min: 21000000, max: 23000000 }
  },
  "Central Park": {
    "10 Marla": { min: 12000000, max: 13000000 }
  },
  "Ferozepur Road": {
    "5 Marla": { min: 8000000, max: 9500000 }
  }
};
