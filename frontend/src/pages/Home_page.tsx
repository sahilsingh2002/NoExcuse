import Sidebar from '@/components/sidebar/Sidebar';
import Home from '@/components/home/Home';

function Home_page() {
  return (
    <div className="h-full flex bg-background">
      <Sidebar />
      <main className="flex-1 h-screen overflow-y-auto">
        <Home />
      </main>
    </div>
  );
}

export default Home_page;