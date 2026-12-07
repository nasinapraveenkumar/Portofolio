import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PortfolioPage } from "@/pages/PortfolioPage";

const AdminPage = lazy(() =>
  import("@/admin/AdminPage").then((m) => ({ default: m.AdminPage }))
);

const AdminRouteFallback = () => (
  <div className="min-h-screen flex flex-col items-center justify-center bg-[#0B0D0F] text-[#F5F5F0] gap-3">
    <div className="w-6 h-6 rounded-full border-2 border-[#C6FF4D] border-t-transparent animate-spin" />
    <p className="text-xs text-[#9299A2]">Loading Admin Console…</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PortfolioPage />} />
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<AdminRouteFallback />}>
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
