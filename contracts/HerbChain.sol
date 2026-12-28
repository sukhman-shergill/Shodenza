// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/**
 * @title HerbChain — The Digital Notebook for Ayurvedic Herb Traceability
 * @author Shodenza
 * @notice Records immutable supply chain events for herbs: genesis → handover → validation → final product
 * @dev Deployed on Polygon/Ethereum. Each batch gets a permanent, tamper-proof history.
 */
contract HerbChain {
    // Custom errors for gas-efficient reverts
    error NotOwner();
    error NotAuthorized();
    error BatchNotFound();
    error BatchAlreadyExists();

    // Constant messages
    string private constant GENESIS_DESCRIPTION = "Batch registered on-chain";

    // ─── Structs ───
    struct GeoLocation {
        int256 latitude;   // Scaled by 1e6 (e.g., 23.022500 → 23022500)
        int256 longitude;
        string locationName;
    }

    struct Batch {
        string batchId;
        string herbName;
        string herbVariety;
        string harvestPhotoHash; // IPFS CID
        uint256 quantity;        // in grams
        uint256 harvestTimestamp;
        BatchStatus status;
        bool exists;
        address farmer;
        GeoLocation origin;
    }

    struct SupplyChainEvent {
        EventType eventType;
        address actor;
        string actorRole;
        string description;
        GeoLocation location;
        uint256 timestamp;
        string metadataHash; // IPFS CID for additional data
    }

    struct LabResult {
        address lab;
        uint8 qualityScore;    // 0-100
        bool approved;
        uint256 testTimestamp;
        string grade;          // A+, A, B, C, D, F
        string certificateHash; // IPFS CID
    }

    // ─── Enums ───
    enum BatchStatus {
        Harvested,
        InTransit,
        AtLab,
        Tested,
        Certified,
        Manufactured,
        Dispatched,
        Quarantined
    }

    enum EventType {
        Genesis,
        Handover,
        LabReceived,
        LabTested,
        LabCertified,
        Manufactured,
        QRGenerated,
        Dispatched
    }

    // ─── State ───
    /// @notice Mapping from batch ID to Batch metadata
    mapping(string => Batch) public batches;
    /// @notice History of supply chain events for each batch
    mapping(string => SupplyChainEvent[]) public batchHistory;
    /// @notice Latest lab result for each batch (if any)
    mapping(string => LabResult) public labResults;
    /// @notice List of all batch IDs registered
    string[] public allBatchIds;

    struct GenomicRecord {
        string sha256Hash;   // hex-encoded SHA-256 of the submitted ITS2/rbcL sequence
        string marker;       // "its2" | "rbcl"
        address submittedBy;
        uint256 timestamp;
    }

    struct ComplianceRecord {
        bool pass;              // result of evaluating against Ayurvedic Pharmacopoeia of India (API) limits
        string detailsHash;     // SHA-256 of the full compliance payload (heavy metals, aflatoxin, microbial)
        address submittedBy;
        uint256 timestamp;
    }

    struct RiskScoreRecord {
        uint8 score;            // fused Adulteration Risk Score, 0-100
        string evidenceHash;    // SHA-256 of the evidence breakdown used to compute it
        uint256 timestamp;
    }

    /// @notice Anchored DNA-metabarcoding genesis hash for each batch (Molecular Identity Layer)
    mapping(string => GenomicRecord) public genomicRecords;
    /// @notice Latest Pharmacopoeia compliance result for each batch
    mapping(string => ComplianceRecord) public complianceRecords;
    /// @notice Latest fused multi-modal risk score for each batch
    mapping(string => RiskScoreRecord) public riskScoreRecords;
    /// @notice Auto-quarantine flag set on API compliance failure or tamper/geofence breach
    mapping(string => bool) public isQuarantined;

    /// @notice Contract owner with admin privileges
    address public owner;
    /// @notice Whitelisted actors allowed to record supply chain events
    mapping(address => bool) public authorizedActors;

    // ─── Events ───
    /// @notice Emitted when a new batch is registered
    /// @param batchId Batch identifier
    /// @param herbName Herb species name
    /// @param farmer Address of the farmer
    /// @param timestamp Block timestamp of creation
    event BatchCreated(
        string indexed batchId,
        string herbName,
        address indexed farmer,
        uint256 indexed timestamp
    );

    /// @notice Emitted when a supply chain event is recorded for a batch
    /// @param batchId Batch identifier
    /// @param eventType Type of the event
    /// @param actor Actor address who performed the event
    /// @param timestamp Block timestamp of the event
    event SupplyChainEventRecorded(
        string indexed batchId,
        EventType eventType,
        address indexed actor,
        uint256 timestamp
    );

    /// @notice Emitted when lab results are recorded for a batch
    /// @param batchId Batch identifier
    /// @param qualityScore Quality score (0-100)
    /// @param grade Grade string from lab
    /// @param approved Whether the result is approved
    event LabResultRecorded(
        string indexed batchId,
        uint8 indexed qualityScore,
        string grade,
        bool indexed approved
    );

    /// @notice Emitted when a batch status is updated
    /// @param batchId Batch identifier
    /// @param oldStatus Previous status
    /// @param newStatus New status
    event StatusUpdated(
        string indexed batchId,
        BatchStatus oldStatus,
        BatchStatus newStatus
    );

    /// @notice Emitted when a DNA-metabarcoding genesis hash is anchored for a batch
    event GenomicHashAnchored(
        string indexed batchId,
        string marker,
        string sha256Hash,
        address indexed submittedBy,
        uint256 indexed timestamp
    );

    /// @notice Emitted when a Pharmacopoeia compliance check is recorded for a batch
    event ComplianceRecorded(
        string indexed batchId,
        bool indexed pass,
        string detailsHash,
        uint256 timestamp
    );

    /// @notice Emitted when a fused multi-modal Adulteration Risk Score is recorded for a batch
    event RiskScoreRecorded(
        string indexed batchId,
        uint8 indexed score,
        string evidenceHash,
        uint256 timestamp
    );

    /// @notice Emitted when a shipment is read/opened outside its registered geofence
    event TamperFlagged(
        string indexed batchId,
        int256 lat,
        int256 lng,
        uint256 timestamp
    );

    /// @notice Emitted when a batch is automatically quarantined by contract rules
    event BatchQuarantined(
        string indexed batchId,
        string reason,
        uint256 timestamp
    );

    // ─── Modifiers ───
    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    modifier onlyAuthorized() {
        if (!(authorizedActors[msg.sender] || msg.sender == owner)) revert NotAuthorized();
        _;
    }

    modifier batchExists(string calldata _batchId) {
        if (!batches[_batchId].exists) revert BatchNotFound();
        _;
    }

    // ─── Constructor ───
    constructor() {
        owner = msg.sender;
        authorizedActors[msg.sender] = true;
    }

    // ─── Core Functions ───

    /**
     * @notice Register a new herb batch (Genesis event)
     * @param _batchId Unique identifier for the batch
     * @param _herbName Name of the herb
     * @param _herbVariety Variety/strain of the herb
     * @param _lat Latitude scaled by 1e6
     * @param _lng Longitude scaled by 1e6
     * @param _locationName Human readable origin location
     * @param _harvestPhotoHash IPFS CID for the harvest photo
     * @param _quantity Quantity in grams
     */
    function createBatch(
        string calldata _batchId,
        string calldata _herbName,
        string calldata _herbVariety,
        int256 _lat,
        int256 _lng,
        string calldata _locationName,
        string calldata _harvestPhotoHash,
        uint256 _quantity
    ) external onlyAuthorized {
        if (batches[_batchId].exists) revert BatchAlreadyExists();

        GeoLocation memory geo = GeoLocation(_lat, _lng, _locationName);

        batches[_batchId] = Batch({
            batchId: _batchId,
            herbName: _herbName,
            herbVariety: _herbVariety,
            farmer: msg.sender,
            harvestTimestamp: block.timestamp,
            origin: geo,
            harvestPhotoHash: _harvestPhotoHash,
            quantity: _quantity,
            status: BatchStatus.Harvested,
            exists: true
        });

        allBatchIds.push(_batchId);

        // Emit BatchCreated (uses calldata params in this scope) and record event via helper
        emit BatchCreated(_batchId, _herbName, msg.sender, block.timestamp);
        _recordGenesisEvent(_batchId, geo, _harvestPhotoHash);
        emit SupplyChainEventRecorded(_batchId, EventType.Genesis, msg.sender, block.timestamp);
    }

    /// @dev Internal helper to record a genesis event (kept small to avoid stack overflow)
    function _recordGenesisEvent(string calldata _batchId, GeoLocation memory geo, string calldata _metadataHash) internal {
        SupplyChainEvent[] storage arr = batchHistory[_batchId];
        arr.push();
        SupplyChainEvent storage ev = arr[arr.length - 1];
        ev.eventType = EventType.Genesis;
        ev.actor = msg.sender;
        ev.actorRole = "farmer";
        ev.description = GENESIS_DESCRIPTION;
        ev.location = geo;
        ev.timestamp = block.timestamp;
        ev.metadataHash = _metadataHash;

    }

    /**
     * @notice Record a supply chain event (handover, lab, manufacturing)
     * @param _batchId Batch identifier
     * @param _eventType Type of the event
     * @param _actorRole Role of the actor (farmer, transporter, lab...)
     * @param _description Human-readable description
     * @param _lat Latitude scaled by 1e6
     * @param _lng Longitude scaled by 1e6
     * @param _locationName Human readable location
     * @param _metadataHash IPFS CID for additional metadata
     */
    function recordEvent(
        string calldata _batchId,
        EventType _eventType,
        string calldata _actorRole,
        string calldata _description,
        int256 _lat,
        int256 _lng,
        string calldata _locationName,
        string calldata _metadataHash
    ) external onlyAuthorized batchExists(_batchId) {
        // Use an internal helper to append the event without creating large memory locals
        _appendEvent(_batchId, _eventType, _actorRole, _description, _lat, _lng, _locationName, _metadataHash);
        emit SupplyChainEventRecorded(_batchId, _eventType, msg.sender, block.timestamp);
    }

    /// @dev Internal helper to append supply chain events
    function _appendEvent(
        string calldata _batchId,
        EventType _eventType,
        string calldata _actorRole,
        string calldata _description,
        int256 _lat,
        int256 _lng,
        string calldata _locationName,
        string calldata _metadataHash
    ) internal {
        GeoLocation memory geo = GeoLocation(_lat, _lng, _locationName);
        SupplyChainEvent[] storage arr = batchHistory[_batchId];
        arr.push();
        SupplyChainEvent storage ev = arr[arr.length - 1];
        ev.eventType = _eventType;
        ev.actor = msg.sender;
        ev.actorRole = _actorRole;
        ev.description = _description;
        ev.location = geo;
        ev.timestamp = block.timestamp;
        ev.metadataHash = _metadataHash;

    }

    /**
     * @notice Record lab test results for a batch
     * @param _batchId Batch identifier
     * @param _qualityScore Quality score (0-100)
     * @param _grade Grade string from lab
     * @param _certificateHash IPFS CID of certificate
     * @param _approved Whether the lab approved the batch
     */
    function recordLabResult(
        string calldata _batchId,
        uint8 _qualityScore,
        string calldata _grade,
        string calldata _certificateHash,
        bool _approved
    ) external onlyAuthorized batchExists(_batchId) {
        labResults[_batchId] = LabResult({
            lab: msg.sender,
            testTimestamp: block.timestamp,
            qualityScore: _qualityScore,
            approved: _approved,
            grade: _grade,
            certificateHash: _certificateHash
        });

        emit LabResultRecorded(_batchId, _qualityScore, _grade, _approved);
    }

    /**
     * @notice Update batch status
     */
    /**
     * @notice Update batch status
     * @param _batchId Batch identifier
     * @param _newStatus New status to set
     */
    function updateStatus(
        string calldata _batchId,
        BatchStatus _newStatus
    ) external onlyAuthorized batchExists(_batchId) {
        BatchStatus oldStatus = batches[_batchId].status;
        batches[_batchId].status = _newStatus;
        emit StatusUpdated(_batchId, oldStatus, _newStatus);
    }

    /**
     * @notice Anchor a DNA-metabarcoding genesis hash for a batch (Molecular Identity Layer)
     * @param _batchId Batch identifier
     * @param _marker Marker used ("its2" or "rbcl")
     * @param _sha256Hash Hex-encoded SHA-256 digest of the submitted sequence
     */
    function anchorGenomicHash(
        string calldata _batchId,
        string calldata _marker,
        string calldata _sha256Hash
    ) external onlyAuthorized batchExists(_batchId) {
        genomicRecords[_batchId] = GenomicRecord({
            sha256Hash: _sha256Hash,
            marker: _marker,
            submittedBy: msg.sender,
            timestamp: block.timestamp
        });

        emit GenomicHashAnchored(_batchId, _marker, _sha256Hash, msg.sender, block.timestamp);
    }

    /**
     * @notice Record a Pharmacopoeia compliance check result for a batch
     * @param _batchId Batch identifier
     * @param _pass Whether the batch passed all API heavy-metal/aflatoxin/microbial thresholds
     * @param _detailsHash Hex-encoded SHA-256 digest of the full compliance payload
     */
    function recordComplianceCheck(
        string calldata _batchId,
        bool _pass,
        string calldata _detailsHash
    ) external onlyAuthorized batchExists(_batchId) {
        complianceRecords[_batchId] = ComplianceRecord({
            pass: _pass,
            detailsHash: _detailsHash,
            submittedBy: msg.sender,
            timestamp: block.timestamp
        });

        emit ComplianceRecorded(_batchId, _pass, _detailsHash, block.timestamp);

        if (!_pass) {
            BatchStatus oldStatus = batches[_batchId].status;
            batches[_batchId].status = BatchStatus.Quarantined;
            isQuarantined[_batchId] = true;
            emit StatusUpdated(_batchId, oldStatus, BatchStatus.Quarantined);
            emit BatchQuarantined(_batchId, "API Pharmacopoeia limit violation", block.timestamp);
        }
    }

    /**
     * @notice Record the fused multi-modal Adulteration Risk Score for a batch
     * @param _batchId Batch identifier
     * @param _score Fused risk score, 0-100
     * @param _evidenceHash Hex-encoded SHA-256 digest of the evidence breakdown used to compute it
     */
    function recordRiskScore(
        string calldata _batchId,
        uint8 _score,
        string calldata _evidenceHash
    ) external onlyAuthorized batchExists(_batchId) {
        riskScoreRecords[_batchId] = RiskScoreRecord({
            score: _score,
            evidenceHash: _evidenceHash,
            timestamp: block.timestamp
        });

        emit RiskScoreRecorded(_batchId, _score, _evidenceHash, block.timestamp);
    }

    /**
     * @notice Flag that a shipment was read/opened outside its registered geofence
     * @param _batchId Batch identifier
     * @param _lat Latitude scaled by 1e6
     * @param _lng Longitude scaled by 1e6
     */
    function recordGeofenceBreach(
        string calldata _batchId,
        int256 _lat,
        int256 _lng
    ) external onlyAuthorized batchExists(_batchId) {
        emit TamperFlagged(_batchId, _lat, _lng, block.timestamp);
        BatchStatus oldStatus = batches[_batchId].status;
        batches[_batchId].status = BatchStatus.Quarantined;
        isQuarantined[_batchId] = true;
        emit StatusUpdated(_batchId, oldStatus, BatchStatus.Quarantined);
        emit BatchQuarantined(_batchId, "Geofence / enclosure tamper breach", block.timestamp);
    }

    // ─── View Functions ───

    /**
     * @notice Get the supply chain history for a batch
     * @param _batchId Batch identifier
     * @return Array of SupplyChainEvent for the batch
     */
    function getBatchHistory(string calldata _batchId)
        external
        view
        returns (SupplyChainEvent[] memory)
    {
        return batchHistory[_batchId];
    }

    /**
     * @notice Get total number of batches registered
     * @return Number of batches
     */
    function getBatchCount() external view returns (uint256) {
        return allBatchIds.length;
    }

    /**
     * @notice Get the lab result for a batch
     * @param _batchId Batch identifier
     * @return LabResult struct for the batch
     */
    function getLabResult(string calldata _batchId)
        external
        view
        returns (LabResult memory)
    {
        return labResults[_batchId];
    }

    // ─── Admin ───

    /// @notice Add an address to the authorized actors whitelist
    /// @param _actor Address to authorize
    function authorizeActor(address _actor) external onlyOwner {
        authorizedActors[_actor] = true;
    }

    /// @notice Revoke an address from the authorized actors whitelist
    /// @param _actor Address to revoke
    function revokeActor(address _actor) external onlyOwner {
        authorizedActors[_actor] = false;
    }
}
