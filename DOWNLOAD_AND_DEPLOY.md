# Trust-Grade Verifier - Download & Deployment Guide

## Quick Download

### Option 1: Download from Manus UI (Easiest)
1. Go to Management UI → **Code** panel
2. Click **"Download All Files"**
3. Extract the ZIP file to your local machine
4. Done! You have the complete project

### Option 2: Clone from Git
```bash
# If exported to GitHub
git clone <your-github-repo-url>
cd trust-grade-verifier
```

### Option 3: Manual Export
1. Management UI → **Code** → Download individual files
2. Or use `manus-upload-file` to backup to S3

---

## Project Structure

```
trust-grade-verifier/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── contexts/      # Web3Context, ThemeContext
│   │   └── lib/           # tRPC client setup
│   └── public/            # Static assets
├── server/                # Express backend
│   ├── services/          # Business logic
│   │   ├── blockchain.ts  # Web3 integration
│   │   ├── crypto.ts      # SHA-256 hashing
│   │   ├── compliance.ts  # AI explanations
│   │   ├── pdfGenerator.ts # PDF reports
│   │   └── creatorFees.ts # Fee calculation
│   ├── routers/           # tRPC procedures
│   └── db.ts              # Database helpers
├── drizzle/               # Database schema
├── shared/                # Shared types & constants
├── package.json           # Dependencies
└── README.md              # Documentation
```

---

## Local Setup & Running

### Prerequisites
- Node.js 18+ (or 22+)
- MySQL/MariaDB database
- MetaMask browser extension (for testing)
- Sepolia testnet ETH (get from faucet)

### Step 1: Install Dependencies
```bash
cd trust-grade-verifier
pnpm install
# or: npm install
```

### Step 2: Setup Environment Variables
Create `.env.local` file in project root:

```env
# Database
DATABASE_URL=mysql://user:password@localhost:3306/trust_grade_db

# Authentication
JWT_SECRET=your-secret-key-min-32-characters-long

# Manus OAuth (if using Manus auth)
VITE_APP_ID=your-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://oauth.manus.im

# Blockchain
SEPOLIA_RPC=https://sepolia-rpc.publicnode.com

# Creator Fees (your wallet address)
CREATOR_WALLET_ADDRESS=0x...
```

### Step 3: Setup Database
```bash
# Create MySQL database
mysql -u root -p
> CREATE DATABASE trust_grade_db;
> EXIT;

# Run migrations
pnpm db:push
```

### Step 4: Start Development Server
```bash
pnpm dev
```

Server runs on: `http://localhost:3000`

---

## Testing on Sepolia Testnet

### 1. Get Testnet ETH
- Visit: https://www.sepoliafaucet.com
- Connect MetaMask
- Request 0.5 ETH (free, repeats every 24h)

### 2. Test Document Upload
1. Go to http://localhost:3000
2. Sign in with your account
3. Click "Upload Document"
4. Connect MetaMask wallet
5. Select a file and click "Anchor Document"
6. Approve transaction in MetaMask
7. View transaction on Etherscan: https://sepolia.etherscan.io

### 3. Test Verification
1. Go to "Verify Document" (public page, no login needed)
2. Upload the same file
3. Verify hash matches blockchain record

---

## Creator Fees System

### How It Works
- **Customer pays:** Gas fees (varies, typically 0.001-0.01 ETH)
- **You receive:** $2 USD worth of ETH (~0.001 ETH at $2000/ETH)
- **Total cost to customer:** Gas + Creator Fee

### Fee Calculation
```
Creator Fee = $2 USD / Current ETH Price
Example: $2 / $2000 = 0.001 ETH

Total Cost = Gas Used × Gas Price + Creator Fee
```

### Where Fees Go
- Fees are tracked in `fee_transactions` table
- Can be withdrawn to your wallet address
- View in Admin Dashboard (coming soon)

### Configuration
Edit `server/services/creatorFees.ts`:
```typescript
const CREATOR_FEE_USD = 2; // Change fee amount here
const ETH_USD_RATE = 2000; // Update with real price
```

---

## Deployment Options

### Option 1: Deploy on Manus (Recommended)
1. Save checkpoint in Management UI
2. Click **"Publish"** button
3. Get instant public URL
4. Custom domain support available

### Option 2: Deploy on Vercel
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

### Option 3: Deploy on Railway/Render
1. Push code to GitHub
2. Connect repository to Railway/Render
3. Set environment variables
4. Deploy

### Option 4: Self-Hosted (VPS/Server)
```bash
# Build production
pnpm build

# Start server
pnpm start
```

---

## Environment Variables Reference

| Variable | Purpose | Example |
|----------|---------|---------|
| `DATABASE_URL` | MySQL connection | `mysql://user:pass@host/db` |
| `JWT_SECRET` | Session signing | Min 32 characters |
| `VITE_APP_ID` | OAuth app ID | From Manus dashboard |
| `CREATOR_WALLET_ADDRESS` | Your wallet | `0x...` |
| `SEPOLIA_RPC` | RPC endpoint | `https://sepolia-rpc.publicnode.com` |

---

## Troubleshooting

### "Cannot read properties of undefined (reading 'CoinType')"
**Fix:** Updated Web3Context with proper error handling. Make sure to use latest checkpoint.

### "Invalid RPC endpoint"
**Fix:** Using public RPC: `https://sepolia-rpc.publicnode.com` (no auth needed)

### Database connection fails
**Fix:** Check `DATABASE_URL` format and MySQL is running

### MetaMask not connecting
**Fix:** 
- Ensure MetaMask is installed and unlocked
- Check you're on Sepolia network
- Try refreshing page

### Transaction fails
**Fix:**
- Verify sufficient Sepolia ETH balance
- Check gas price isn't too high
- Ensure network is Sepolia (chainId: 11155111)

---

## Project Recall Instructions

To continue this project on another email:

### Export Current State
1. Download all files (Code panel)
2. Export database backup
3. Save `.env` file separately
4. Note current version ID: `0b5ab971`

### Restore on New Email
1. Create new project or import files
2. Run `pnpm install`
3. Set environment variables
4. Run `pnpm db:push`
5. Start with `pnpm dev`

---

## Support & Resources

- **Sepolia Faucet:** https://www.sepoliafaucet.com
- **Etherscan:** https://sepolia.etherscan.io
- **MetaMask:** https://metamask.io
- **Web3.js Docs:** https://docs.web3js.org
- **Drizzle ORM:** https://orm.drizzle.team

---

## Features Implemented

✅ MetaMask wallet connection  
✅ SHA-256 document hashing  
✅ Sepolia blockchain anchoring  
✅ AI compliance explanations  
✅ PDF audit report generation  
✅ Public document verification  
✅ Transaction history tracking  
✅ Creator fee system  
✅ Owner notifications  
✅ BridgeBaseAI branding  

---

## Next Steps

1. **Real Transaction Signing** - Implement client-side MetaMask signing
2. **Admin Dashboard** - View all documents, fees, statistics
3. **Batch Upload** - Anchor multiple documents in one transaction
4. **API Keys** - Generate API keys for programmatic access
5. **Advanced Compliance** - Support GDPR, HIPAA, SOC2 frameworks

---

**Last Updated:** February 2026  
**Version:** 0b5ab971  
**Status:** Ready for Production Testing
