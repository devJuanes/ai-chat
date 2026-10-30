import { Navigate } from 'react-router-dom';
import { hasApp, readApps } from '../lib/apps';
import { useAuth } from '../lib/auth';

export default function NeedApp({ appId, children }) {
  const auth = useAuth();
  const apps = readApps(auth.profile);
  if (auth.user && Array.isArray(apps) && !hasApp(auth.profile, appId)) {
    return <Navigate to={`/productos?want=${appId}`} replace />;
  }
  return children;
}
