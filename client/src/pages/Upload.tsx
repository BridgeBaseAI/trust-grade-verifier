import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { useWeb3 } from '@/contexts/Web3Context';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import MetaMaskConnect from '@/components/MetaMaskConnect';
import { Upload, FileText, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function UploadPage() {
  const [, navigate] = useLocation();
  const { account, isConnected } = useWeb3();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.documents.uploadAndAnchor.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast.error('File size must be less than 50MB');
        return;
      }
      setSelectedFile(file);
      setUploadResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !account) {
      toast.error('Please select a file and connect your wallet');
      return;
    }

    setIsUploading(true);
    try {
      const fileData = await selectedFile.arrayBuffer();
      const bytes = new Uint8Array(fileData);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64Data = btoa(binary);

      const result = await uploadMutation.mutateAsync({
        fileName: selectedFile.name,
        fileData: base64Data,
        walletAddress: account,
      });

      setUploadResult(result);
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      toast.success('Document anchored successfully!');
    } catch (error: any) {
      toast.error(error.message || 'Upload failed');
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <nav className="border-b border-blue-800/30 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <button
            onClick={() => navigate('/')}
            className="text-blue-400 hover:text-blue-300 transition text-sm font-medium"
            type="button"
          >
            ← Back to Home
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Upload & Anchor Document</h1>
          <p className="text-blue-200">
            Select a document to anchor to Sepolia blockchain with immutable proof
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Card className="p-8 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
              <div className="flex items-center gap-2 mb-6">
                <FileText className="w-6 h-6 text-blue-400" />
                <h2 className="text-2xl font-bold text-white">Select Document</h2>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-blue-400/50 rounded-lg p-12 text-center cursor-pointer hover:border-blue-400 transition bg-blue-500/5"
              >
                <Upload className="w-12 h-12 text-blue-400 mx-auto mb-4" />
                <p className="text-white font-semibold mb-2">
                  {selectedFile ? selectedFile.name : 'Click to select a file'}
                </p>
                <p className="text-blue-300 text-sm">or drag and drop</p>
                <p className="text-blue-400/60 text-xs mt-2">Max 50MB</p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileSelect}
                className="hidden"
              />

              {selectedFile && (
                <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white font-medium">{selectedFile.name}</p>
                      <p className="text-blue-300 text-sm">
                        {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                    <Button
                      onClick={() => {
                        setSelectedFile(null);
                        if (fileInputRef.current) {
                          fileInputRef.current.value = '';
                        }
                      }}
                      variant="outline"
                      size="sm"
                      type="button"
                    >
                      Change
                    </Button>
                  </div>
                </div>
              )}

              {!uploadResult && isConnected && (
                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || isUploading}
                  className="w-full mt-6 bg-blue-600 hover:bg-blue-700"
                  size="lg"
                  type="button"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Anchoring to Blockchain...
                    </>
                  ) : (
                    'Anchor Document'
                  )}
                </Button>
              )}
            </Card>

            {uploadResult && (
              <Card className="p-8 bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/50 backdrop-blur-sm">
                <div className="flex items-start gap-4">
                  <CheckCircle className="w-8 h-8 text-green-400 flex-shrink-0 mt-1" />
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-white mb-4">Document Anchored Successfully!</h3>

                    <div className="space-y-3 mb-6">
                      <div>
                        <label className="text-xs font-semibold text-gray-400 uppercase">Document Hash</label>
                        <code className="text-sm bg-slate-900/50 px-3 py-2 rounded block mt-1 text-green-300 break-all font-mono">
                          {uploadResult.fileHash}
                        </code>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-gray-400 uppercase">Transaction Hash</label>
                        <a
                          href={`https://sepolia.etherscan.io/tx/${uploadResult.txHash}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm bg-slate-900/50 px-3 py-2 rounded block mt-1 text-blue-300 hover:text-blue-200 break-all font-mono"
                        >
                          {uploadResult.txHash}
                        </a>
                      </div>

                      {uploadResult.auditReportUrl && (
                        <div>
                          <label className="text-xs font-semibold text-gray-400 uppercase">Audit Report</label>
                          <a
                            href={uploadResult.auditReportUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm bg-slate-900/50 px-3 py-2 rounded block mt-1 text-blue-300 hover:text-blue-200"
                          >
                            Download PDF Report
                          </a>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <Button
                        onClick={() => navigate('/transactions')}
                        className="bg-green-600 hover:bg-green-700"
                        type="button"
                      >
                        View Transactions
                      </Button>
                      <Button
                        onClick={() => {
                          setUploadResult(null);
                          setSelectedFile(null);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = '';
                          }
                        }}
                        variant="outline"
                        type="button"
                      >
                        Upload Another
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>

          <div>
            <MetaMaskConnect />

            <Card className="mt-6 p-6 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
              <h3 className="text-lg font-bold text-white mb-4">Getting Started</h3>
              <ol className="space-y-3 text-blue-200 text-sm">
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400 flex-shrink-0">1.</span>
                  <span>Connect your MetaMask wallet</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400 flex-shrink-0">2.</span>
                  <span>Get Sepolia ETH from faucet</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400 flex-shrink-0">3.</span>
                  <span>Select a document to anchor</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400 flex-shrink-0">4.</span>
                  <span>Approve transaction in MetaMask</span>
                </li>
                <li className="flex gap-3">
                  <span className="font-bold text-blue-400 flex-shrink-0">5.</span>
                  <span>Get immutable proof on blockchain</span>
                </li>
              </ol>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t border-blue-800/30 bg-slate-900/50 backdrop-blur-sm mt-20 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center text-blue-300 text-sm">
            <p>Trust-Grade Verifier - Blockchain-Powered Document Integrity</p>
            <p className="mt-2">Sepolia Testnet - Powered by Web3 and AI</p>
            <p className="mt-4 text-xs text-blue-400">
              Made by <a href="https://x.com/BridgeBaseAI" target="_blank" rel="noopener noreferrer" className="hover:text-blue-300 font-semibold">BridgeBaseAI</a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
