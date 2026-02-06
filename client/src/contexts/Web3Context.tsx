import React, { createContext, useContext, useEffect, useState } from 'react';
import { ethers } from 'ethers';

interface Web3ContextType {
  account: string | null;
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  chainId: number | null;
  isConnected: boolean;
  connectMetaMask: () => Promise<void>;
  connectWalletConnect: () => Promise<void>;
  disconnect: () => void;
  balance: string | null;
  isLoading: boolean;
  error: string | null;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export function Web3Provider({ children }: { children: React.ReactNode }) {
  const [account, setAccount] = useState<string | null>(null);
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const SEPOLIA_CHAIN_ID = 11155111;

  const connectMetaMask = async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (!window.ethereum) {
        throw new Error('MetaMask not installed. Please install MetaMask extension.');
      }

      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      }) as string[];

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please check your MetaMask.');
      }

      // Get current chain ID
      const chainIdHex = await window.ethereum.request({
        method: 'eth_chainId',
      }) as string;

      const currentChainId = parseInt(chainIdHex, 16);

      // Switch to Sepolia if needed
      if (currentChainId !== SEPOLIA_CHAIN_ID) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x' + SEPOLIA_CHAIN_ID.toString(16) }],
          });
        } catch (switchError: any) {
          if (switchError.code === 4902) {
            // Chain not added, add it
            await window.ethereum.request({
              method: 'wallet_addEthereumChain',
              params: [
                {
                  chainId: '0x' + SEPOLIA_CHAIN_ID.toString(16),
                  chainName: 'Sepolia',
                  rpcUrls: ['https://sepolia.infura.io/v3/'],
                  nativeCurrency: {
                    name: 'Ethereum',
                    symbol: 'ETH',
                    decimals: 18,
                  },
                  blockExplorerUrls: ['https://sepolia.etherscan.io'],
                },
              ],
            });
          } else {
            throw switchError;
          }
        }
      }

      // Initialize ethers provider
      const ethersProvider = new ethers.BrowserProvider(window.ethereum);
      
      // Get signer with error handling
      let ethersSigner: ethers.Signer;
      try {
        ethersSigner = await ethersProvider.getSigner();
      } catch (signerError) {
        console.warn('Error getting signer, using provider fallback:', signerError);
        // Continue without signer if there's an issue
        ethersSigner = null as any;
      }

      // Get balance
      let userBalance = '0';
      try {
        userBalance = await ethersProvider.getBalance(accounts[0]);
      } catch (balanceError) {
        console.warn('Error fetching balance:', balanceError);
      }

      // Update state
      setAccount(accounts[0]);
      setProvider(ethersProvider);
      setSigner(ethersSigner || null);
      setChainId(SEPOLIA_CHAIN_ID);
      setBalance(ethers.formatEther(userBalance));
      setError(null);

      localStorage.setItem('walletConnected', 'metamask');
    } catch (err: any) {
      const errorMessage = err?.message || 'Failed to connect MetaMask';
      setError(errorMessage);
      console.error('MetaMask connection error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const connectWalletConnect = async () => {
    setIsLoading(true);
    setError(null);
    try {
      setError('WalletConnect integration coming soon. Please use MetaMask for now.');
    } catch (err: any) {
      setError(err?.message || 'Failed to connect WalletConnect');
    } finally {
      setIsLoading(false);
    }
  };

  const disconnect = () => {
    setAccount(null);
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setBalance(null);
    setError(null);
    localStorage.removeItem('walletConnected');
  };

  useEffect(() => {
    const checkConnection = async () => {
      if (!window.ethereum) {
        return;
      }

      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts',
        }) as string[];

        if (accounts && accounts.length > 0) {
          try {
            const ethersProvider = new ethers.BrowserProvider(window.ethereum);
            const userBalance = await ethersProvider.getBalance(accounts[0]);
            
            let ethersSigner: ethers.Signer | null = null;
            try {
              ethersSigner = await ethersProvider.getSigner();
            } catch (signerError) {
              console.warn('Error getting signer during check:', signerError);
            }

            setAccount(accounts[0]);
            setProvider(ethersProvider);
            setSigner(ethersSigner);
            setChainId(SEPOLIA_CHAIN_ID);
            setBalance(ethers.formatEther(userBalance));
          } catch (providerErr) {
            console.error('Error initializing provider:', providerErr);
          }
        }
      } catch (err) {
        console.error('Error checking wallet connection:', err);
      }
    };

    checkConnection();

    if (window.ethereum) {
      const handleAccountsChanged = (accounts: string[]) => {
        if (!accounts || accounts.length === 0) {
          disconnect();
        } else {
          setAccount(accounts[0]);
        }
      };

      const handleChainChanged = () => {
        window.location.reload();
      };

      window.ethereum.on('accountsChanged', handleAccountsChanged);
      window.ethereum.on('chainChanged', handleChainChanged);

      return () => {
        if (window.ethereum) {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
  }, []);

  return (
    <Web3Context.Provider
      value={{
        account,
        provider,
        signer,
        chainId,
        isConnected: !!account,
        connectMetaMask,
        connectWalletConnect,
        disconnect,
        balance,
        isLoading,
        error,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
}

export function useWeb3() {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within Web3Provider');
  }
  return context;
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
