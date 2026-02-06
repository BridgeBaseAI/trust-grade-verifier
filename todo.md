# Trust-Grade Verifier - Project TODO

## Core Features
- [x] Document upload interface with SHA-256 hashing
- [x] Sepolia blockchain anchoring system
- [x] Document verification system
- [x] AI compliance explanation generator
- [x] PDF audit report generation
- [x] Transaction history display
- [x] Public verification page
- [x] Wallet integration (private key + Web3)
- [x] Owner notifications system

## Database Schema
- [x] Documents table (hash, timestamp, tx_hash, user_id)
- [x] Transactions table (tx_hash, status, block_number, gas_used)
- [x] Verification logs table (document_id, verified_at, result)
- [x] Audit reports table (document_id, pdf_url, generated_at)

## Backend Services
- [x] Web3 integration for Sepolia testnet
- [x] SHA-256 hashing service
- [x] PDF generation service
- [x] AI compliance explanation service
- [x] Transaction monitoring service
- [x] Notification service

## Frontend Pages
- [x] Landing/Home page
- [x] Document upload page
- [x] Transaction history page
- [x] Public verification page
- [ ] Dashboard/Admin panel
- [ ] Audit report viewer

## Testing & Deployment
- [x] Unit tests for core services
- [ ] Integration tests for blockchain operations
- [ ] E2E tests for user flows
- [ ] Deployment configuration
- [ ] Documentation

## MetaMask & WalletConnect Integration
- [x] Add web3-react library for wallet connection
- [x] Implement MetaMask connector
- [ ] Implement WalletConnect connector (coming soon)
- [x] Update wallet service to use connected wallet
- [x] Remove private key input requirement
- [x] Update Upload page UI for MetaMask connection
- [ ] Test on Sepolia testnet
- [ ] Create project recall documentation

