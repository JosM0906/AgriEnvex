import {
  AlertTriangle,
  BellRing,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Eye,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  atenderAlerta,
  obtenerAlertas,
} from '../services/alertaService';

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatDate(value) {
  if (!value) return 'Sin fecha';

  return new Intl.DateTimeFormat('es-GT', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function getLevelLabel(level) {
  const normalized = String(level ?? '').toUpperCase();

  if (normalized === 'CRITICA') return 'Crítica';
  if (normalized === 'ADVERTENCIA') return 'Advertencia';
  return 'Informativa';
}

function getLevelClass(level) {
  const normalized = String(level ?? '').toUpperCase();

  if (normalized === 'CRITICA') {
    return 'alert-level--critical';
  }

  if (normalized === 'ADVERTENCIA') {
    return 'alert-level--warning';
  }

  return 'alert-level--info';
}

function getLevelIcon(level) {
  const normalized = String(level ?? '').toUpperCase();

  if (normalized === 'CRITICA') return ShieldAlert;
  if (normalized === 'ADVERTENCIA') return AlertTriangle;
  return CircleAlert;
}

function getTypeLabel(type) {
  const labels = {
    DEVOLUCION_EXCESIVA: 'Devolución excesiva',
    PESO_INVALIDO: 'Peso inválido',
    LOTE_DUPLICADO: 'Lote duplicado',
    SALDO_ALTO: 'Saldo alto',
    DATOS_INCOMPLETOS: 'Datos incompletos',
    PRODUCTOR_INACTIVO: 'Productor inactivo',
    PRODUCTO_INACTIVO: 'Producto inactivo',
  };

  return labels[type] || type || 'Alerta';
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'No fue posible cargar las alertas.'
  );
}

export default function Alertas() {
  const [alerts, setAlerts] = useState([]);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [attendingId, setAttendingId] = useState(null);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState('TODOS');
  const [statusFilter, setStatusFilter] = useState('ACTIVA');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(6);

  const loadAlerts = useCallback(async () => {
    setLoading(true);
    setError('');
    setSuccessMessage('');

    try {
      const data = await obtenerAlertas(statusFilter);
      setAlerts(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setAlerts([]);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  const stats = useMemo(() => {
    return alerts.reduce(
      (summary, alert) => {
        const level = String(alert.Nivel ?? '').toUpperCase();

        if (level === 'CRITICA') {
          summary.critical += 1;
        } else if (level === 'ADVERTENCIA') {
          summary.warning += 1;
        } else {
          summary.info += 1;
        }

        return summary;
      },
      {
        total: alerts.length,
        critical: 0,
        warning: 0,
        info: 0,
      },
    );
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const normalizedSearch = normalizeText(search);

    return alerts.filter((alert) => {
      const matchesLevel =
        levelFilter === 'TODOS' ||
        String(alert.Nivel).toUpperCase() === levelFilter;

      if (!matchesLevel) return false;

      if (!normalizedSearch) return true;

      const searchableText = normalizeText(
        [
          alert.TipoAlerta,
          alert.Descripcion,
          alert.Productor,
          alert.CodigoProductor,
          alert.NumeroLote,
          alert.Nivel,
        ].join(' '),
      );

      return searchableText.includes(normalizedSearch);
    });
  }, [alerts, search, levelFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, levelFilter, statusFilter, itemsPerPage]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAlerts.length / itemsPerPage),
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const visibleAlerts = filteredAlerts.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleAttend = async (alert) => {
    if (String(alert.Estado).toUpperCase() === 'ATENDIDA') {
      return;
    }

    setAttendingId(alert.AlertaId);
    setError('');
    setSuccessMessage('');

    try {
      await atenderAlerta(alert.AlertaId);

      setAlerts((currentAlerts) =>
        currentAlerts.filter(
          (item) => item.AlertaId !== alert.AlertaId,
        ),
      );

      if (
        selectedAlert?.AlertaId === alert.AlertaId
      ) {
        setSelectedAlert(null);
      }

      setSuccessMessage(
        'La alerta fue marcada como atendida correctamente.',
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setAttendingId(null);
    }
  };

  return (
    <section className="alerts-page">
      <div className="alerts-toolbar">
        <div>
          <h2>Centro de alertas</h2>
          <p>
            Revisa inconsistencias y situaciones que requieren
            atención.
          </p>
        </div>

        <button
          type="button"
          className="alerts-refresh"
          onClick={loadAlerts}
          disabled={loading}
        >
          <RefreshCw
            size={18}
            className={loading ? 'is-spinning' : ''}
          />
          {loading ? 'Actualizando...' : 'Actualizar'}
        </button>
      </div>

      {error && (
        <div className="alerts-message alerts-message--error">
          <span>{error}</span>

          <button type="button" onClick={loadAlerts}>
            Reintentar
          </button>
        </div>
      )}

      {successMessage && (
        <div className="alerts-message alerts-message--success">
          <CheckCircle2 size={19} />
          <span>{successMessage}</span>
        </div>
      )}

      <div className="alerts-summary">
        <article className="alerts-summary-card">
          <span className="alerts-summary-card__icon">
            <BellRing size={32} />
          </span>

          <div>
            <span>
              {statusFilter === 'ATENDIDA'
                ? 'Atendidas'
                : 'Alertas activas'}
            </span>

            <strong>{loading ? '—' : stats.total}</strong>
          </div>
        </article>

        <article className="alerts-summary-card">
          <span className="alerts-summary-card__icon alerts-summary-card__icon--critical">
            <ShieldAlert size={32} />
          </span>

          <div>
            <span>Críticas</span>
            <strong className="alerts-summary-card__value--critical">
              {loading ? '—' : stats.critical}
            </strong>
          </div>
        </article>

        <article className="alerts-summary-card">
          <span className="alerts-summary-card__icon alerts-summary-card__icon--warning">
            <AlertTriangle size={32} />
          </span>

          <div>
            <span>Advertencias</span>
            <strong className="alerts-summary-card__value--warning">
              {loading ? '—' : stats.warning}
            </strong>
          </div>
        </article>

        <article className="alerts-summary-card">
          <span className="alerts-summary-card__icon">
            <CircleAlert size={32} />
          </span>

          <div>
            <span>Informativas</span>
            <strong>{loading ? '—' : stats.info}</strong>
          </div>
        </article>
      </div>

      <article className="alerts-panel">
        <header className="alerts-panel__header">
          <div>
            <h3>Listado de alertas</h3>
            <p>
              Ordenadas por nivel de prioridad y fecha de
              registro.
            </p>
          </div>

          <div className="alerts-filters">
            <label className="alerts-search">
              <Search size={18} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Buscar alerta..."
              />
            </label>

            <select
              value={levelFilter}
              onChange={(event) =>
                setLevelFilter(event.target.value)
              }
              aria-label="Filtrar por nivel"
            >
              <option value="TODOS">Todos los niveles</option>
              <option value="CRITICA">Críticas</option>
              <option value="ADVERTENCIA">
                Advertencias
              </option>
              <option value="INFORMATIVA">
                Informativas
              </option>
            </select>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filtrar por estado"
            >
              <option value="ACTIVA">Activas</option>
              <option value="ATENDIDA">Atendidas</option>
            </select>
          </div>
        </header>

        <div className="alerts-grid">
          {loading ? (
            <div className="alerts-empty">
              Cargando alertas...
            </div>
          ) : visibleAlerts.length > 0 ? (
            visibleAlerts.map((alert) => {
              const LevelIcon = getLevelIcon(alert.Nivel);

              return (
                <article
                  className={`alert-card ${getLevelClass(
                    alert.Nivel,
                  )}`}
                  key={alert.AlertaId}
                >
                  <div className="alert-card__icon">
                    <LevelIcon size={25} />
                  </div>

                  <div className="alert-card__content">
                    <div className="alert-card__heading">
                      <div>
                        <span className="alert-card__type">
                          {getTypeLabel(alert.TipoAlerta)}
                        </span>

                        <span
                          className={`alert-level ${getLevelClass(
                            alert.Nivel,
                          )}`}
                        >
                          {getLevelLabel(alert.Nivel)}
                        </span>
                      </div>

                      <span className="alert-card__date">
                        <Clock3 size={14} />
                        {formatDate(alert.FechaAlerta)}
                      </span>
                    </div>

                    <p>{alert.Descripcion}</p>

                    <div className="alert-card__meta">
                      <span>
                        <strong>Productor:</strong>{' '}
                        {alert.Productor || 'No asociado'}
                      </span>

                      <span>
                        <strong>Lote:</strong>{' '}
                        {alert.NumeroLote || 'No asociado'}
                      </span>
                    </div>

                    <div className="alert-card__actions">
                      <button
                        type="button"
                        className="alert-card__detail"
                        onClick={() => setSelectedAlert(alert)}
                      >
                        <Eye size={17} />
                        Ver detalle
                      </button>

                      {statusFilter === 'ACTIVA' && (
                        <button
                          type="button"
                          className="alert-card__attend"
                          disabled={
                            attendingId === alert.AlertaId
                          }
                          onClick={() => handleAttend(alert)}
                        >
                          <CheckCircle2 size={17} />
                          {attendingId === alert.AlertaId
                            ? 'Atendiendo...'
                            : 'Marcar atendida'}
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="alerts-empty">
              No se encontraron alertas con los filtros
              seleccionados.
            </div>
          )}
        </div>

        <footer className="alerts-panel__footer">
          <div className="alerts-page-size">
            <span>Mostrar</span>

            <select
              value={itemsPerPage}
              onChange={(event) =>
                setItemsPerPage(
                  Number(event.target.value),
                )
              }
            >
              <option value={4}>4</option>
              <option value={6}>6</option>
              <option value={8}>8</option>
            </select>

            <span>por página</span>
          </div>

          <div className="alerts-pagination">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1),
                )
              }
              aria-label="Página anterior"
            >
              <ChevronLeft size={19} />
            </button>

            <span>{currentPage}</span>

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1),
                )
              }
              aria-label="Página siguiente"
            >
              <ChevronRight size={19} />
            </button>
          </div>

          <span>
            Página {currentPage} de {totalPages}
          </span>
        </footer>
      </article>

      {selectedAlert && (
        <div
          className="alert-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedAlert(null);
            }
          }}
        >
          <article
            className="alert-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="alert-modal-title"
          >
            <header
              className={`alert-modal__header ${getLevelClass(
                selectedAlert.Nivel,
              )}`}
            >
              <div>
                <span>
                  {getLevelLabel(selectedAlert.Nivel)}
                </span>

                <h3 id="alert-modal-title">
                  {getTypeLabel(
                    selectedAlert.TipoAlerta,
                  )}
                </h3>

                <p>
                  {formatDate(selectedAlert.FechaAlerta)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedAlert(null)}
                aria-label="Cerrar detalle"
              >
                <X size={21} />
              </button>
            </header>

            <div className="alert-modal__body">
              <div className="alert-modal__section">
                <span>Descripción</span>
                <p>{selectedAlert.Descripcion}</p>
              </div>

              <div className="alert-modal__grid">
                <div>
                  <span>Productor</span>
                  <strong>
                    {selectedAlert.Productor ||
                      'No asociado'}
                  </strong>
                </div>

                <div>
                  <span>Código</span>
                  <strong>
                    {selectedAlert.CodigoProductor ||
                      'No asociado'}
                  </strong>
                </div>

                <div>
                  <span>Lote</span>
                  <strong>
                    {selectedAlert.NumeroLote ||
                      'No asociado'}
                  </strong>
                </div>

                <div>
                  <span>Estado</span>
                  <strong>{selectedAlert.Estado}</strong>
                </div>
              </div>

              {selectedAlert.DatosIntento && (
                <div className="alert-modal__section">
                  <span>Datos del intento</span>
                  <code>
                    {selectedAlert.DatosIntento}
                  </code>
                </div>
              )}
            </div>

            {statusFilter === 'ACTIVA' && (
              <footer className="alert-modal__footer">
                <button
                  type="button"
                  onClick={() =>
                    handleAttend(selectedAlert)
                  }
                  disabled={
                    attendingId ===
                    selectedAlert.AlertaId
                  }
                >
                  <CheckCircle2 size={18} />
                  {attendingId === selectedAlert.AlertaId
                    ? 'Atendiendo...'
                    : 'Marcar como atendida'}
                </button>
              </footer>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
