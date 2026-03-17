import { NavLink, Outlet } from "react-router-dom";
import {
  DashboardIcon,
  DiagnosisIcon,
  FarmViewIcon,
  PestIcon,
  PlantIcon,
  SensorIcon,
  SensorViewIcon
} from "./Icons";

const navItems = [
  { to: "/dashboard", label: "Dashboard", IconComponent: DashboardIcon },
  { to: "/plants", label: "Plants", IconComponent: PlantIcon },
  { to: "/diagnosis", label: "Diagnosis", IconComponent: DiagnosisIcon },
  { to: "/sensors", label: "Sensors", IconComponent: SensorIcon },
  { to: "/pest-control", label: "Pest Control", IconComponent: PestIcon },
  { to: "/farm-view", label: "Farm View", IconComponent: FarmViewIcon },
  { to: "/sensor-view", label: "Sensor View", IconComponent: SensorViewIcon }
];

export default function Layout() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">PH</div>
          <div>
            <p className="brand-label">Plant Health</p>
            <h1>GrowCare</h1>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                isActive ? "nav-item nav-item-active" : "nav-item"
              }
            >
              <item.IconComponent />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <section className="sidebar-card">
          <p className="section-kicker">Built for clarity</p>
          <h2>Simple, visual, fast to understand.</h2>
          <p>
            Farmers and home gardeners should see what matters first: health,
            water, alerts, and what action to take next.
          </p>
        </section>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
