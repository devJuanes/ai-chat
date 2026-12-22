import { Navigate, useLocation } from 'react-router-dom';
import AuthForm from './AuthForm';
import { appFromPath, appLoginPath } from '../lib/apps';

export default function LoginPage({ app }) {
  const location = useLocation();
  if (!app) {
    const from = new URLSearchParams(location.search).get('from') || location.state?.from || '';
    const guessed = appFromPath(from);
    if (guessed !== 'matu') {
      return <Navigate to={`${appLoginPath(guessed)}${location.search}`} replace state={location.state} />;
    }
  }
  return <AuthForm mode="login" app={app || 'matu'} />;
}
