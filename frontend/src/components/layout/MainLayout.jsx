import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import MobileQuickActionBar from './MobileQuickActionBar';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8F4ED] text-[#1C1917]">
      <Navbar />
      <main className="grow">
        <Outlet />
      </main>
      <Footer />
      <MobileQuickActionBar />
    </div>
  );
}
