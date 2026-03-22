import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';

export type LogEntry = {
    id: string;
    type: 'INFO' | 'WAITING' | 'SWAP' | 'VIOLATION';
    message: string;
    timestamp: number;
}

export default function AgentLog({ logs }: { logs: LogEntry[] }) {
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getColor = (type: string) => {
    switch(type) {
      case 'INFO': return 'text-[#00ff88]';
      case 'WAITING': return 'text-yellow-400';
      case 'SWAP': return 'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]';
      case 'VIOLATION': return 'text-[#ff3333] drop-shadow-neon-red';
      default: return 'text-gray-400';
    }
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      className="p-4 border border-[#1A1A1A] bg-[#050505] backdrop-blur-md rounded-lg h-72 flex flex-col font-mono text-xs"
    >
      <h3 className="text-gray-400 mb-4 text-sm font-bold tracking-widest uppercase border-b border-[#1A1A1A] pb-2 shrink-0">Agent Feed</h3>
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 pr-2 custom-scrollbar" suppressHydrationWarning>
        {logs.map((log) => (
          <div key={log.id} className={`${getColor(log.type)}`} suppressHydrationWarning>
            <span className="opacity-40 mr-2" suppressHydrationWarning>[{log.timestamp ? new Date(log.timestamp).toLocaleTimeString() : ''}]</span>
            <span className="font-bold mr-2 uppercase">[{log.type}]</span>
            <span>{log.message}</span>
          </div>
        ))}
        <div ref={endRef} />
      </div>
    </motion.div>
  );
}
