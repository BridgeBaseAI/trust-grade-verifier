import { getWeb3, validateAddress, getBalance, getAddressFromPrivateKey } from './blockchain';

export async function validateWallet(privateKeyOrAddress: string): Promise<{
  isValid: boolean;
  address?: string;
  balance?: string;
  error?: string;
}> {
  try {
    const web3 = getWeb3();

    if (privateKeyOrAddress.startsWith('0x') && privateKeyOrAddress.length === 66) {
      const address = getAddressFromPrivateKey(privateKeyOrAddress);
      const balance = await getBalance(address);
      return {
        isValid: true,
        address: address,
        balance: balance,
      };
    }

    const isValidAddress = await validateAddress(privateKeyOrAddress);
    if (isValidAddress) {
      const balance = await getBalance(privateKeyOrAddress);
      return {
        isValid: true,
        address: privateKeyOrAddress,
        balance: balance,
      };
    }

    return {
      isValid: false,
      error: 'Invalid private key or address format',
    };
  } catch (error) {
    return {
      isValid: false,
      error: error instanceof Error ? error.message : 'Validation failed',
    };
  }
}

export async function getWalletInfo(address: string): Promise<{
  address: string;
  balance: string;
  network: string;
}> {
  const balance = await getBalance(address);
  return {
    address: address,
    balance: balance,
    network: 'Sepolia',
  };
}

export function formatPrivateKey(key: string): string {
  if (!key.startsWith('0x')) {
    return '0x' + key;
  }
  return key;
}

export function maskPrivateKey(key: string): string {
  if (key.length <= 8) {
    return '****';
  }
  return key.substring(0, 4) + '****' + key.substring(key.length - 4);
}
