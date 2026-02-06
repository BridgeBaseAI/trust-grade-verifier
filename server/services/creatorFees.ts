import { Web3 } from 'web3';

const CREATOR_FEE_USD = 2; // $2 per transaction
const SEPOLIA_RPC = 'https://sepolia-rpc.publicnode.com';

export interface FeeTransaction {
  userId: number;
  documentId: number;
  gasPrice: string;
  gasUsed: string;
  creatorFeeUSD: number;
  creatorFeeETH: string;
  totalCostETH: string;
  txHash: string;
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
}

/**
 * Calculate creator fee in ETH based on current gas prices
 * Formula: Creator Fee = $2 USD worth of ETH at current market rate
 * For testing: Use fixed conversion (1 ETH = $2000 USD)
 */
export async function calculateCreatorFeeInETH(gasPrice: string): Promise<string> {
  try {
    const web3 = new Web3(new Web3.providers.HttpProvider(SEPOLIA_RPC));
    
    // For Sepolia testnet, use fixed conversion rate for testing
    // 1 ETH = $2000 USD (can be updated with real price feed)
    const ETH_USD_RATE = 2000;
    const creatorFeeETH = CREATOR_FEE_USD / ETH_USD_RATE;
    
    return web3.utils.toWei(creatorFeeETH.toString(), 'ether');
  } catch (error) {
    console.error('Error calculating creator fee:', error);
    // Fallback: 0.001 ETH (~$2 at $2000/ETH)
    const web3 = new Web3(new Web3.providers.HttpProvider(SEPOLIA_RPC));
    return web3.utils.toWei('0.001', 'ether');
  }
}

/**
 * Calculate total transaction cost (gas + creator fee)
 */
export function calculateTotalCost(gasPrice: string, gasUsed: string, creatorFeeETH: string): string {
  const gasCost = BigInt(gasPrice) * BigInt(gasUsed);
  const totalCost = gasCost + BigInt(creatorFeeETH);
  
  return totalCost.toString();
}

/**
 * Format ETH amount to readable string
 */
export function formatETH(weiAmount: string): string {
  const web3 = new Web3(new Web3.providers.HttpProvider(SEPOLIA_RPC));
  return web3.utils.fromWei(BigInt(weiAmount), 'ether');
}

/**
 * Generate creator fee transaction record
 */
export function generateFeeTransaction(
  userId: number,
  documentId: number,
  gasPrice: string,
  gasUsed: string,
  creatorFeeETH: string,
  txHash: string
): FeeTransaction {
  const totalCost = calculateTotalCost(gasPrice, gasUsed, creatorFeeETH);
  
  return {
    userId,
    documentId,
    gasPrice,
    gasUsed,
    creatorFeeUSD: CREATOR_FEE_USD,
    creatorFeeETH,
    totalCostETH: totalCost,
    txHash,
    status: 'pending',
    createdAt: new Date(),
  };
}
