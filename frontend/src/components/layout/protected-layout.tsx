import { Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Header } from './header/header';
import { MobileBottomNav } from './mobile-bottom-nav';
import { Breadcrumbs } from './breadcrumbs/breadcrumbs';
import { StudyRoomBackdrop, StudyRoomFloor } from '../common/study-room-scene';
import { cn } from '../../utils/cn';

export function ProtectedLayout() {
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [location.pathname]);

  const isImmersiveRoute =
    location.pathname.startsWith('/today') || location.pathname.startsWith('/learn');

  return (
    <div className="relative min-h-screen bg-background flex flex-col">
      <StudyRoomBackdrop />
      <Header />
      <main
        className={cn(
          'relative z-10 flex-1 w-full transition-all duration-200 pt-6 pb-8 md:pt-8 md:pb-6',
          isImmersiveRoute ? 'container-custom-wide' : 'container-custom'
        )}
      >
        <Breadcrumbs />
        <Outlet />
      </main>
      <StudyRoomFloor />
      <MobileBottomNav />
    </div>
  );
}
