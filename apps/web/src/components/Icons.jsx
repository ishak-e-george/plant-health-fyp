function Icon({ children }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="ui-icon">
      {children}
    </svg>
  );
}

export function DashboardIcon() {
  return (
    <Icon>
      <path d="M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z" fill="currentColor" />
    </Icon>
  );
}

export function PlantIcon() {
  return (
    <Icon>
      <path d="M12 21V12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M12 12c0-4 3-7 7-7 0 4-3 7-7 7Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 16c0-3-2-5-5-5 0 3 2 5 5 5Z" fill="none" stroke="currentColor" strokeWidth="2" />
    </Icon>
  );
}

export function DiagnosisIcon() {
  return (
    <Icon>
      <circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M20 20l-4.2-4.2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M11 8v3l2 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  );
}

export function SensorIcon() {
  return (
    <Icon>
      <path d="M12 19a3 3 0 0 0 3-3V8a3 3 0 1 0-6 0v8a3 3 0 0 0 3 3Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 5v8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M8 3a8 8 0 0 0 0 18M16 3a8 8 0 0 1 0 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  );
}

export function PestIcon() {
  return (
    <Icon>
      <path d="M12 8a3 3 0 1 0 0 6a3 3 0 0 0 0-6Z" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M12 14v6M9 5l1.5 2M15 5l-1.5 2M6 10l3 1M18 10l-3 1M7 16l3-2M17 16l-3-2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  );
}

export function WaterIcon() {
  return (
    <Icon>
      <path d="M12 3c3 4 5 6.3 5 9a5 5 0 1 1-10 0c0-2.7 2-5 5-9Z" fill="none" stroke="currentColor" strokeWidth="2" />
    </Icon>
  );
}

export function AlertIcon() {
  return (
    <Icon>
      <path d="M12 4l8 15H4L12 4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 9v4M12 16h.01" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </Icon>
  );
}

export function FarmViewIcon() {
  return (
    <Icon>
      <path d="M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M6 18V9l6-4 6 4v9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
      <path d="M10 18v-4h4v4" fill="none" stroke="currentColor" strokeWidth="2" />
    </Icon>
  );
}

export function SensorViewIcon() {
  return (
    <Icon>
      <path d="M12 4v16M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <circle cx="12" cy="12" r="3.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="1" fill="currentColor" />
    </Icon>
  );
}
