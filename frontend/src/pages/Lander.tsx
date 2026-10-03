import Navbar from '@/components/navbar/Navbar';
import Heads from '@/components/heading/Heads';
import Heroes from '@/components/heroes/Heroes';
import Footer from '@/components/footer/Footer';

function Lander() {
  return (
    <div className="min-h-full flex flex-col relative overflow-hidden">
      {/* Ambient gradient background */}
      <div className="fixed inset-0 -z-10 bg-background" />
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.08),transparent_50%),radial-gradient(circle_at_70%_60%,rgba(139,92,246,0.06),transparent_50%),radial-gradient(circle_at_50%_90%,rgba(168,85,247,0.04),transparent_40%)]" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] -z-10 bg-gradient-to-b from-primary/5 to-transparent rounded-full blur-3xl" />

      <Navbar />

      <div className="flex flex-col items-center pt-28 md:pt-36 justify-center md:justify-start text-center gap-y-4 flex-1 pb-16">
        <Heads />
        <Heroes />
      </div>

      <Footer />
    </div>
  );
}

export default Lander;
