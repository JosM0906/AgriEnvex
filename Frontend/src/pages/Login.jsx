import fondo from '../assets/images/fondo.png';
import logoAE from "../assets/images/Hoja.PNG";
import {
  Eye,
  EyeOff,
  Leaf,
  LockKeyhole,
  LogIn,
  UserRound,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  crearSesionDemo,
  obtenerSesion,
} from '../services/sessionService';

const DEMO_USER = 'supervisor';
const DEMO_PASSWORD = 'AgriEnvex2026';

function getErrorMessage(error) {
  return (
    error?.message ||
    'No fue posible iniciar sesión.'
  );
}

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    usuario: '',
    password: '',
    recordar: true,
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');


  const handleChange = (event) => {
    const { name, value, type, checked } =
      event.target;

    setForm((current) => ({
      ...current,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (
        form.usuario.trim().toLowerCase() !==
          DEMO_USER ||
        form.password !== DEMO_PASSWORD
      ) {
        throw new Error(
          'Usuario o contraseña incorrectos.',
        );
      }

      crearSesionDemo({
        recordar: form.recordar,
      });

      navigate('/', { replace: true });
    } catch (loginError) {
      setError(getErrorMessage(loginError));
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setForm((current) => ({
      ...current,
      usuario: DEMO_USER,
      password: DEMO_PASSWORD,
    }));

    setError('');
  };

  return (
    <main
        className="login-page"
        style={{
          backgroundImage: `
            linear-gradient(
              rgba(248, 248, 244, 0.22),
              rgba(33, 60, 26, 0.18)
            ),
            url(${fondo})
          `,
        }}
      >
      <section className="login-card">
        <header className="login-card__header">
          <div className="login-card__mark">
            <img
                src={logoAE}
                alt="AgriEnvex"
                className="login-logo"
            />
          </div>

          <h1>AgriEnvex</h1>

          <p>
            Recepción inteligente de materia prima
          </p>
        </header>

        <div className="login-card__ornament">
          <span />
        </div>

        {error && (
          <div
            className="login-card__message"
            role="alert"
          >
            {error}
          </div>
        )}

        <form
          className="login-form"
          onSubmit={handleSubmit}
        >
          <label className="login-field">
            <span>Usuario</span>

            <div className="login-field__control">
              <UserRound size={20} />

              <input
                name="usuario"
                value={form.usuario}
                onChange={handleChange}
                placeholder="Ingrese su usuario"
                autoComplete="username"
                required
              />
            </div>
          </label>

          <label className="login-field">
            <span>Contraseña</span>

            <div className="login-field__control">
              <LockKeyhole size={20} />

              <input
                name="password"
                type={
                  showPassword
                    ? 'text'
                    : 'password'
                }
                value={form.password}
                onChange={handleChange}
                placeholder="Ingrese su contraseña"
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="login-field__action"
                onClick={() =>
                  setShowPassword((current) => !current)
                }
                aria-label={
                  showPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </label>

          <div className="login-form__options">
            <label className="login-checkbox">
              <input
                name="recordar"
                type="checkbox"
                checked={form.recordar}
                onChange={handleChange}
              />

              <span>Recordarme</span>
            </label>

            <button
              type="button"
              className="login-demo-button"
              onClick={fillDemoCredentials}
            >
              Usar acceso demo
            </button>
          </div>

          <button
            className="login-submit"
            type="submit"
            disabled={loading}
          >
            <LogIn size={19} />

            {loading
              ? 'Ingresando...'
              : 'Ingresar'}
          </button>
        </form>

        <div className="login-card__ornament login-card__ornament--bottom">
          <span />
        </div>

        <footer className="login-card__footer">
          
          <small>©2026 AgriEnvex</small>
        </footer>
      </section>
    </main>
  );
}