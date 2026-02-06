# Trust-Grade Verifier - Quick Start & Project Recall Guide

## Project Details for Recall

**Project Name:** trust-grade-verifier  
**Version:** 9ad20694  
**Features:** Database, Server, User Authentication  
**Network:** Sepolia Testnet (Test ETH Only)  
**Repository Path:** /home/ubuntu/trust-grade-verifier

## Testing on Sepolia Testnet

### Prerequisites
1. **MetaMask Wallet** - Install MetaMask browser extension
2. **Sepolia Testnet ETH** - Get free testnet ETH from faucet
3. **Access URL** - https://3000-i2mg668sjqmo2twbp7edh-5e352bce.us2.manus.computer

### Step-by-Step Testing

**1. Get Sepolia Testnet ETH**
- Visit: https://www.sepoliafaucet.com
- Connect your MetaMask wallet
- Request testnet ETH (you'll receive ~0.5 ETH)

**2. Connect MetaMask**
- Go to application home page
- Click "Upload Document" or "Start Anchoring"
- Click "Connect MetaMask" button
- Approve connection in MetaMask popup
- Verify wallet address and balance display

**3. Upload & Anchor Document**
- Select any document file (PDF, TXT, DOC, etc.)
- Click "Anchor Document"
- Approve transaction in MetaMask
- Wait for confirmation (usually 30-60 seconds)
- View transaction on Etherscan link

**4. Verify Document**
- Go to "Verify Document" (public page, no login needed)
- Upload the same document
- Verify hash matches blockchain record
- View blockchain proof

**5. View Transaction History**
- Click "My Transactions" (requires login)
- See all anchored documents
- View transaction status and details

## Architecture Overview

```
Frontend (React 19 + Tailwind)
    ↓
Web3 Context (MetaMask Connection)
    ↓
tRPC Procedures (Type-Safe API)
    ↓
Backend Services
    ├── Blockchain (Web3.js → Sepolia)
    ├── Crypto (SHA-256 Hashing)
    ├── PDF Generation
    ├── AI Compliance (LLM)
    └── Database (MySQL)
```

## Key Features Implemented

✅ **MetaMask Integration** - Direct wallet connection, no private keys  
✅ **SHA-256 Hashing** - Document fingerprinting  
✅ **Sepolia Anchoring** - Immutable blockchain proof  
✅ **AI Compliance** - LLM-powered explanations  
✅ **PDF Reports** - Audit trail generation  
✅ **Public Verification** - No authentication required  
✅ **Transaction History** - Full tracking and status  
✅ **Testnet-Only** - Safe testing environment  

## Database Schema

**Documents Table**
- id, userId, fileName, fileHash (SHA-256), fileSize, txHash, blockNumber, status, complianceExplanation, auditReportUrl, createdAt

**Transactions Table**
- id, documentId, txHash, fromAddress, gasPrice, gasLimit, nonce, status, blockNumber, confirmations, createdAt

**Verifications Table**
- id, documentId, uploadedHash, isValid, verifiedAt, ipAddress

**Audit Reports Table**
- id, documentId, pdfUrl, generatedAt

## Troubleshooting

**MetaMask Won't Connect**
- Ensure MetaMask is installed and unlocked
- Check browser console for errors
- Try refreshing the page

**Transaction Fails**
- Verify sufficient Sepolia ETH balance (need ~0.001 ETH for gas)
- Check Etherscan for transaction details
- Ensure network is set to Sepolia in MetaMask

**Document Already Exists**
- Same file hash already anchored
- Upload different document or modify existing one

## Project Recall Instructions

To continue this project on another email:

1. **Note the Version ID:** 9ad20694
2. **Export Code:** Go to Management UI → Code → Download All Files
3. **Save Database:** Export MySQL database backup
4. **Document Credentials:** Save all environment variables
5. **Share with New Email:** Provide version ID and exported files

**To Restore:**
```bash
git clone <repository>
cd trust-grade-verifier
pnpm install
pnpm db:push
pnpm dev
```

## Environment Variables Required

```
DATABASE_URL=mysql://user:password@host/database
JWT_SECRET=your-jwt-secret-min-32-chars
VITE_APP_ID=your-manus-oauth-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
```

## Next Steps for Enhancement

1. **Batch Upload** - Allow multiple documents in one transaction
2. **Analytics Dashboard** - Show document statistics and trends
3. **API Keys** - Generate API keys for programmatic access
4. **Webhook Notifications** - Real-time updates on verification events
5. **Advanced Compliance** - Support for GDPR, HIPAA, SOC2 frameworks

## Support & Resources

- **Sepolia Faucet:** https://www.sepoliafaucet.com
- **Etherscan:** https://sepolia.etherscan.io
- **MetaMask:** https://metamask.io
- **Web3.js Docs:** https://docs.web3js.org

---

**Last Updated:** February 2026  
**Status:** Ready for Sepolia Testnet Testing  
**Checkpoint:** 9ad20694
