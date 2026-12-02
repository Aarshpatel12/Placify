import { motion } from 'framer-motion';
import { Users, Briefcase, MessagesSquare, GraduationCap, Coins, Globe } from 'lucide-react';
import { Button } from '../components/Button';
import { Link } from 'react-router-dom';

const GuildhallModule = ({ icon: Icon, title, desc, delay, active = false, linkTo }: any) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.5 }}
    className={`p-6 rounded-2xl border ${active ? 'bg-dark-surface border-neon-purple hover:shadow-neon-purple' : 'bg-dark-bg border-dark-border opacity-60'} transition-all flex flex-col items-start gap-4 group`}
  >
    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${active ? 'bg-neon-purple/20 text-neon-purple' : 'bg-dark-surface text-gray-500'}`}>
      <Icon className="w-6 h-6" />
    </div>
    <div className="flex-1">
      <h3 className={`text-xl font-bold mb-2 tracking-tight ${active ? 'text-white' : 'text-gray-400'}`}>{title}</h3>
      <p className="text-gray-500 text-sm mb-4 leading-relaxed">{desc}</p>
    </div>
    {active ? (
      linkTo ? (
        <Link to={linkTo} className="mt-auto w-full">
          <Button variant="outline" neonColor="purple" className="w-full">Enter</Button>
        </Link>
      ) : (
        <Button variant="outline" neonColor="purple" className="mt-auto w-full">Enter</Button>
      )
    ) : (
      <Button variant="outline" className="mt-auto w-full opacity-50 cursor-not-allowed border-gray-600 text-gray-500" disabled>
        Coming Soon
      </Button>
    )}
  </motion.div>
);

export default function Guildhall() {
  return (
    <div className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full relative">
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-neon-purple/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center relative z-10"
      >
        <h1 className="text-4xl font-black text-white mb-2 tracking-tight uppercase">The Guildhall</h1>
        <p className="text-gray-400 max-w-2xl mx-auto">Join forces with Indian developers, explore direct HR hiring threads, and access the job portal.</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
        <GuildhallModule icon={MessagesSquare} title="Discussion Forum" desc="Ask seniors, share interview loops, and connect with hiring HRs." delay={0.1} active={true} linkTo="/hub" />
        <GuildhallModule icon={Briefcase} title="Internship & Job Portal" desc="1-click auto-apply using your verified India Rank & XP." delay={0.2} active={true} linkTo="/jobs" />
        <GuildhallModule icon={Globe} title="HR Talent Command" desc="Direct hiring workspace for recruiters browsing India’s top talent." delay={0.3} active={true} linkTo="/recruiter" />
        <GuildhallModule icon={Users} title="Team Finder" desc="Find teammates for upcoming global hackathons." delay={0.4} />
        <GuildhallModule icon={GraduationCap} title="Alumni Mentorship" desc="Connect with verified seniors at FAANG companies." delay={0.5} />
        <GuildhallModule icon={Coins} title="Freelancing Quests" desc="Take on paid bounties from tech startups." delay={0.6} />
      </div>
    </div>
  );
}
