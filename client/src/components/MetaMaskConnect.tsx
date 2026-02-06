import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Wallet, LogOut, Copy, AlertCircle, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function MetaMaskConnect() {
  const {
    account,
    balance,
    isConnected,
    connectMetaMask,
    connectWalletConnect,
    disconnect,
    isLoading,
    error,
  } = useWeb3();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Address copied to clipboard');
  };

  if (isConnected && account) {
    return (
      <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50 border-green-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <h3 className="text-lg font-semibold text-gray-900">Wallet Connected</h3>
          </div>
          <Button onClick={disconnect} variant="outline" size="sm" type="button">
            <LogOut className="w-4 h-4 mr-2" />
            Disconnect
          </Button>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase">Wallet Address</label>
            <div className="flex items-center gap-2 mt-1">
              <code className="text-sm bg-white px-3 py-2 rounded flex-1 break-all font-mono border border-green-200">
                {account}
              </code>
              <button
                onClick={() => copyToClipboard(account)}
                className="p-2 hover:bg-green-100 rounded transition"
                type="button"
              >
                <Copy className="w-4 h-4 text-green-600" />
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-600 uppercase">Sepolia Balance</label>
            <div className="mt-1 text-2xl font-bold text-green-600">
              {balance ? parseFloat(balance).toFixed(4) : '0'} ETH
            </div>
            <p className="text-xs text-gray-600 mt-1">
              Get testnet ETH from{' '}
              <a
                href="https://www.sepoliafaucet.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline"
              >
                Sepolia Faucet
              </a>
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-6 bg-slate-50 border-slate-200">
      <div className="flex items-center gap-2 mb-4">
        <Wallet className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Connect Wallet</h3>
      </div>

      <p className="text-sm text-gray-600 mb-4">
        Connect your wallet to anchor documents to Sepolia testnet. You'll need some testnet ETH for gas fees.
      </p>

      {error && (
        <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg mb-4">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      <div className="space-y-3">
        <Button
          onClick={connectMetaMask}
          disabled={isLoading}
          className="w-full bg-orange-500 hover:bg-orange-600"
          type="button"
        >
          {isLoading ? 'Connecting...' : 'Connect MetaMask'}
        </Button>

        <Button
          onClick={connectWalletConnect}
          disabled={isLoading}
          variant="outline"
          className="w-full"
          type="button"
        >
          {isLoading ? 'Connecting...' : 'Connect WalletConnect'}
        </Button>
      </div>

      <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <p className="text-xs text-blue-700">
          <strong>Testnet Only:</strong> This platform uses Sepolia testnet. No real funds are used.
        </p>
      </div>
    </Card>
  );
}
