# Trust-Grade AI-Blockchain Compliance Verifier

A production-ready, zero-trust blockchain-powered document integrity and audit compliance platform that creates immutable, independently verifiable proof of document existence and integrity using Sepolia testnet anchoring.

## Overview

Trust-Grade Verifier addresses critical governance and compliance challenges by providing cryptographic proof of document authenticity without requiring users to trust any centralized authority. The platform combines SHA-256 hashing, Ethereum blockchain anchoring, and AI-powered compliance explanations to create audit-grade documentation suitable for regulatory stakeholders.

### Key Features

**Document Integrity Verification**
- SHA-256 cryptographic hashing for document fingerprinting
- Immutable blockchain anchoring on Sepolia testnet
- Tamper-proof audit trails with blockchain timestamps
- Transparent verification accessible to anyone

**Compliance & Governance**
- AI-powered compliance explanations tailored to regulatory requirements
- PDF audit reports with full transaction details and verification instructions
- Support for governance, PDPL-style compliance, and smart city audit requirements
- Blockchain transaction history with gas metrics and confirmation status

**Zero-Trust Architecture**
- No login required for document verification
- Public verification page accessible to anyone
- Cryptographic proof independent of platform availability
- Decentralized verification through blockchain records

**Enterprise-Grade Features**
- Wallet integration supporting private key and Web3 authentication
- Transaction monitoring and status tracking
- Owner notifications for anchored documents and verification requests
- Scalable database schema for high-volume document processing

## System Architecture

```
User uploads document
        ↓
SHA-256 Hash generated
        ↓
Hash anchored to Sepolia blockchain
        ↓
AI compliance explanation generated
        ↓
PDF audit report created
        ↓
Anyone can verify by re-uploading document
```

## Technology Stack

**Frontend**
- React 19 with TypeScript
- Tailwind CSS 4 for styling
- Shadcn/UI component library
- Wouter for client-side routing
- Sonner for toast notifications

**Backend**
- Express 4 with Node.js
- tRPC 11 for type-safe API procedures
- Drizzle ORM for database management
- Web3.js for Sepolia blockchain integration
- PDF-lib for audit report generation

**Infrastructure**
- MySQL/TiDB for persistent storage
- Sepolia testnet for blockchain anchoring
- Manus OAuth for user authentication
- S3 storage for audit report PDFs

## Getting Started

### Prerequisites

- Node.js 22.13.0 or higher
- pnpm 10.4.1 or higher
- Sepolia testnet ETH for transaction fees
- MySQL database connection

### Installation

```bash
git clone <repository-url>
cd trust-grade-verifier
pnpm install
```

### Configuration

Set up environment variables in `.env.local`:

```
DATABASE_URL=mysql://user:password@host/database
JWT_SECRET=your-jwt-secret
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im
```

### Database Setup

```bash
pnpm db:push
```

### Development

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`.

### Production Build

```bash
pnpm build
pnpm start
```

## Usage Guide

### For Document Anchoring

1. **Sign In**: Authenticate using Manus OAuth
2. **Upload Document**: Navigate to the Upload page and select your document
3. **Provide Wallet**: Enter your Sepolia private key (stored only for transaction signing)
4. **Anchor to Blockchain**: Submit to create immutable proof
5. **Download Report**: Receive PDF audit report with compliance explanation

### For Document Verification

1. **Visit Verification Page**: No authentication required
2. **Upload Document**: Select the file to verify
3. **View Results**: Instant hash comparison against blockchain records
4. **Access Proof**: View transaction details and blockchain confirmation

### Wallet Integration

The platform supports two wallet authentication methods:

- **Private Key**: Direct Sepolia private key input for transaction signing
- **Web3 Wallet**: MetaMask or other Web3-compatible wallets (extensible)

Wallet validation ensures sufficient balance for gas fees before transaction submission.

## API Reference

### Document Procedures

**Upload and Anchor Document**
```
POST /api/trpc/documents.uploadAndAnchor
Input: { fileName, fileData (base64), privateKey }
Output: { documentId, fileHash, txHash, auditReportUrl, complianceExplanation }
```

**Verify Document**
```
POST /api/trpc/documents.verifyDocument
Input: { fileName, fileData (base64) }
Output: { isValid, hash, documentId, txHash, blockNumber, createdAt }
```

**Get User Documents**
```
GET /api/trpc/documents.getDocuments
Output: Array of user's anchored documents
```

**Get Document Details**
```
GET /api/trpc/documents.getDocumentDetails
Input: { fileHash }
Output: Document record with blockchain details
```

### Wallet Procedures

**Validate Wallet**
```
GET /api/trpc/wallet.validate
Input: { key (private key or address) }
Output: { address, balance }
```

**Get Wallet Info**
```
GET /api/trpc/wallet.getInfo
Input: { address }
Output: { address, balance, network }
```

## Database Schema

### Documents Table
- `id`: Primary key
- `userId`: User reference
- `fileName`: Original document name
- `fileHash`: SHA-256 hash (unique)
- `fileSize`: Document size in bytes
- `txHash`: Blockchain transaction hash
- `blockNumber`: Confirmation block number
- `status`: pending | confirmed | failed
- `complianceExplanation`: AI-generated explanation
- `auditReportUrl`: S3 PDF URL

### Transactions Table
- `id`: Primary key
- `documentId`: Document reference
- `txHash`: Blockchain transaction hash (unique)
- `fromAddress`: Wallet address
- `gasPrice`: Transaction gas price
- `gasLimit`: Gas limit used
- `nonce`: Transaction nonce
- `status`: pending | confirmed | failed
- `blockNumber`: Confirmation block
- `confirmations`: Number of confirmations

### Verifications Table
- `id`: Primary key
- `documentId`: Document reference
- `uploadedHash`: Hash from verification attempt
- `isValid`: Verification result (1/0)
- `verifiedAt`: Verification timestamp
- `ipAddress`: Requester IP address

## Security Considerations

**Private Key Handling**
- Private keys are never stored permanently
- Used only for transaction signing within the request lifecycle
- Transmitted over HTTPS only
- Recommended: Use testnet keys with limited funds

**Blockchain Verification**
- All hashes are independently verifiable on Sepolia testnet
- Transaction immutability guaranteed by blockchain consensus
- No single point of failure for verification

**Data Protection**
- Audit reports stored on S3 with access controls
- Database encryption recommended for production
- User authentication via Manus OAuth
- Role-based access control (admin/user)

## Deployment

The platform is designed for deployment on Manus infrastructure with built-in hosting support:

1. Create checkpoint via Management UI
2. Click Publish button to deploy
3. Configure custom domain if desired
4. Enable SSL/TLS automatically

For external deployment:
- Ensure MySQL database is accessible
- Configure environment variables
- Set up S3 storage credentials
- Deploy Node.js application with process manager (PM2, systemd)

## Testing

Run the test suite:

```bash
pnpm test
```

Tests cover:
- SHA-256 hash generation and consistency
- Document verification logic
- Wallet validation procedures
- Database operations

## Compliance & Governance

The platform is designed to support:

- **Digital Governance**: Immutable audit trails for government processes
- **PDPL Compliance**: Personal data protection through cryptographic verification
- **Smart City Audits**: Transparent document verification for municipal operations
- **Regulatory Requirements**: Blockchain-backed proof for compliance audits

## Roadmap

**Phase 2**
- Batch document anchoring for high-volume scenarios
- Advanced analytics dashboard
- Document versioning and history tracking
- Multi-signature wallet support

**Phase 3**
- Integration with external compliance frameworks
- API for third-party integrations
- Advanced reporting and analytics
- Automated compliance checking

## Support & Feedback

For issues, feature requests, or feedback, please submit through the Manus help portal at https://help.manus.im.

## License

MIT License - See LICENSE file for details

## Contributing

Contributions are welcome. Please follow the existing code style and include tests for new features.

---

**Built with** React, Express, Web3.js, and Blockchain Technology  
**Powered by** Manus AI Platform  
**Network** Sepolia Testnet (Ethereum)
