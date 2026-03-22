import { motion, AnimatePresence } from 'framer-motion';

export default function ViolationFlash({ flashActive }: { flashActive: boolean }) {
  return (
    <AnimatePresence>
      {flashActive && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8, backgroundColor: "#ff3333" }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, repeat: 3, repeatType: "reverse" }}
          className="fixed inset-0 z-50 pointer-events-none mix-blend-overlay"
        />
      )}
    </AnimatePresence>
  );
}
