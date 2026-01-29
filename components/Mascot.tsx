import React from 'react';
import { motion } from 'framer-motion';

interface MascotProps {
  state: 'idle' | 'happy' | 'sad' | 'thinking' | 'speaking';
}

export const Mascot: React.FC<MascotProps> = ({ state }) => {
  // Eye animation variants
  const eyeVariants = {
    idle: { scaleY: [1, 1, 0.1, 1], transition: { repeat: Infinity, duration: 3, times: [0, 0.9, 0.95, 1] } },
    happy: { scaleY: 1, scaleX: 1.2, height: 8, borderRadius: "50%" }, // Happy eyes
    sad: { rotate: 20 },
    thinking: { scale: [1, 1.1, 1], transition: { repeat: Infinity, duration: 1 } },
    speaking: { scaleY: [1, 1, 0.1, 1], transition: { repeat: Infinity, duration: 3 } }
  };

  // Body animation based on state
  const bodyVariants = {
    idle: { y: [0, -5, 0], rotate: [0, 1, -1, 0], transition: { repeat: Infinity, duration: 4, ease: "easeInOut" } },
    happy: { y: [0, -20, 0], rotate: [0, -5, 5, 0], transition: { repeat: Infinity, duration: 0.5 } },
    sad: { x: [0, -5, 5, 0], y: 10, transition: { repeat: Infinity, duration: 1 } },
    thinking: { rotate: [0, 5, -5, 0], transition: { repeat: Infinity, duration: 2 } },
    speaking: { y: [0, -2, 0], transition: { repeat: Infinity, duration: 0.2 } }
  };

  return (
    <div className="relative w-32 h-32 md:w-40 md:h-40 perspective-1000">
      <motion.div
        variants={bodyVariants}
        animate={state}
        className="w-full h-full relative preserve-3d"
      >
        {/* Antenna */}
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 w-2 h-8 bg-gray-400 rounded-full flex flex-col items-center justify-end">
            <motion.div 
                animate={state === 'thinking' ? { backgroundColor: ["#EF4444", "#3B82F6"], scale: [1, 1.5, 1] } : {}}
                transition={{ duration: 0.5, repeat: Infinity }}
                className="w-4 h-4 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.8)]" 
            />
        </div>

        {/* Head */}
        <div className="absolute top-0 w-full h-24 bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl shadow-[0_10px_20px_rgba(0,0,0,0.2)] border-b-8 border-blue-800 flex items-center justify-center overflow-hidden">
            {/* Screen Face */}
            <div className="w-[85%] h-[75%] bg-gray-900 rounded-2xl flex items-center justify-center gap-4 relative shadow-inner border-2 border-gray-700">
                {/* Eyes */}
                <motion.div variants={eyeVariants} animate={state} className="w-6 h-8 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]" />
                <motion.div variants={eyeVariants} animate={state} className="w-6 h-8 bg-cyan-400 rounded-full shadow-[0_0_10px_#22d3ee]" />
                
                {/* Mouth (only visible when happy or speaking) */}
                {(state === 'happy' || state === 'speaking') && (
                    <motion.div 
                        initial={{ height: 0 }}
                        animate={{ height: state === 'speaking' ? [5, 15, 5] : 10 }}
                        transition={state === 'speaking' ? { repeat: Infinity, duration: 0.3 } : {}}
                        className="absolute bottom-3 w-8 bg-cyan-400 rounded-full opacity-80"
                    />
                )}
            </div>
        </div>

        {/* Body (simplified for CSS) */}
        <div className="absolute top-20 left-1/2 -translate-x-1/2 w-20 h-16 bg-gray-300 rounded-b-3xl -z-10 shadow-lg border-b-4 border-gray-400"></div>
        
        {/* Arms */}
        <motion.div 
            animate={state === 'happy' ? { rotate: -140 } : { rotate: 0 }}
            className="absolute top-24 -left-4 w-6 h-16 bg-blue-500 rounded-full origin-top-right border-r-2 border-blue-700" 
        />
        <motion.div 
             animate={state === 'happy' ? { rotate: 140 } : { rotate: 0 }}
            className="absolute top-24 -right-4 w-6 h-16 bg-blue-500 rounded-full origin-top-left border-l-2 border-blue-700" 
        />
      </motion.div>
      
      {/* Shadow */}
      <motion.div 
        animate={state === 'happy' ? { scale: 0.5, opacity: 0.2 } : { scale: 1, opacity: 0.5 }}
        className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-24 h-4 bg-black rounded-[100%] blur-md -z-20"
      />
    </div>
  );
};