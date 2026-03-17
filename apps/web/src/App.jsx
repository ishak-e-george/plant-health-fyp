import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import DashboardPage from "./pages/DashboardPage";
import PlantsPage from "./pages/PlantsPage";
import PlantDetailsPage from "./pages/PlantDetailsPage";
import DiagnosisPage from "./pages/DiagnosisPage";
import SensorsPage from "./pages/SensorsPage";
import PestControlPage from "./pages/PestControlPage";

const FarmViewPage = lazy(() => import("./pages/FarmViewPage"));
const SensorViewPage = lazy(() => import("./pages/SensorViewPage"));

function RouteLoader() {
  return <div className="panel page-panel loading-panel">Loading 3D view...</div>;
}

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
        <Route path="/pest-control" element={<PestControlPage />} />
        <Route
          path="/farm-view"
          element={
            <Suspense fallback={<RouteLoader />}>
              <FarmViewPage />
            </Suspense>
          }
        />
        <Route
          path="/sensor-view"
          element={
            <Suspense fallback={<RouteLoader />}>
              <SensorViewPage />
            </Suspense>
          }
        />
      </Route>
    </Routes>
  );
}
