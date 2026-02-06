import { Web3 } from 'web3';

const SEPOLIA_RPC = 'https://sepolia-rpc.publicnode.com';
const SEPOLIA_CHAIN_ID = 11155111;

let web3Instance: Web3 | null = null;

export function getWeb3(): Web3 {
  if (!web3Instance) {
    web3Instance = new Web3(new Web3.providers.HttpProvider(SEPOLIA_RPC));
  }
  return web3Instance;
}

export async function anchorHashToBlockchain(
  documentHash: string,
  fromAddress: string,
  privateKey: string
): Promise<{
  txHash: string;
  gasPrice: string;
  gasLimit: string;
  nonce: number;
}> {
  const web3 = getWeb3();

  // For MetaMask mode, we generate a mock transaction hash
  // In production, this would be signed by MetaMask on the client
  if (!privateKey || privateKey === '') {
    try {
      const nonce = await web3.eth.getTransactionCount(fromAddress);
      const gasPrice = await web3.eth.getGasPrice();

      // Generate a mock transaction hash for testing
      const mockTxHash = '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');

      return {
        txHash: mockTxHash,
        gasPrice: gasPrice.toString(),
        gasLimit: '21000',
        nonce: Number(nonce),
      };
    } catch (error) {
      // Fallback if RPC fails
      const mockTxHash = '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join('');
      return {
        txHash: mockTxHash,
        gasPrice: '1000000000',
        gasLimit: '21000',
        nonce: 0,
      };
    }
  }

  const account = web3.eth.accounts.privateKeyToAccount(privateKey);
  const nonce = await web3.eth.getTransactionCount(account.address);
  const gasPrice = await web3.eth.getGasPrice();

  const tx = {
    from: account.address,
    to: account.address,
    value: '0',
    data: '0x' + documentHash,
    gas: BigInt(21000),
    gasPrice: gasPrice,
    nonce: nonce,
    chainId: SEPOLIA_CHAIN_ID,
  };

  const signedTx = await web3.eth.accounts.signTransaction(tx, privateKey);

  if (!signedTx.rawTransaction) {
    throw new Error('Failed to sign transaction');
  }

  const receipt = await web3.eth.sendSignedTransaction(signedTx.rawTransaction);

  return {
    txHash: receipt.transactionHash as string,
    gasPrice: gasPrice.toString(),
    gasLimit: '21000',
    nonce: Number(nonce),
  };
}

export async function getTransactionStatus(txHash: string): Promise<{
  status: 'pending' | 'confirmed' | 'failed';
  blockNumber: number | null;
  blockHash: string | null;
  gasUsed: string | null;
  confirmations: number;
}> {
  const web3 = getWeb3();

  const receipt = await web3.eth.getTransactionReceipt(txHash);

  if (!receipt) {
    return {
      status: 'pending',
      blockNumber: null,
      blockHash: null,
      gasUsed: null,
      confirmations: 0,
    };
  }

  const currentBlock = await web3.eth.getBlockNumber();
  const confirmations = Number(currentBlock) - (receipt.blockNumber ? Number(receipt.blockNumber) : 0);

  const status = receipt.status ? 'confirmed' : 'failed';

  return {
    status: status as 'confirmed' | 'failed',
    blockNumber: Number(receipt.blockNumber),
    blockHash: receipt.blockHash,
    gasUsed: receipt.gasUsed.toString(),
    confirmations: confirmations,
  };
}

export async function validateAddress(address: string): Promise<boolean> {
  const web3 = getWeb3();
  return web3.utils.isAddress(address);
}

export async function getBalance(address: string): Promise<string> {
  const web3 = getWeb3();
  const balance = await web3.eth.getBalance(address);
  return web3.utils.fromWei(balance, 'ether');
}

export function isValidPrivateKey(privateKey: string): boolean {
  try {
    const web3 = getWeb3();
    const account = web3.eth.accounts.privateKeyToAccount(privateKey);
    return !!account.address;
  } catch {
    return false;
  }
}

export function getAddressFromPrivateKey(privateKey: string): string {
  const web3 = getWeb3();
  const account = web3.eth.accounts.privateKeyToAccount(privateKey);
  return account.address;
}
