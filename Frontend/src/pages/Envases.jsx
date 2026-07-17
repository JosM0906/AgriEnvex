import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Eye,
  PackageCheck,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  obtenerDetalleSaldoProductor,
  obtenerSaldosEnvases,
} from '../services/envaseService';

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
  const normalized = String(status ?? '').toUpperCase();

  if (normalized === 'CRITICO') return 'Crítico';
  if (normalized === 'ATENCION') return 'Atención';
  return 'Normal';
}

function getStatusClass(status) {
  const normalized = String(status ?? '').toUpperCase();

  if (normalized === 'CRITICO') {
    return 'container-status--critical';
  }

  if (normalized === 'ATENCION') {
    return 'container-status--warning';
  }

  return 'container-status--normal';
}

function getStatusIcon(status) {
  const normalized = String(status ?? '').toUpperCase();

  if (normalized === 'CRITICO') {
    return AlertTriangle;
  }

  if (normalized === 'ATENCION') {
    return CircleAlert;
  }

  return CheckCircle2;
}

function getProgressPercentage(balance, limit) {
  const numericBalance = Number(balance ?? 0);
  const numericLimit = Number(limit ?? 0);

  if (numericLimit <= 0) return 0;

  return Math.min(
    100,
    Math.max(0, (numericBalance / numericLimit) * 100),
  );
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'No fue posible cargar el control de envases.'
  );
}

export default function ControlEnvases() {
  const [balances, setBalances] = useState([]);
  const [selectedBalance, setSelectedBalance] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('TODOS');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(8);

  const loadBalances = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const data = await obtenerSaldosEnvases();
      setBalances(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setBalances([]);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadBalances();
  }, [loadBalances]);

  const stats = useMemo(() => {
    return balances.reduce(
      (summary, item) => {
        summary.totalDelivered += Number(
          item.TotalEntregados ?? 0,
        );
        summary.totalReturned += Number(
          item.TotalDevueltos ?? 0,
        );
        summary.inCirculation += Number(
          item.SaldoActual ?? 0,
        );

        const status = String(
          item.EstadoSaldo ?? '',
        ).toUpperCase();

        if (status === 'CRITICO') {
          summary.critical += 1;
        } else if (status === 'ATENCION') {
          summary.warning += 1;
        }

        return summary;
      },
      {
        totalDelivered: 0,
        totalReturned: 0,
        inCirculation: 0,
        critical: 0,
        warning: 0,
      },
    );
  }, [balances]);

  const filteredBalances = useMemo(() => {
    const normalizedSearch = normalizeText(search);

    return balances.filter((item) => {
      const matchesStatus =
        statusFilter === 'TODOS' ||
        String(item.EstadoSaldo).toUpperCase() ===
          statusFilter;

      if (!matchesStatus) return false;

      if (!normalizedSearch) return true;

      const searchableText = normalizeText(
        [
          item.CodigoProductor,
          item.Productor,
          item.Comunidad,
          item.EstadoSaldo,
        ].join(' '),
      );

      return searchableText.includes(normalizedSearch);
    });
  }, [balances, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, itemsPerPage]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredBalances.length / itemsPerPage),
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const visibleBalances = filteredBalances.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const openDetail = async (item) => {
    setSelectedBalance(item);
    setDetailLoading(true);

    try {
      const detail = await obtenerDetalleSaldoProductor(
        item.ProductorId,
      );

      setSelectedBalance({
        ...item,
        ...(detail || {}),
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <section className="containers-page">
      <div className="containers-toolbar">
        <div>
          <h2>Envases</h2>
          <p>
            Supervisa entregas, devoluciones y saldos por
            productor.
          </p>
        </div>

        <button
          type="button"
          className="containers-refresh"
          onClick={loadBalances}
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
        <div className="containers-message containers-message--error">
          <span>{error}</span>

          <button type="button" onClick={loadBalances}>
            Reintentar
          </button>
        </div>
      )}

      <div className="containers-summary">
        <article className="containers-summary-card">
          <span className="containers-summary-card__icon">
            <PackageCheck size={32} />
          </span>

          <div>
            <span>Entregados</span>
            <strong>
              {loading
                ? '—'
                : formatNumber(stats.totalDelivered)}
            </strong>
          </div>
        </article>

        <article className="containers-summary-card">
          <span className="containers-summary-card__icon">
            <Boxes size={32} />
          </span>

          <div>
            <span>Devueltos</span>
            <strong>
              {loading
                ? '—'
                : formatNumber(stats.totalReturned)}
            </strong>
          </div>
        </article>

        <article className="containers-summary-card">
          <span className="containers-summary-card__icon">
            <Boxes size={32} />
          </span>

          <div>
            <span>En circulación</span>
            <strong>
              {loading
                ? '—'
                : formatNumber(stats.inCirculation)}
            </strong>
          </div>
        </article>

        <article className="containers-summary-card">
          <span className="containers-summary-card__icon containers-summary-card__icon--alert">
            <AlertTriangle size={32} />
          </span>

          <div>
            <span>Requieren atención</span>
            <strong className="containers-summary-card__value--alert">
              {loading
                ? '—'
                : stats.critical + stats.warning}
            </strong>
          </div>
        </article>
      </div>

      <article className="containers-panel">
        <div className="containers-panel__header">
          <div>
            <h3>Saldos por productor</h3>
            <p>
              El saldo representa los envases que todavía están
              en circulación.
            </p>
          </div>

          <div className="containers-filters">
            <label className="containers-search">
              <Search size={18} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Buscar productor..."
              />
            </label>

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value)
              }
              aria-label="Filtrar por estado"
            >
              <option value="TODOS">Todos los estados</option>
              <option value="NORMAL">Normal</option>
              <option value="ATENCION">Atención</option>
              <option value="CRITICO">Crítico</option>
            </select>
          </div>
        </div>

        <div className="containers-table-wrapper">
          <table className="containers-table">
            <thead>
              <tr>
                <th>Productor</th>
                <th>Entregados</th>
                <th>Devueltos</th>
                <th>Saldo</th>
                <th>Límite</th>
                <th>Uso del límite</th>
                <th>Estado</th>
                <th>Último movimiento</th>
                <th>Detalle</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={9}
                    className="containers-table__empty"
                  >
                    Cargando control de envases...
                  </td>
                </tr>
              ) : visibleBalances.length > 0 ? (
                visibleBalances.map((item) => {
                  const StatusIcon = getStatusIcon(
                    item.EstadoSaldo,
                  );

                  const usagePercentage =
                    getProgressPercentage(
                      item.SaldoActual,
                      item.LimiteEnvases,
                    );

                  return (
                    <tr key={item.ProductorId}>
                      <td>
                        <div className="containers-producer">
                          <strong>{item.Productor}</strong>
                          <span>
                            {item.CodigoProductor} ·{' '}
                            {item.Comunidad || 'Sin comunidad'}
                          </span>
                        </div>
                      </td>

                      <td>
                        {formatNumber(item.TotalEntregados)}
                      </td>

                      <td>
                        {formatNumber(item.TotalDevueltos)}
                      </td>

                      <td>
                        <strong>
                          {formatNumber(item.SaldoActual)}
                        </strong>
                      </td>

                      <td>
                        {formatNumber(item.LimiteEnvases)}
                      </td>

                      <td>
                        <div className="containers-progress">
                          <div className="containers-progress__track">
                            <span
                              className={`containers-progress__bar ${getStatusClass(
                                item.EstadoSaldo,
                              )}`}
                              style={{
                                width: `${usagePercentage}%`,
                              }}
                            />
                          </div>

                          <small>
                            {usagePercentage.toFixed(0)}%
                          </small>
                        </div>
                      </td>

                      <td>
                        <span
                          className={`container-status ${getStatusClass(
                            item.EstadoSaldo,
                          )}`}
                        >
                          <StatusIcon size={15} />
                          {getStatusLabel(item.EstadoSaldo)}
                        </span>
                      </td>

                      <td>
                        {formatDate(item.UltimoMovimiento)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="containers-detail-button"
                          onClick={() => openDetail(item)}
                          aria-label={`Ver detalle de ${item.Productor}`}
                        >
                          <Eye size={19} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td
                    colSpan={9}
                    className="containers-table__empty"
                  >
                    No se encontraron registros.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="containers-panel__footer">
          <div className="containers-page-size">
            <span>Mostrar</span>

            <select
              value={itemsPerPage}
              onChange={(event) =>
                setItemsPerPage(
                  Number(event.target.value),
                )
              }
            >
              <option value={5}>5</option>
              <option value={8}>8</option>
              <option value={12}>12</option>
            </select>

            <span>por página</span>
          </div>

          <div className="containers-pagination">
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

      {selectedBalance && (
        <div
          className="containers-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedBalance(null);
            }
          }}
        >
          <article
            className="containers-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="containers-modal-title"
          >
            <header className="containers-modal__header">
              <div>
                <span>
                  {selectedBalance.CodigoProductor}
                </span>

                <h3 id="containers-modal-title">
                  {selectedBalance.Productor}
                </h3>

                <p>
                  {selectedBalance.Comunidad ||
                    'Comunidad no registrada'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedBalance(null)}
                aria-label="Cerrar detalle"
              >
                <X size={21} />
              </button>
            </header>

            {detailLoading ? (
              <div className="containers-modal__loading">
                Cargando detalle...
              </div>
            ) : (
              <>
                <div className="containers-modal__grid">
                  <div>
                    <span>Total entregados</span>
                    <strong>
                      {formatNumber(
                        selectedBalance.TotalEntregados,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Total devueltos</span>
                    <strong>
                      {formatNumber(
                        selectedBalance.TotalDevueltos,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Saldo actual</span>
                    <strong>
                      {formatNumber(
                        selectedBalance.SaldoActual,
                      )}
                    </strong>
                  </div>

                  <div>
                    <span>Límite configurado</span>
                    <strong>
                      {formatNumber(
                        selectedBalance.LimiteEnvases,
                      )}
                    </strong>
                  </div>
                </div>

                <div className="containers-modal__status">
                  <div>
                    <span>Estado del saldo</span>

                    <strong>
                      {getStatusLabel(
                        selectedBalance.EstadoSaldo,
                      )}
                    </strong>
                  </div>

                  <span
                    className={`container-status ${getStatusClass(
                      selectedBalance.EstadoSaldo,
                    )}`}
                  >
                    {getStatusLabel(
                      selectedBalance.EstadoSaldo,
                    )}
                  </span>
                </div>

                <div className="containers-modal__movement">
                  <span>Último movimiento registrado</span>

                  <strong>
                    {formatDate(
                      selectedBalance.UltimoMovimiento,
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
