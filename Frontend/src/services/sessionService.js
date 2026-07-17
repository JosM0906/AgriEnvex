const SESSION_KEY = 'agrienvex_session';

const demoSession = {
  usuarioId: 1,
  nombre: 'Josmary Osorio',
  rol: 'Supervisor',
  usuario: 'supervisor',
};

export function crearSesionDemo({
  recordar = true,
} = {}) {
  const session = {
    ...demoSession,
    fechaInicio: new Date().toISOString(),
  };

  const storage = recordar
    ? localStorage
    : sessionStorage;

  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);

  storage.setItem(
    SESSION_KEY,
    JSON.stringify(session),
  );

  return session;
}

export function obtenerSesion() {
  const rawSession =
    localStorage.getItem(SESSION_KEY) ||
    sessionStorage.getItem(SESSION_KEY);

  if (!rawSession) {
    return null;
  }

  try {
    return JSON.parse(rawSession);
  } catch {
    cerrarSesion();
    return null;
  }
}

export function cerrarSesion() {
  localStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_KEY);
}

export function haySesionActiva() {
  return Boolean(obtenerSesion());
}