import { Footer, MobileBottomNav, Sidebar, TopMenu } from "@/components";

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-white flex flex-col">
      <TopMenu />
      <Sidebar />

      <div className="flex-1 max-w-7xl w-full mx-auto px-0 sm:px-6 pb-20 sm:pb-6">
        {children}
      </div>

      <Footer />
      <MobileBottomNav />
    </main>
  );
}