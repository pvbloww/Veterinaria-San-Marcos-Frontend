import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import Form from 'react-bootstrap/Form';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import Card from 'react-bootstrap/Card';
import { useAuth } from '../hooks/useAuth';
import { detalleErrorApi } from '../services/api';

function LoginPage() {
  const { login, estaAutenticado } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = location.state?.from?.pathname || '/';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (estaAutenticado) {
    return <Navigate to={destino} replace />;
  }

  const iniciarSesion = async (evento) => {
    evento.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await login(username, password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(detalleErrorApi(err) || (err.response?.status === 401
        ? 'Usuario o contraseña incorrectos.'
        : 'No fue posible iniciar sesión.'));
    } finally {
      setEnviando(false);
    }
  };

  return (
    <Card className="mx-auto" style={{ maxWidth: 420 }}>
      <Card.Body>
        <h2 className="h4 mb-3">Iniciar sesión</h2>
        {error && <Alert variant="danger">{error}</Alert>}
        <Form onSubmit={iniciarSesion}>
          <Form.Group className="mb-3" controlId="username">
            <Form.Label>Usuario</Form.Label>
            <Form.Control value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </Form.Group>
          <Form.Group className="mb-3" controlId="password">
            <Form.Label>Contraseña</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </Form.Group>
          <Button type="submit" className="w-100" disabled={enviando}>
            {enviando ? 'Ingresando...' : 'Ingresar'}
          </Button>
        </Form>
      </Card.Body>
    </Card>
  );
}

export default LoginPage;
