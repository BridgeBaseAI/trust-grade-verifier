import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { Shield, Lock, CheckCircle, FileText, Zap, Globe } from "lucide-react";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <nav className="border-b border-blue-800/30 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold text-white">Trust-Grade Verifier</h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <Button onClick={() => navigate("/upload")} variant="default" type="button">
                  Upload Document
                </Button>
                <Button onClick={() => navigate("/transactions")} variant="outline" type="button">
                  My Transactions
                </Button>
              </>
            ) : (
              <a href={getLoginUrl()}>
                <Button variant="default">Sign In</Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl md:text-6xl font-bold text-white mb-6 leading-tight">
            Blockchain-Powered Document Integrity
          </h2>
          <p className="text-xl text-blue-200 mb-8 max-w-2xl mx-auto">
            Create immutable, auditable proof of document existence and integrity using Sepolia blockchain anchoring.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Button onClick={() => navigate("/upload")} size="lg" className="bg-blue-600 hover:bg-blue-700" type="button">
                  Start Anchoring
                </Button>
                <Button onClick={() => navigate("/verify")} size="lg" variant="outline" type="button">
                  Verify Document
                </Button>
              </>
            ) : (
              <>
                <a href={getLoginUrl()}>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700">Sign In to Get Started</Button>
                </a>
                <Button onClick={() => navigate("/verify")} size="lg" variant="outline" type="button">
                  Verify Document (Public)
                </Button>
              </>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="p-8 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
            <Lock className="w-12 h-12 text-blue-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">SHA-256 Hashing</h3>
            <p className="text-blue-200">Cryptographic document fingerprinting ensures integrity verification.</p>
          </Card>

          <Card className="p-8 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
            <Globe className="w-12 h-12 text-blue-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Sepolia Blockchain</h3>
            <p className="text-blue-200">Immutable anchoring on Ethereum testnet for transparent verification.</p>
          </Card>

          <Card className="p-8 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
            <FileText className="w-12 h-12 text-blue-400 mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">Audit Reports</h3>
            <p className="text-blue-200">PDF reports with compliance explanations for governance purposes.</p>
          </Card>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Card className="p-8 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <Zap className="w-6 h-6 text-yellow-400" />
              How It Works
            </h3>
            <ol className="space-y-3 text-blue-200">
              <li className="flex gap-3">
                <span className="font-bold text-blue-400">1.</span>
                <span>Upload your document</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-400">2.</span>
                <span>SHA-256 hash is generated</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-400">3.</span>
                <span>Hash anchored to Sepolia blockchain</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-400">4.</span>
                <span>AI-powered compliance explanation generated</span>
              </li>
              <li className="flex gap-3">
                <span className="font-bold text-blue-400">5.</span>
                <span>PDF audit report created</span>
              </li>
            </ol>
          </Card>

          <Card className="p-8 bg-slate-800/50 border-blue-800/30 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-400" />
              Verification
            </h3>
            <p className="text-blue-200 mb-4">
              Anyone can verify document integrity without authentication:
            </p>
            <ul className="space-y-2 text-blue-200">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                Public verification page
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                No login required
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                Instant hash comparison
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-400 rounded-full"></span>
                Blockchain proof display
              </li>
            </ul>
          </Card>
        </div>

        <div className="text-center">
          <Card className="p-8 bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-blue-500/50 backdrop-blur-sm">
            <h3 className="text-2xl font-bold text-white mb-4">Ready to Anchor Your Documents?</h3>
            <p className="text-blue-200 mb-6 max-w-xl mx-auto">
              Start creating immutable audit trails for your documents. Perfect for governance, compliance, and audit purposes.
            </p>
            {isAuthenticated ? (
              <Button onClick={() => navigate("/upload")} size="lg" className="bg-blue-600 hover:bg-blue-700" type="button">
                Upload Your First Document
              </Button>
            ) : (
              <a href={getLoginUrl()}>
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">Sign In to Start</Button>
              </a>
            )}
          </Card>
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
