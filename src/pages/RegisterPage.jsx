import { Navigate, useLocation } from 'react-router-dom';
import AuthForm from './AuthForm';
import { appFromPath, appRegisterPath } from '../lib/apps';

export default function RegisterPage({ app }) {
  const location = useLocation();
  if (!app) {
    const from = new URLSearchParams(location.search).get('from') || location.state?.from || '';
    const guessed = appFromPath(from);
    if (guessed !== 'matu') {
      return <Navigate to={`${appRegisterPath(guessed)}${location.search}`} replace state={location.state} />;
    }
  }
  return <AuthForm mode="register" app={app || 'matu'} />;
}
