import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Leaf,
  Package,
  RefreshCw,
  TriangleAlert,
  UsersRound,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useSearchParams } from 'react-router-dom';

import {
  obtenerDetalleProductor,
  obtenerProductoresConSaldo,
} from '../services/productorService';

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString('es-GT');
}

function formatDate(value) {
  if (!value) return 'Sin movimientos';

  return new Intl.DateTimeFormat('es-GT', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function getStatusLabel(status) {
  const normalizedStatus = String(status ?? '').toUpperCase();

  if (normalizedStatus === 'CRITICO') return 'Crítico';
  if (normalizedStatus === 'ATENCION') return 'Atención';
  return 'Normal';
}

function getStatusClass(status) {
  const normalizedStatus = String(status ?? '').toUpperCase();

  if (normalizedStatus === 'CRITICO') {
    return 'producer-status--critical';
  }

  if (normalizedStatus === 'ATENCION') {
    return 'producer-status--warning';
  }

  return 'producer-status--active';
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'No fue posible cargar los productores.'
  );
}

export default function Productores() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('q') || '';

  const [productores, setProductores] = useState([]);
  const [selectedProducer, setSelectedProducer] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const loadProducers = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await obtenerProductoresConSaldo();
      setProductores(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setProductores([]);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducers();
  }, [loadProducers]);

  const filteredProducers = useMemo(() => {
    const normalizedSearch = normalizeText(search);

    if (!normalizedSearch) {
      return productores;
    }

    return productores.filter((producer) => {
      const producerText = normalizeText(
        [
          producer.CodigoProductor,
          producer.Productor,
          producer.Comunidad,
          producer.EstadoSaldo,
        ].join(' '),
      );

      return producerText.includes(normalizedSearch);
    });
  }, [productores, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, itemsPerPage]);

  const stats = useMemo(() => {
    const active = productores.filter(
      (producer) => producer.ProductorActivo,
    ).length;

    const critical = productores.filter(
      (producer) =>
        String(producer.EstadoSaldo).toUpperCase() ===
        'CRITICO',
    ).length;

    const totalContainers = productores.reduce(
      (total, producer) =>
        total + Number(producer.SaldoActual ?? 0),
      0,
    );

    return {
      active,
      critical,
      totalContainers,
    };
  }, [productores]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducers.length / itemsPerPage),
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const visibleProducers = filteredProducers.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleViewProducer = async (producer) => {
    setSelectedProducer(producer);
    setDetailLoading(true);

    try {
      const detail = await obtenerDetalleProductor(
        producer.ProductorId,
      );

      setSelectedProducer({
        ...producer,
        ...(detail || {}),
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <section className="producers-page">
      <div className="producer-page-toolbar">
        <div>
          <h2>Gestión de productores</h2>
          <p>
            Consulta el saldo y el estado de envases de cada
            productor.
          </p>
        </div>

        <button
          type="button"
          className="producer-refresh-button"
          onClick={loadProducers}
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
        <div className="producer-message producer-message--error">
          <span>{error}</span>

          <button type="button" onClick={loadProducers}>
            Reintentar
          </button>
        </div>
      )}

      <div className="producer-stats">
        <article className="producer-stat-card">
          <span className="producer-stat-card__icon">
            <UsersRound size={43} strokeWidth={1.7} />
          </span>

          <div className="producer-stat-card__content">
            <span>Productores activos</span>
            <strong>{loading ? '—' : stats.active}</strong>
          </div>
        </article>

        <article className="producer-stat-card">
          <span className="producer-stat-card__icon producer-stat-card__icon--warning">
            <TriangleAlert size={43} strokeWidth={1.7} />
          </span>

          <div className="producer-stat-card__content">
            <span>Con saldo crítico</span>

            <strong className="producer-stat-card__value--warning">
              {loading ? '—' : stats.critical}
            </strong>
          </div>
        </article>

        <article className="producer-stat-card">
          <span className="producer-stat-card__icon">
            <Package size={43} strokeWidth={1.7} />
          </span>

          <div className="producer-stat-card__content">
            <span>Total envases</span>
            <strong>
              {loading
                ? '—'
                : formatNumber(stats.totalContainers)}
            </strong>
          </div>
        </article>
      </div>

      <article className="producer-list-panel">
        <header className="producer-list-panel__heading">
          <Leaf
            size={24}
            fill="currentColor"
            strokeWidth={1.4}
          />

          <h2>Listado de productores</h2>
        </header>

        <div className="producer-table-wrapper">
          <table className="producer-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Nombre</th>
                <th>Comunidad</th>
                <th>Saldo</th>
                <th>Estado</th>
                <th>Último movimiento</th>
                <th className="producer-table__center">
                  Ver
                </th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    className="producer-table__empty"
                    colSpan={7}
                  >
                    Cargando productores...
                  </td>
                </tr>
              ) : visibleProducers.length > 0 ? (
                visibleProducers.map((producer) => (
                  <tr key={producer.ProductorId}>
                    <td>{producer.CodigoProductor}</td>

                    <td>{producer.Productor}</td>

                    <td>{producer.Comunidad || '—'}</td>

                    <td>
                      {formatNumber(producer.SaldoActual)}{' '}
                      envases
                    </td>

                    <td>
                      <span
                        className={`producer-status ${getStatusClass(
                          producer.EstadoSaldo,
                        )}`}
                      >
                        {getStatusLabel(
                          producer.EstadoSaldo,
                        )}
                      </span>
                    </td>

                    <td>
                      {formatDate(
                        producer.UltimoMovimiento,
                      )}
                    </td>

                    <td className="producer-table__center">
                      <button
                        className="producer-view-button"
                        type="button"
                        aria-label={`Ver información de ${producer.Productor}`}
                        title={`Ver ${producer.Productor}`}
                        onClick={() =>
                          handleViewProducer(producer)
                        }
                      >
                        <Eye size={20} strokeWidth={1.8} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    className="producer-table__empty"
                    colSpan={7}
                  >
                    No se encontraron productores.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="producer-list-panel__footer">
          <div className="producer-page-size">
            <span>Mostrando</span>

            <select
              value={itemsPerPage}
              onChange={(event) =>
                setItemsPerPage(
                  Number(event.target.value),
                )
              }
              aria-label="Cantidad de productores por página"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={15}>15</option>
            </select>

            <span>por página</span>
          </div>

          <div className="producer-pagination">
            <button
              type="button"
              aria-label="Página anterior"
              disabled={currentPage === 1}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.max(1, page - 1),
                )
              }
            >
              <ChevronLeft size={20} />
            </button>

            <span className="producer-pagination__current">
              {currentPage}
            </span>

            <button
              type="button"
              aria-label="Página siguiente"
              disabled={currentPage === totalPages}
              onClick={() =>
                setCurrentPage((page) =>
                  Math.min(totalPages, page + 1),
                )
              }
            >
              <ChevronRight size={20} />
            </button>
          </div>

          <span className="producer-page-count">
            {currentPage} de {totalPages}{' '}
            {totalPages === 1 ? 'página' : 'páginas'}
          </span>
        </footer>
      </article>

      {selectedProducer && (
        <div
          className="producer-modal-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedProducer(null);
            }
          }}
        >
          <article
            className="producer-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="producer-modal-title"
          >
            <header className="producer-modal__header">
              <div>
                <span>
                  {selectedProducer.CodigoProductor}
                </span>

                <h3 id="producer-modal-title">
                  {selectedProducer.Productor}
                </h3>

                <p>
                  {selectedProducer.Comunidad ||
                    'Comunidad no registrada'}
                </p>
              </div>

              <button
                type="button"
                className="producer-modal__close"
                onClick={() => setSelectedProducer(null)}
                aria-label="Cerrar detalle"
              >
                <X size={21} />
              </button>
            </header>

            {detailLoading ? (
              <div className="producer-modal__loading">
                Cargando información...
              </div>
            ) : (
              <>
                <div className="producer-modal__stats">
                  <div>
                    <span>Entregados</span>
                    <strong>
                      {formatNumber(
                        selectedProducer.TotalEntregados,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Devueltos</span>
                    <strong>
                      {formatNumber(
                        selectedProducer.TotalDevueltos,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Saldo actual</span>
                    <strong>
                      {formatNumber(
                        selectedProducer.SaldoActual,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Límite</span>
                    <strong>
                      {formatNumber(
                        selectedProducer.LimiteEnvases,
                      )}
                    </strong>
                  </div>
                </div>

                <div className="producer-modal__status-row">
                  <span>Estado del saldo</span>

                  <span
                    className={`producer-status ${getStatusClass(
                      selectedProducer.EstadoSaldo,
                    )}`}
                  >
                    {getStatusLabel(
                      selectedProducer.EstadoSaldo,
                    )}
                  </span>
                </div>

                <div className="producer-modal__movement">
                  <span>Último movimiento</span>
                  <strong>
                    {formatDate(
                      selectedProducer.UltimoMovimiento,
                    )}
                  </strong>
                </div>
              </>
            )}
          </article>
        </div>
      )}
    </section>
  );
}
