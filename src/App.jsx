import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { PortfolioPage } from "@/pages/PortfolioPage";
import { AdminPage } from "@/admin/AdminPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<PortfolioPage />} />
        <Route path="/admin/*" element={<AdminPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
