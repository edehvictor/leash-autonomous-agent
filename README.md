# LEASH: The x402 Firewall for ERC-8004 Agents

**Built for the Celo "Agents for the Real World" Hackathon**

## Overview
Giving an autonomous AI agent direct access to a crypto wallet is a massive security risk. **LEASH** acts as a non-custodial safety layer and "Firewall" for ERC-8004 agents. It allows users to securely grant agents autonomy within strict, cryptographically enforced financial boundaries on the Celo network.

By intercepting x402 transaction intents and verifying them against signed spending limits (e.g., maximum 50 cUSD per transaction) and strict "Self ID" recipient verification, LEASH ensures that agent hallucinations cannot drain stablecoin wallets.

## Core Architecture
- **Stablecoin Framework**: Built natively for Celo using **cUSD** and **cEUR**.
- **Agent Identity**: Implements the **ERC-8004** standard so the LEASH agent can mint and manage its on-chain identity.
- **Payment Protocol**: Integrates the **x402 (Thirdweb)** payment protocol for granular spend limits.
- **NLP Engine**: Google Gemini 1.5 LLM parses natural language spending boundaries directly into enforcement variables (e.g., `maxAmountCUSD`, `timeframeDays`, `requireSelfID`).

## Why We Built This (The Pivot)
We originally explored building on Unichain with Uniswap's Permit2. However, for real-world agent integration, we realized that relying on volatile token pairs creates unacceptable slippage and accounting risks. We pivoted our entire architecture to target **Celo** natively, completely removing Uniswap parameters and relying on stablecoins and the emerging x402 standard to enforce predictable, real-world spending limits while mandating KYC-compliant Self ID checks for payouts.

## Local Development

1. **Smart Contracts**: `cd contracts && npx hardhat compile`
2. **Backend Engine**: `cd backend && npm run dev`
3. **Cyber-Terminal**: `cd frontend && npm run dev`
