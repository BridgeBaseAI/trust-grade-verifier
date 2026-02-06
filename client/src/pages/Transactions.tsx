import { useAuth } from '@/_core/hooks/useAuth';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, ExternalLink, Copy, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useLocation } from 'wouter';
import { toast } from 'sonner';

export default function TransactionsPage() {
  const { user, loading: authLoading } = useAuth();
  const [, navigate] = useLocation();

  const documentsQuery = trpc.documents.getDocuments.useQuery(undefined, {
    enabled: !!user,
  });

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 max-w-md">
          <h2 className="text-xl font-semibold mb-4">Authentication Required</h2>
          <p className="text-gray-600 mb-6">Please log in to view your transaction history.</p>
          <Button onClick={() => navigate('/')} className="w-full" type="button">
            Return to Home
          </Button>
        </Card>
      </div>
    );
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-600 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      default:
        return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-50 border-green-200';
      case 'pending':
        return 'bg-yellow-50 border-yellow-200';
      case 'failed':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Transaction History</h1>
          <p className="text-gray-600">View all your anchored documents and blockchain transactions.</p>
        </div>

        {documentsQuery.isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : !documentsQuery.data ? (
          <Card className="p-12 text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">No Documents Yet</h2>
            <p className="text-gray-600 mb-6">You haven't anchored any documents yet.</p>
            <Button onClick={() => navigate('/upload')} type="button">
              Upload Your First Document
            </Button>
          </Card>
        ) : (
          <div className="space-y-4">
            {Array.isArray(documentsQuery.data) && documentsQuery.data.map((doc: any) => (
              <Card key={doc.id} className={`p-6 border-2 ${getStatusColor(doc.status)}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      {getStatusIcon(doc.status)}
                      <h3 className="text-lg font-semibold text-gray-900">{doc.fileName}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="text-xs font-semibold text-gray-600 uppercase">Document Hash</label>
                        <div className="flex items-center gap-2 mt-1">
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded flex-1 break-all">
                            {doc.fileHash.substring(0, 32)}...
                          </code>
                          <button
                            onClick={() => copyToClipboard(doc.fileHash)}
                            className="p-1 hover:bg-gray-200 rounded transition"
                            type="button"
                          >
                            <Copy className="w-4 h-4 text-gray-600" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="text-xs font-semibold text-gray-600 uppercase">Status</label>
                        <div className="mt-1 text-sm font-semibold capitalize">
                          <span className={`px-3 py-1 rounded-full ${
                            doc.status === 'confirmed'
                              ? 'bg-green-200 text-green-900'
                              : doc.status === 'pending'
                              ? 'bg-yellow-200 text-yellow-900'
                              : 'bg-red-200 text-red-900'
                          }`}>
                            {doc.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    {doc.txHash && (
                      <div className="mb-4">
                        <label className="text-xs font-semibold text-gray-600 uppercase">Transaction Hash</label>
                        <div className="flex items-center gap-2 mt-1">
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded flex-1 break-all">
                            {doc.txHash.substring(0, 32)}...
                          </code>
                          <button
                            onClick={() => copyToClipboard(doc.txHash)}
                            className="p-1 hover:bg-gray-200 rounded transition"
                            type="button"
                          >
                            <Copy className="w-4 h-4 text-gray-600" />
                          </button>
                          <a
                            href={`https://sepolia.etherscan.io/tx/${doc.txHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1 hover:bg-gray-200 rounded transition"
                          >
                            <ExternalLink className="w-4 h-4 text-blue-600" />
                          </a>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                      <div>
                        <span className="text-gray-600">File Size</span>
                        <p className="font-semibold text-gray-900">{(doc.fileSize / 1024).toFixed(2)} KB</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Block Number</span>
                        <p className="font-semibold text-gray-900">{doc.blockNumber || 'Pending'}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Gas Used</span>
                        <p className="font-semibold text-gray-900">{doc.gasUsed || '-'}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Anchored</span>
                        <p className="font-semibold text-gray-900">{new Date(doc.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    {doc.auditReportUrl && (
                      <a
                        href={doc.auditReportUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold text-center transition"
                      >
                        Audit Report
                      </a>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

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
