import { useState } from 'react';
import { motion } from 'framer-motion';
import { createWalletClient, custom } from 'viem';
import { celoAlfajores } from 'viem/chains';

export default function PolicyForm({ onLog, onLimitSet }: { onLog: (e: any) => void, onLimitSet: (l: number) => void }) {
  const [instruction, setInstruction] = useState('');
  const [parsed, setParsed] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleParse = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:3001/api/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ instruction })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      
      setParsed(data);
      onLog({ type: 'INFO', message: `Parsed NLP. Scoped to ${data.maxAmountCUSD} cUSD.`});
    } catch (e: any) {
      onLog({ type: 'VIOLATION', message: `Parse Error: ${e.message}` });
    }
    setLoading(false);
  };

  const handleSignAndCreate = async () => {
     if (!parsed) return;
     if (typeof window === 'undefined' || !window.ethereum) {
         onLog({ type: 'VIOLATION', message: 'MetaMask provider not deeply injected. Environment invalid.' });
         return;
     }

     try {
       onLog({ type: 'WAITING', message: 'Requesting x402 policy signature from human...' });
       
       const walletClient = createWalletClient({ chain: celoAlfajores, transport: custom(window.ethereum as any) });
       const [account] = await walletClient.requestAddresses();
       
       // Mock signature for demo
       const signature = await walletClient.signMessage({
         account,
         message: `Authorize ${parsed.maxAmountCUSD} cUSD for Agent ${parsed.allowedERC8004Agents?.[0] || 'ANY'}`
       });

       onLog({ type: 'INFO', message: 'x402 Policy ACTIVATED and LOCKED into LEASH secure firewall.' });
       onLimitSet(parsed.maxAmountCUSD || 0);

       // Send the policy to the backend agent to start the simulation loop
       await fetch('http://localhost:3001/api/policy', {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify(parsed)
       });

     } catch (err: any) {
        onLog({ type: 'VIOLATION', message: `Signature rejected: ${err.message}` });
     }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="p-6 md:p-8 border border-[#1A1A1A] bg-white/5 backdrop-blur-lg rounded-xl grid grid-cols-1 md:grid-cols-2 gap-8 shadow-2xl"
    >
      <div className="flex flex-col space-y-6">
        <div>
           <h2 className="text-[#00ff88] font-black text-xl tracking-widest uppercase drop-shadow-neon mb-1">Define Security Policy</h2>
           <p className="text-gray-500 text-xs">Set stablecoin spending limits & identity rules for your agent.</p>
        </div>
        <textarea
          className="w-full h-32 md:h-40 bg-[#050505] text-[#e5e5e5] border border-[#1A1A1A] p-4 rounded-lg focus:outline-none focus:border-[#00ff88] focus:shadow-[0_0_15px_rgba(0,255,136,0.3)] transition-all resize-none placeholder-gray-700 text-sm leading-relaxed"
          placeholder="e.g. Limit agent to 50 cUSD per transaction, and only pay verified Self ID humans."
          value={instruction}
          onChange={(e) => setInstruction(e.target.value)}
        />
        <button 
          onClick={handleParse}
          disabled={loading || !instruction}
          className="bg-transparent border border-[#00ff88] text-[#00ff88] py-3 px-6 hover:bg-[#00ff88] hover:text-black hover:shadow-neon transition-all font-bold tracking-[0.2em] uppercase disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#00ff88] disabled:hover:shadow-none rounded"
        >
          {loading ? 'Compiling NLP...' : 'Parse Directive'}
        </button>
      </div>

      <div className="flex flex-col space-y-6 border-t md:border-t-0 md:border-l border-[#1A1A1A] pt-6 md:pt-0 md:pl-8">
        <div>
           <h2 className="text-gray-400 font-bold text-lg tracking-widest uppercase mb-1">Preview Vector</h2>
           <p className="text-gray-600 text-[10px] uppercase">Strict x402 parameters extracted from Gemini</p>
        </div>
        
        <div className="flex-1 bg-[#050505] border border-[#1A1A1A] p-4 rounded-lg text-xs overflow-y-auto font-mono">
          {parsed ? (
            <motion.pre 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                className="text-cyan-400 whitespace-pre-wrap"
            >
                {JSON.stringify(parsed, null, 2)}
            </motion.pre>
          ) : (
            <div className="h-full flex items-center justify-center opacity-30 animate-pulse text-gray-500 text-sm">
                [ Awaiting Vector ]
            </div>
          )}
        </div>
        <button 
          onClick={handleSignAndCreate}
          disabled={!parsed}
          className="bg-[#00ff88] text-black border border-[#00ff88] py-3 px-6 hover:bg-black hover:text-[#00ff88] hover:shadow-neon transition-all font-bold tracking-[0.2em] uppercase disabled:opacity-20 disabled:pointer-events-none rounded"
        >
          Sign via MetaMask
        </button>
      </div>
    </motion.div>
  );
}
