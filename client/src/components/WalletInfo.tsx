import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Wallet, Copy, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

interface WalletInfoProps {
  onAddressChange?: (address: string) => void;
}

export default function WalletInfo({ onAddressChange }: WalletInfoProps) {
  const [walletInput, setWalletInput] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const [walletData, setWalletData] = useState<any>(null);
  const [error, setError] = useState('');

  const validateMutation = trpc.wallet.validate.useQuery(
    { key: walletInput },
    { enabled: false }
  );

  const handleValidate = async () => {
    if (!walletInput.trim()) {
      setError('Please enter a private key or address');
      return;
    }

    setIsValidating(true);
    setError('');

    try {
      const result = await validateMutation.refetch();
      if (result.data?.address) {
        setWalletData(result.data);
        if (onAddressChange) {
          onAddressChange(result.data.address);
        }
        toast.success('Wallet validated successfully');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to validate wallet');
      toast.error('Wallet validation failed');
    } finally {
      setIsValidating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <Card className="p-6 bg-slate-50 border-slate-200">
      <div className="flex items-center gap-2 mb-4">
        <Wallet className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-semibold text-gray-900">Wallet Information</h3>
      </div>

      {!walletData ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Sepolia Private Key or Address
            </label>
            <Input
              type="password"
              value={walletInput}
              onChange={(e) => {
                setWalletInput(e.target.value);
                setError('');
              }}
              placeholder="0x..."
              className="font-mono text-sm"
            />
            <p className="text-xs text-gray-600 mt-2">
              Enter your Sepolia testnet private key (0x...) or wallet address
            </p>
          </div>

          {error && (
            <div className="flex gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          <Button
            onClick={handleValidate}
            disabled={!walletInput || isValidating}
            className="w-full"
          >
            {isValidating ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Validating...
              </>
            ) : (
              'Validate Wallet'
            )}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-4 bg-white rounded-lg border border-green-200">
            <div className="mb-3">
              <label className="text-xs font-semibold text-gray-600 uppercase">Wallet Address</label>
              <div className="flex items-center gap-2 mt-1">
                <code className="text-sm bg-gray-100 px-3 py-2 rounded flex-1 break-all font-mono">
                  {walletData.address}
                </code>
                <button
                  onClick={() => copyToClipboard(walletData.address)}
                  className="p-2 hover:bg-gray-200 rounded transition"
                  type="button"
                >
                  <Copy className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600 uppercase">Balance (ETH)</label>
              <div className="mt-1 text-2xl font-bold text-green-600">
                {parseFloat(walletData.balance).toFixed(4)} ETH
              </div>
            </div>
          </div>

          <Button
            onClick={() => {
              setWalletData(null);
              setWalletInput('');
              setError('');
            }}
            variant="outline"
            className="w-full"
            type="button"
          >
            Use Different Wallet
          </Button>
        </div>
      )}
    </Card>
  );
}
