// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

interface IERC20 {
    function transferFrom(address sender, address recipient, uint256 amount) external returns (bool);
    function transfer(address recipient, uint256 amount) external returns (bool);
}

// ERC-8004 Autonomous Agent standard interface concept
interface IERC8004 {
    function ownerOf(uint256 agentId) external view returns (address);
}

/**
 * @title LeashPolicy (Celo x402 Edition)
 * @dev Autonomous Spending Policy Enforcement Contract for ERC-8004 Agents. 
 * Facilitates strict cUSD limits via x402 and Self ID identity checks.
 */
contract LeashPolicy {
    address public immutable backendEnforcer;
    IERC20 public immutable cUSD;
    IERC8004 public immutable agentRegistry;
    
    event PolicyCreated(
        bytes32 indexed policyId,
        address indexed user,
        uint256 agentId,
        uint256 maxAmountCUSD,
        uint256 expiry,
        bool requireSelfID
    );
    event PaymentExecuted(
        bytes32 indexed policyId,
        uint256 agentId,
        address recipient,
        uint256 amount
    );
    event ViolationBlocked(
        bytes32 indexed policyId,
        uint256 agentId,
        string reason
    );

    struct Policy {
        address user;
        uint256 agentId;
        uint256 maxAmount;
        uint256 spentAmount;
        uint256 expiry;
        bool requireSelfID;
        bool active;
    }

    mapping(bytes32 => Policy) public policies;
    // Mock registry of verified "Self ID" addresses
    mapping(address => bool) public isSelfIDVerified;

    modifier onlyEnforcer() {
        require(msg.sender == backendEnforcer, "LeashPolicy: only enforcer");
        _;
    }

    constructor(address _cUSD, address _agentRegistry) {
        backendEnforcer = msg.sender;
        cUSD = IERC20(_cUSD);
        agentRegistry = IERC8004(_agentRegistry);
    }

    function createPolicy(
        bytes32 policyId,
        uint256 agentId,
        uint256 maxAmountCUSD,
        uint256 timeframe,
        bool requireSelfID
    ) external {
        require(policies[policyId].user == address(0), "LeashPolicy: exists");
        // For hackathon, relaxing owner check if agentRegistry is mock or address(0)
        if (address(agentRegistry) != address(0)) {
            require(agentRegistry.ownerOf(agentId) == msg.sender, "LeashPolicy: not agent owner");
        }

        policies[policyId] = Policy({
            user: msg.sender,
            agentId: agentId,
            maxAmount: maxAmountCUSD,
            spentAmount: 0,
            expiry: block.timestamp + timeframe,
            requireSelfID: requireSelfID,
            active: true
        });

        emit PolicyCreated(policyId, msg.sender, agentId, maxAmountCUSD, timeframe, requireSelfID);
    }

    function executeX402Payment(
        bytes32 policyId,
        address recipient,
        uint256 amount
    ) external onlyEnforcer {
        Policy storage policy = policies[policyId];
        require(policy.active, "LeashPolicy: inactive");
        require(block.timestamp <= policy.expiry, "LeashPolicy: expired");
        require(policy.spentAmount + amount <= policy.maxAmount, "LeashPolicy: x402 limit exceeded");

        if (policy.requireSelfID) {
            if (!isSelfIDVerified[recipient]) {
                emit ViolationBlocked(policyId, policy.agentId, "Recipient failed Self ID verification");
                return; // Graceful rejection for off-chain NLP handling
            }
        }

        policy.spentAmount += amount;
        
        // Execute the cUSD transfer directly from the user to the recipient
        // User must have approved this contract for cUSD
        if (address(cUSD) != address(0)) {
            bool success = cUSD.transferFrom(policy.user, recipient, amount);
            if (!success) {
                emit ViolationBlocked(policyId, policy.agentId, "cUSD transfer failed");
                return;
            }
        }

        emit PaymentExecuted(policyId, policy.agentId, recipient, amount);
    }

    function emitViolationBlocked(bytes32 policyId, string calldata reason) external onlyEnforcer {
        emit ViolationBlocked(policyId, policies[policyId].agentId, reason);
    }

    function mockVerifySelfID(address user, bool verified) external {
        isSelfIDVerified[user] = verified; // Open for hackathon demo
    }

    function revokePolicy(bytes32 policyId) external {
        require(msg.sender == policies[policyId].user, "LeashPolicy: not owner");
        policies[policyId].active = false;
    }
}
