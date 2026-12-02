import React, { Suspense } from 'react';
import { Button } from '../components/Button';
import { Terminal, Code, Trophy, Briefcase, ChevronRight, Building2, UserPlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { NetworkCanvas } from '../components/NetworkCanvas';
import { useStore } from '../store/useStore';

const PipelineStep = React.memo(({ icon: Icon, title, desc, delay }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: '-100px' }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ y: -10, scale: 1.02 }}
    className="flex flex-col items-center text-center p-6 bg-dark-surface rounded-xl border border-dark-border hover:border-neon-cyan/50 transition-colors duration-300 hover:shadow-neon-cyan"
  >
    <div className="w-16 h-16 rounded-full bg-dark-bg border border-neon-cyan flex items-center justify-center mb-4 shadow-neon-cyan">
      <Icon className="w-8 h-8 text-neon-cyan" />
    </div>
    <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
    <p className="text-gray-400 text-sm">{desc}</p>
  </motion.div>
));

const GlitchTitle = ({ text }: { text: string }) => {
  return (
    <motion.span
      className="inline-block relative"
      whileHover={{
        textShadow: [
          '0px 0px 0px rgba(102, 252, 241, 0)',
          '4px 0px 0px rgba(102, 252, 241, 1), -4px 0px 0px rgba(220, 20, 60, 1)',
          '0px 0px 0px rgba(102, 252, 241, 0)'
        ],
        x: [0, -2, 2, -1, 0]
      }}
      transition={{ duration: 0.2 }}
    >
      {text}
    </motion.span>
  );
};

export default function Landing() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8 } }
  };

  const user = useStore((state) => state.user);
  const loginDemo = useStore((state) => state.loginDemo);
  const setAuthModalOpen = useStore((state) => state.setAuthModalOpen);

  const handleGuestStudent = async () => {
    await loginDemo('student');
    navigate('/dashboard');
  };

  const handleHRPortal = async () => {
    if (user?.role !== 'recruiter') {
      await loginDemo('recruiter');
    }
    navigate('/recruiter');
  };

  return (
    <div className="flex flex-col items-center flex-1 w-full relative overflow-x-hidden">
      <Suspense fallback={null}>
        <NetworkCanvas />
      </Suspense>

      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-neon-cyan/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-neon-purple/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20 text-center z-10 w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.div variants={itemVariants} className="inline-block px-4 py-1.5 rounded-full bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan text-xs font-mono uppercase tracking-widest mb-6">
          India’s Automated Proof-of-Work Ranklist & Hiring Hub
        </motion.div>

        <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 cursor-default">
          <GlitchTitle text="Sign Up Once." />
          <br />
          <GlitchTitle text="Rank Across India." />
          <br />
          <span className="glow-text-cyan text-neon-cyan">
            <GlitchTitle text="Get Hired Directly." />
          </span>
        </motion.h1>

        <motion.p variants={itemVariants} className="mt-4 text-xl text-gray-400 max-w-3xl mx-auto mb-10">
          Stop wasting all day filling repetitive job applications. Placify automatically syncs your GitHub, LeetCode, Codeforces, and LinkedIn PDF into one verified India Ranklist so top HRs recruit you directly.
        </motion.p>

        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center items-center mt-8">
          {!user ? (
            <>
              <Button
                variant="primary"
                neonColor="cyan"
                className="px-8 py-4 text-base w-full sm:w-auto font-bold shadow-[0_0_20px_rgba(102,252,241,0.3)]"
                onClick={() => setAuthModalOpen(true)}
              >
                <UserPlus className="w-5 h-5 mr-2" /> Sign Up / Login Once
              </Button>
              <Button
                variant="outline"
                neonColor="cyan"
                className="px-7 py-4 text-base w-full sm:w-auto"
                onClick={handleGuestStudent}
              >
                Explore Student Demo <ChevronRight className="w-5 h-5 ml-1" />
              </Button>
              <Button
                variant="outline"
                neonColor="purple"
                className="px-7 py-4 text-base w-full sm:w-auto"
                onClick={handleHRPortal}
              >
                <Building2 className="w-5 h-5 mr-2" /> Hire as HR / Recruiter
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="primary"
                className="px-8 py-4 text-lg w-full sm:w-auto shadow-[0_0_15px_rgba(102,252,241,0.3)]"
                onClick={() => navigate(user.role === 'recruiter' ? '/recruiter' : '/dashboard')}
              >
                Enter {user.role === 'recruiter' ? 'HR Portal' : 'Dashboard'} <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
              <Button
                variant="outline"
                neonColor="purple"
                className="px-8 py-4 text-lg w-full sm:w-auto"
                onClick={() => navigate('/rankings')}
              >
                View India Ranklist
              </Button>
            </>
          )}
        </motion.div>
      </motion.div>

      <div className="w-full bg-dark-bg/80 backdrop-blur-md border-t border-dark-border py-24 z-10 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-center mb-16 glow-text-purple text-neon-purple"
          >
            Zero-Effort Hiring Pipeline
          </motion.h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <PipelineStep icon={Terminal} title="1. Sync Once" desc="Connect GitHub, LeetCode, Codeforces & LinkedIn PDF once." delay={0} />
            <PipelineStep icon={Code} title="2. Verify Work" desc="Real commits, repo stars, and DSA solves replace resume fluff." delay={0.15} />
            <PipelineStep icon={Trophy} title="3. India Ranklist" desc="Get ranked across India by domain, batch year, and city." delay={0.3} />
            <PipelineStep icon={Briefcase} title="4. Direct Hiring" desc="Auto-apply in 1 click and receive direct HR interview invites." delay={0.45} />
          </div>
        </div>
      </div>
    </div>
  );
}
