import { useLocation } from 'react-router-dom';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/clients': 'Clients',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/timelogs': 'Time Logs',
  '/invoices': 'Invoices',
  '/audit-logs': 'Audit Logs',
};

export const Header = () => {
  const { pathname } = useLocation();
  const base = '/' + pathname.split('/')[1];
  const title = PAGE_TITLES[base] ?? 'ClientFlow';

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center px-6 shrink-0">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
    </header>
  );
};
