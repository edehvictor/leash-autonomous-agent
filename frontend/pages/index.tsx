import { useEffect, useState } from 'react';
import Head from 'next/head';
import PolicyForm from '@/components/PolicyForm';
import LeashStatus from '@/components/LeashStatus';
import AgentLog, { LogEntry } from '@/components/AgentLog';
import ViolationFlash from '@/components/ViolationFlash';

export default function Home() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [flash, setFlash] = useState(false);
  const [agentId, setAgentId] = useState<string>("8004-CELO-991");
  const [activeLimit, setActiveLimit] = useState<number>(0);

  useEffect(() => {
    setLogs([{ 
      id: '0', 
      type: 'INFO', 
      message: 'LEASH x402 Firewall Initialized. Awaiting directives on Celo Alfajores...', 
      timestamp: Date.now() 
    }]);

    try {
        const ws = new WebSocket('ws://localhost:3001');
        ws.onmessage = (event) => {
          const msg = JSON.parse(event.data);
          if (msg.type === 'EXECUTION_LOG') {
            if (msg.reason?.includes('Blocked') || msg.txId === 'BLOCKED') {
              triggerFlash();
              addLog({ type: 'VIOLATION', message: msg.reason });
            } else {
              addLog({ type: 'SWAP', message: `x402 Payment Executed. TxID: ${msg.txId}` });
            }
          }
        };
        return () => ws.close();
    } catch(e) {
        console.log("WS not available.");
    }
  }, []);

  const addLog = (entry: Omit<LogEntry, 'id' | 'timestamp'>) => {
    setLogs(prev => [...prev, { ...entry, id: Math.random().toString(), timestamp: Date.now() }]);
  };

  const triggerFlash = () => {
    setFlash(true);
    setTimeout(() => setFlash(false), 800);
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#e5e5e5] font-mono selection:bg-[#00ff88] selection:text-black relative">
      <Head>
        <title>LEASH | x402 Firewall</title>
      </Head>
      
      <ViolationFlash flashActive={flash} />

      {/* Persistent Top Ticker Bar */}
      <div className="w-full bg-[#1A1A1A] border-b border-[#00ff88]/30 py-1.5 px-6 text-[10px] sm:text-xs flex gap-8 overflow-hidden text-[#00ff88] tracking-widest uppercase">
        <span className="shrink-0 animate-pulse flex items-center space-x-2">
            <div className="w-2 h-2 bg-[#00ff88] rounded-full shadow-neon"></div>
            <span>System Active</span>
        </span>
        <div className="flex gap-12 whitespace-nowrap opacity-80">
           <span>cUSD/USD: 1.000 <span className="text-gray-500">(0.00%)</span></span>
           <span>CELO/USD: 0.85 <span className="text-[#00ff88]">(+2.1%)</span></span>
           <span className="opacity-40 border-l border-[#00ff88]/30 pl-8">Network: CELO ALFAJORES RPC (LATENCY: 14ms)</span>
        </div>
      </div>

      <main className="max-w-6xl mx-auto p-4 md:p-12 space-y-12">
        <header className="flex flex-col md:flex-row md:justify-between md:items-end border-b border-[#1A1A1A] pb-6 space-y-4 md:space-y-0">
           <div>
              <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white drop-shadow-[0_4px_10px_rgba(0,0,0,0.8)] inline-block relative -ml-[3px]">
                 L E A S H
                 <span className="absolute -bottom-2 right-0 w-8 h-1 bg-[#00ff88] shadow-neon"></span>
              </h1>
              <p className="text-gray-500 text-sm tracking-[0.2em] uppercase mt-4">x402 Agent Firewall & Identity</p>
           </div>
           <div className="text-right">
              <div className="text-[#00ff88] font-bold text-xs uppercase bg-[#00ff88]/5 border border-[#00ff88]/50 px-4 py-2 rounded-sm inline-block shadow-[inset_0_0_10px_rgba(0,255,136,0.1)]">
                 [ ERC-8004 ENTITY: {agentId} ]
              </div>
           </div>
        </header>

        <PolicyForm onLog={addLog} onLimitSet={setActiveLimit} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <LeashStatus agentId={agentId} activeLimit={activeLimit} />
           <AgentLog logs={logs} />
        </div>
      </main>
    </div>
  );
}
