export const herbChainAbi = [
  // ─── Write Functions ───

  {
    type: "function",
    name: "createBatch",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_herbName", type: "string" },
      { name: "_herbVariety", type: "string" },
      { name: "_lat", type: "int256" },
      { name: "_lng", type: "int256" },
      { name: "_locationName", type: "string" },
      { name: "_harvestPhotoHash", type: "string" },
      { name: "_quantity", type: "uint256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "recordEvent",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_eventType", type: "uint8" },
      { name: "_actorRole", type: "string" },
      { name: "_description", type: "string" },
      { name: "_lat", type: "int256" },
      { name: "_lng", type: "int256" },
      { name: "_locationName", type: "string" },
      { name: "_metadataHash", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "recordLabResult",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_qualityScore", type: "uint8" },
      { name: "_grade", type: "string" },
      { name: "_certificateHash", type: "string" },
      { name: "_approved", type: "bool" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "updateStatus",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_newStatus", type: "uint8" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "anchorGenomicHash",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_marker", type: "string" },
      { name: "_sha256Hash", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "recordComplianceCheck",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_pass", type: "bool" },
      { name: "_detailsHash", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "recordRiskScore",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_score", type: "uint8" },
      { name: "_evidenceHash", type: "string" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "recordGeofenceBreach",
    stateMutability: "nonpayable",
    inputs: [
      { name: "_batchId", type: "string" },
      { name: "_lat", type: "int256" },
      { name: "_lng", type: "int256" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "authorizeActor",
    stateMutability: "nonpayable",
    inputs: [{ name: "_actor", type: "address" }],
    outputs: [],
  },
  {
    type: "function",
    name: "revokeActor",
    stateMutability: "nonpayable",
    inputs: [{ name: "_actor", type: "address" }],
    outputs: [],
  },

  // ─── View Functions ───

  {
    type: "function",
    name: "getBatchHistory",
    stateMutability: "view",
    inputs: [{ name: "_batchId", type: "string" }],
    outputs: [
      {
        name: "",
        type: "tuple[]",
        components: [
          { name: "eventType", type: "uint8" },
          { name: "actor", type: "address" },
          { name: "actorRole", type: "string" },
          { name: "description", type: "string" },
          {
            name: "location",
            type: "tuple",
            components: [
              { name: "latitude", type: "int256" },
              { name: "longitude", type: "int256" },
              { name: "locationName", type: "string" },
            ],
          },
          { name: "timestamp", type: "uint256" },
          { name: "metadataHash", type: "string" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "getBatchCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "getLabResult",
    stateMutability: "view",
    inputs: [{ name: "_batchId", type: "string" }],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "lab", type: "address" },
          { name: "qualityScore", type: "uint8" },
          { name: "approved", type: "bool" },
          { name: "testTimestamp", type: "uint256" },
          { name: "grade", type: "string" },
          { name: "certificateHash", type: "string" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "batches",
    stateMutability: "view",
    inputs: [{ name: "", type: "string" }],
    outputs: [
      { name: "batchId", type: "string" },
      { name: "herbName", type: "string" },
      { name: "herbVariety", type: "string" },
      { name: "harvestPhotoHash", type: "string" },
      { name: "quantity", type: "uint256" },
      { name: "harvestTimestamp", type: "uint256" },
      { name: "status", type: "uint8" },
      { name: "exists", type: "bool" },
      { name: "farmer", type: "address" },
      {
        name: "origin",
        type: "tuple",
        components: [
          { name: "latitude", type: "int256" },
          { name: "longitude", type: "int256" },
          { name: "locationName", type: "string" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },
  {
    type: "function",
    name: "authorizedActors",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "allBatchIds",
    stateMutability: "view",
    inputs: [{ name: "", type: "uint256" }],
    outputs: [{ name: "", type: "string" }],
  },
  {
    type: "function",
    name: "genomicRecords",
    stateMutability: "view",
    inputs: [{ name: "", type: "string" }],
    outputs: [
      { name: "sha256Hash", type: "string" },
      { name: "marker", type: "string" },
      { name: "submittedBy", type: "address" },
      { name: "timestamp", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "complianceRecords",
    stateMutability: "view",
    inputs: [{ name: "", type: "string" }],
    outputs: [
      { name: "pass", type: "bool" },
      { name: "detailsHash", type: "string" },
      { name: "submittedBy", type: "address" },
      { name: "timestamp", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "riskScoreRecords",
    stateMutability: "view",
    inputs: [{ name: "", type: "string" }],
    outputs: [
      { name: "score", type: "uint8" },
      { name: "evidenceHash", type: "string" },
      { name: "timestamp", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "isQuarantined",
    stateMutability: "view",
    inputs: [{ name: "", type: "string" }],
    outputs: [{ name: "", type: "bool" }],
  },

  // ─── Events ───

  {
    type: "event",
    name: "BatchCreated",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "herbName", type: "string", indexed: false },
      { name: "farmer", type: "address", indexed: true },
      { name: "timestamp", type: "uint256", indexed: true },
    ],
  },
  {
    type: "event",
    name: "SupplyChainEventRecorded",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "eventType", type: "uint8", indexed: false },
      { name: "actor", type: "address", indexed: true },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "LabResultRecorded",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "qualityScore", type: "uint8", indexed: true },
      { name: "grade", type: "string", indexed: false },
      { name: "approved", type: "bool", indexed: true },
    ],
  },
  {
    type: "event",
    name: "StatusUpdated",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "oldStatus", type: "uint8", indexed: false },
      { name: "newStatus", type: "uint8", indexed: false },
    ],
  },
  {
    type: "event",
    name: "GenomicHashAnchored",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "marker", type: "string", indexed: false },
      { name: "sha256Hash", type: "string", indexed: false },
      { name: "submittedBy", type: "address", indexed: true },
      { name: "timestamp", type: "uint256", indexed: true },
    ],
  },
  {
    type: "event",
    name: "ComplianceRecorded",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "pass", type: "bool", indexed: true },
      { name: "detailsHash", type: "string", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "RiskScoreRecorded",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "score", type: "uint8", indexed: true },
      { name: "evidenceHash", type: "string", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "TamperFlagged",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "lat", type: "int256", indexed: false },
      { name: "lng", type: "int256", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "BatchQuarantined",
    inputs: [
      { name: "batchId", type: "string", indexed: true },
      { name: "reason", type: "string", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;
