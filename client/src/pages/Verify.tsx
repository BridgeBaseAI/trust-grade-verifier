import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Loader2, Upload, CheckCircle, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { useLocation } from 'wouter';

export default function VerifyPage() {
  const [, navigate] = useLocation();
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [verificationResult, setVerificationResult] = useState<any>(null);

  const verifyMutation = trpc.documents.verifyDocument.useMutation();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setVerificationResult(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setIsProcessing(true);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const fileData = event.target?.result as ArrayBuffer;
        const bytes = new Uint8Array(fileData);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64Data = btoa(binary);

        try {
          const result = await verifyMutation.mutateAsync({
            fileName: file.name,
            fileData: base64Data,
          });

          setVerificationResult(result);
          setFile(null);
          toast.success(result.isValid ? 'Document verified!' : 'Document not found on blockchain');
        } catch (error: any) {
          toast.error(error.message || 'Verification failed');
          console.error('Verification error:', error);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsArrayBuffer(file);
    } catch (error) {
      toast.error('Failed to process file');
      setIsProcessing(false);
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

      <main className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Verify Document</h1>
          <p className="text-blue-200">
            Upload a document to verify its blockchain integrity. No authentication required.
          </p>
        </div>

        {verificationResult ? (
          <Card className={`p-8 border-2 backdrop-blur-sm ${
            verificationResult.isValid
              ? 'border-green-500/50 bg-green-900/20'
              : 'border-red-500/50 bg-red-900/20'
          }`}>
            <div className="flex items-start gap-4 mb-6">
              {verificationResult.isValid ? (
                <CheckCircle className="w-8 h-8 text-green-400 flex-shrink-0 mt-1" />
              ) : (
                <XCircle className="w-8 h-8 text-red-400 flex-shrink-0 mt-1" />
              )}
              <div>
                <h2 className={`text-2xl font-bold mb-2 ${
                  verificationResult.isValid ? 'text-green-300' : 'text-red-300'
                }`}>
                  {verificationResult.message}
                </h2>
                <p className={verificationResult.isValid ? 'text-green-200' : 'text-red-200'}>
                  {verificationResult.isValid
                    ? 'This document has been verified on the Sepolia blockchain.'
                    : 'This document could not be found on the blockchain.'}
                </p>
              </div>
            </div>

            {verificationResult.isValid && (
              <div className="space-y-4 bg-slate-800/50 p-4 rounded-lg mb-6">
                <div>
                  <label className="text-sm font-semibold text-blue-300">Document Hash</label>
                  <div className="mt-1 p-3 bg-slate-900 rounded font-mono text-xs break-all text-blue-100">
                    {verificationResult.hash}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-blue-300">Transaction Hash</label>
                  <div className="mt-1 p-3 bg-slate-900 rounded font-mono text-xs break-all text-blue-100">
                    <a
                      href={`https://sepolia.etherscan.io/tx/${verificationResult.txHash}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:text-blue-300"
                    >
                      {verificationResult.txHash}
                    </a>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-semibold text-blue-300">Anchored At</label>
                  <div className="mt-1 p-3 bg-slate-900 rounded text-sm text-blue-100">
                    {new Date(verificationResult.createdAt).toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <Button onClick={() => navigate('/')} className="flex-1" type="button">
                Back to Home
              </Button>
              <Button
                onClick={() => {
                  setVerificationResult(null);
                  setFile(null);
                }}
                variant="outline"
                className="flex-1"
                type="button"
              >
                Verify Another Document
              </Button>
            </div>
          </Card>
        ) : (
          <Card className="p-8 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-blue-200 mb-3">Select Document</label>
                <div className="relative border-2 border-dashed border-blue-800/50 rounded-lg p-8 text-center hover:border-blue-400 transition cursor-pointer">
                  <Upload className="w-12 h-12 text-blue-400/50 mx-auto mb-3" />
                  <input
                    type="file"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept="*/*"
                  />
                  {file ? (
                    <div>
                      <p className="font-semibold text-white">{file.name}</p>
                      <p className="text-sm text-blue-300">{(file.size / 1024).toFixed(2)} KB</p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-semibold text-white">Click to upload or drag and drop</p>
                      <p className="text-sm text-blue-300">Any file type supported</p>
                    </div>
                  )}
                </div>
              </div>

              <Button
                type="submit"
                disabled={!file || isProcessing}
                className="w-full bg-blue-600 hover:bg-blue-700"
                size="lg"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Verifying...
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Verify Document
                  </>
                )}
              </Button>
            </form>
          </Card>
        )}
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
