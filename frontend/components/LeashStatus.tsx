import { motion } from 'framer-motion';

export default function LeashStatus({ agentId, activeLimit }: { agentId: string, activeLimit: number }) {
  return (
    <div className="p-6 border border-[#1A1A1A] bg-white/5 backdrop-blur-lg rounded-xl flex flex-col justify-between">
      <div>
        <h2 className="text-[#00ff88] font-black text-xl tracking-widest uppercase drop-shadow-neon mb-1">Agent Identity</h2>
        <p className="text-gray-500 text-xs mb-6">ERC-8004 Self-Custody Registry</p>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center border-b border-[#1A1A1A] pb-2">
            <span className="text-gray-400 text-sm uppercase">Agent ID</span>
            <span className="font-mono text-[#00ff88]">{agentId}</span>
          </div>
          <div className="flex justify-between items-center border-b border-[#1A1A1A] pb-2">
            <span className="text-gray-400 text-sm uppercase">Active x402 Limit</span>
            <span className="font-mono text-white">{activeLimit} cUSD</span>
          </div>
          <div className="flex justify-between items-center border-b border-[#1A1A1A] pb-2">
            <span className="text-gray-400 text-sm uppercase">Self ID Requirement</span>
            <span className="font-mono text-[#00ff88]">ENFORCED</span>
          </div>
        </div>
      </div>
      
      <div className="mt-8 pt-4 border-t border-[#1A1A1A]">
        <div className="flex items-center space-x-3">
          <div className="w-3 h-3 bg-[#00ff88] rounded-full animate-pulse shadow-neon"></div>
          <span className="text-xs text-gray-400 uppercase tracking-widest">x402 Firewall Active</span>
        </div>
      </div>
    </div>
  );
}
