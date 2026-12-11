import {
  Footer,
  InstallAppBanner,
  MobileBottomNav,
  Sidebar,
  TopMenu,
} from "@/components";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      <TopMenu />
      <Sidebar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-0 sm:px-6 pb-[calc(5.25rem+env(safe-area-inset-bottom))] sm:pb-6">
        <InstallAppBanner />
        {children}
      </div>

      <Footer />
      <MobileBottomNav />
    </main>
  );
}
