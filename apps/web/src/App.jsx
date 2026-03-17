import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import PlantsPage from "./pages/PlantsPage";
import PlantDetailsPage from "./pages/PlantDetailsPage";
import DiagnosisPage from "./pages/DiagnosisPage";
import SensorsPage from "./pages/SensorsPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/plants" element={<PlantsPage />} />
        <Route path="/plants/:plantId" element={<PlantDetailsPage />} />
        <Route path="/diagnosis" element={<DiagnosisPage />} />
        <Route path="/sensors" element={<SensorsPage />} />
      </Route>
    </Routes>
  );
}
