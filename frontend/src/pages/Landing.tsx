import React, { Suspense } from 'react';
import { Button } from '../components/Button';
import { Terminal, Code, Trophy, Briefcase, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { NetworkCanvas } from '../components/NetworkCanvas';
import { useGoogleLogin } from '@react-oauth/google';
import { useStore } from '../store/useStore';

const PipelineStep = React.memo(({ icon: Icon, title, desc, delay }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 50 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-100px" }}
    transition={{ duration: 0.6, delay }}
    whileHover={{ y: -10, scale: 1.02 }}
    className={`flex flex-col items-center text-center p-6 bg-dark-surface rounded-xl border border-dark-border hover:border-neon-cyan/50 transition-colors duration-300 hover:shadow-neon-cyan`}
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
          "0px 0px 0px rgba(102, 252, 241, 0)",
          "4px 0px 0px rgba(102, 252, 241, 1), -4px 0px 0px rgba(220, 20, 60, 1)",
          "0px 0px 0px rgba(102, 252, 241, 0)"
        ],
        x: [0, -2, 2, -1, 0]
      }}
      transition={{ duration: 0.2 }}
    >
      {text}
    </motion.span>
  );
}

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-6 h-6 mr-3" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);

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

  const user = useStore(state => state.user);
  const loginWithGoogle = useStore(state => state.loginWithGoogle);

  const googleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      await loginWithGoogle(tokenResponse.access_token);
      const isNewUser = useStore.getState().isNewUser;
      if (isNewUser) {
        navigate('/onboarding');
      } else {
        navigate('/dashboard');
      }
    },
    onError: () => {
      console.error('Google Login Failed');
    }
  });

  return (
    <div className="flex flex-col items-center flex-1 w-full relative overflow-x-hidden">
      <Suspense fallback={null}>
        <NetworkCanvas />
      </Suspense>

      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-neon-cyan/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-neon-purple/10 blur-[120px] rounded-full pointer-events-none" />
      
      <motion.div 
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-24 text-center z-10 w-full"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 cursor-default">
          <GlitchTitle text="Prove Your Skills." /><br/>
          <GlitchTitle text="Get Discovered." /><br/>
          <span className="glow-text-cyan text-neon-cyan"><GlitchTitle text="Get Hired." /></span>
        </motion.h1>
        
        <motion.p variants={itemVariants} className="mt-4 text-xl text-gray-400 max-w-3xl mx-auto mb-10">
          Shift from claimed skills on a resume to verified proof-of-work. Placify is the ultimate career ecosystem for ambitious developers.
        </motion.p>

        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-6 justify-center items-center mt-8">
          {!user ? (
            <>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(255,255,255,0.4)" }}
                whileTap={{ scale: 0.95 }}
                onClick={() => googleLogin()}
                className="flex items-center justify-center bg-white text-gray-900 font-bold px-8 py-4 rounded-md text-lg w-full sm:w-auto transition-all shadow-[0_0_15px_rgba(255,255,255,0.2)]"
              >
                <GoogleIcon /> Sign in with Google
              </motion.button>
              <Button variant="outline" neonColor="cyan" className="px-8 py-4 text-lg w-full sm:w-auto border-gray-600 text-gray-400 hover:text-white hover:border-white" onClick={() => navigate('/dashboard')}>
                Continue as Guest <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
            </>
          ) : (
            <Button variant="primary" className="px-8 py-4 text-lg w-full sm:w-auto shadow-[0_0_15px_rgba(102,252,241,0.3)]" onClick={() => navigate('/dashboard')}>
              Enter Dashboard <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          )}
        </motion.div>
      </motion.div>

      <div className="w-full bg-dark-bg/80 backdrop-blur-md border-t border-dark-border py-24 z-10 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.h2 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="text-3xl font-bold text-center mb-16 glow-text-purple text-neon-purple"
          >
            The Verification Pipeline
          </motion.h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            <PipelineStep icon={Terminal} title="Learn" desc="Master core concepts through interactive paths." delay={0} />
            <PipelineStep icon={Code} title="Build" desc="Develop real-world projects and push to GitHub." delay={0.2} />
            <PipelineStep icon={Trophy} title="Compete" desc="Rank up in our real-time coding arenas." delay={0.4} />
            <PipelineStep icon={Briefcase} title="Get Hired" desc="Top companies recruit directly from our verified pool." delay={0.6} />
          </div>
        </div>
      </div>
    </div>
  );
}
