import { Navigate } from 'react-router-dom';

export default function ProtectedRoute(props) {
  const { isLoggedIn, children } = props;

  // replace evita que el botón "atrás" devuelva al usuario a la ruta protegida
  if (!isLoggedIn) {
    return <Navigate to="/signin" replace />;
  }

  return children;
}
