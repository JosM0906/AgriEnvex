import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FilterX,
  History,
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
  obtenerHistorialRecepciones,
  obtenerProductosHistorial,
  obtenerProductoresHistorial,
} from '../services/historialService';

function normalizeText(value) {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString('es-GT', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });
}

function formatDate(value) {
  if (!value) return 'Sin fecha';

  return new Intl.DateTimeFormat('es-GT', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

function formatDateOnly(value) {
  if (!value) return '—';

  return new Intl.DateTimeFormat('es-GT', {
    dateStyle: 'medium',
  }).format(new Date(`${value}T12:00:00`));
}

function getQualityClass(quality) {
  const normalized = String(quality ?? '').toUpperCase();

  if (normalized === 'EXCELENTE') {
    return 'history-quality--excellent';
  }

  if (normalized === 'BUENA') {
    return 'history-quality--good';
  }

  if (normalized === 'REGULAR') {
    return 'history-quality--regular';
  }

  return 'history-quality--rejected';
}

function getStatusClass(status) {
  return String(status ?? '').toUpperCase() === 'ANULADA'
    ? 'history-status--cancelled'
    : 'history-status--registered';
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'No fue posible cargar el historial.'
  );
}

function escapeCsvValue(value) {
  const text = String(value ?? '');

  if (
    text.includes(',') ||
    text.includes('"') ||
    text.includes('\n')
  ) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
}

export default function Historial() {
  const [records, setRecords] = useState([]);
  const [producers, setProducers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({
    productorId: '',
    productoId: '',
    fechaDesde: '',
    fechaHasta: '',
    estado: 'TODOS',
  });
  const [appliedFilters, setAppliedFilters] = useState({
    productorId: '',
    productoId: '',
    fechaDesde: '',
    fechaHasta: '',
    estado: 'TODOS',
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  const loadCatalogs = useCallback(async () => {
    setCatalogLoading(true);

    try {
      const [producerData, productData] =
        await Promise.all([
          obtenerProductoresHistorial(),
          obtenerProductosHistorial(),
        ]);

      setProducers(
        Array.isArray(producerData) ? producerData : [],
      );
      setProducts(
        Array.isArray(productData) ? productData : [],
      );
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const params = {};

      if (appliedFilters.productorId) {
        params.productorId = appliedFilters.productorId;
      }

      if (appliedFilters.productoId) {
        params.productoId = appliedFilters.productoId;
      }

      if (appliedFilters.fechaDesde) {
        params.fechaDesde = appliedFilters.fechaDesde;
      }

      if (appliedFilters.fechaHasta) {
        params.fechaHasta = appliedFilters.fechaHasta;
      }

      const data = await obtenerHistorialRecepciones(params);
      setRecords(Array.isArray(data) ? data : []);
    } catch (requestError) {
      setRecords([]);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [appliedFilters]);

  useEffect(() => {
    loadCatalogs();
  }, [loadCatalogs]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const filteredRecords = useMemo(() => {
    const normalizedSearch = normalizeText(search);

    return records.filter((record) => {
      const matchesStatus =
        appliedFilters.estado === 'TODOS' ||
        String(record.EstadoRegistro).toUpperCase() ===
          appliedFilters.estado;

      if (!matchesStatus) return false;

      if (!normalizedSearch) return true;

      const searchableText = normalizeText(
        [
          record.NumeroLote,
          record.Productor,
          record.CodigoProductor,
          record.Producto,
          record.Responsable,
          record.Calidad,
          record.EstadoRegistro,
        ].join(' '),
      );

      return searchableText.includes(normalizedSearch);
    });
  }, [records, search, appliedFilters.estado]);

  const stats = useMemo(() => {
    return filteredRecords.reduce(
      (summary, record) => {
        summary.total += 1;
        summary.totalKg += Number(record.PesoKg ?? 0);
        summary.delivered += Number(
          record.EnvasesEntregados ?? 0,
        );
        summary.returned += Number(
          record.EnvasesDevueltos ?? 0,
        );

        return summary;
      },
      {
        total: 0,
        totalKg: 0,
        delivered: 0,
        returned: 0,
      },
    );
  }, [filteredRecords]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, appliedFilters, itemsPerPage]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / itemsPerPage),
  );

  const startIndex = (currentPage - 1) * itemsPerPage;

  const visibleRecords = filteredRecords.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const applyFilters = (event) => {
    event.preventDefault();
    setAppliedFilters(filters);
  };

  const clearFilters = () => {
    const emptyFilters = {
      productorId: '',
      productoId: '',
      fechaDesde: '',
      fechaHasta: '',
      estado: 'TODOS',
    };

    setFilters(emptyFilters);
    setAppliedFilters(emptyFilters);
    setSearch('');
  };

  const exportCsv = () => {
    const headers = [
      'Lote',
      'Fecha',
      'Productor',
      'Producto',
      'Responsable',
      'PesoKg',
      'Calidad',
      'EnvasesEntregados',
      'EnvasesDevueltos',
      'Estado',
      'Observaciones',
    ];

    const rows = filteredRecords.map((record) => [
      record.NumeroLote,
      record.FechaRecepcion,
      record.Productor,
      record.Producto,
      record.Responsable,
      record.PesoKg,
      record.Calidad,
      record.EnvasesEntregados,
      record.EnvasesDevueltos,
      record.EstadoRegistro,
      record.Observaciones || '',
    ]);

    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) =>
        row.map(escapeCsvValue).join(','),
      )
      .join('\n');

    const blob = new Blob(
      [`\uFEFF${csvContent}`],
      {
        type: 'text/csv;charset=utf-8;',
      },
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `historial-agrienvex-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="history-page">
      <div className="history-toolbar">
        <div>
          <h2>Historial de recepciones</h2>
          <p>
            Consulta, filtra y exporta los registros de materia
            prima.
          </p>
        </div>

        <div className="history-toolbar__actions">
          <button
            type="button"
            className="history-export-button"
            onClick={exportCsv}
            disabled={
              loading || filteredRecords.length === 0
            }
          >
            <Download size={18} />
            Exportar CSV
          </button>

          <button
            type="button"
            className="history-refresh-button"
            onClick={loadHistory}
            disabled={loading}
          >
            <RefreshCw
              size={18}
              className={loading ? 'is-spinning' : ''}
            />
            {loading ? 'Actualizando...' : 'Actualizar'}
          </button>
        </div>
      </div>

      {error && (
        <div className="history-message history-message--error">
          <span>{error}</span>

          <button type="button" onClick={loadHistory}>
            Reintentar
          </button>
        </div>
      )}

      <div className="history-summary">
        <article className="history-summary-card">
          <span className="history-summary-card__icon">
            <History size={31} />
          </span>

          <div>
            <span>Recepciones</span>
            <strong>{loading ? '—' : stats.total}</strong>
          </div>
        </article>

        <article className="history-summary-card">
          <span className="history-summary-card__icon">
            <CalendarDays size={31} />
          </span>

          <div>
            <span>Kilogramos</span>
            <strong>
              {loading ? '—' : formatNumber(stats.totalKg)}
            </strong>
          </div>
        </article>

        <article className="history-summary-card">
          <span className="history-summary-card__icon">
            <History size={31} />
          </span>

          <div>
            <span>Envases entregados</span>
            <strong>
              {loading
                ? '—'
                : formatNumber(stats.delivered)}
            </strong>
          </div>
        </article>

        <article className="history-summary-card">
          <span className="history-summary-card__icon">
            <History size={31} />
          </span>

          <div>
            <span>Envases devueltos</span>
            <strong>
              {loading
                ? '—'
                : formatNumber(stats.returned)}
            </strong>
          </div>
        </article>
      </div>

      <article className="history-panel">
        <form
          className="history-filters"
          onSubmit={applyFilters}
        >
          <label className="history-search">
            <Search size={18} />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Buscar lote, productor..."
            />
          </label>

          <select
            value={filters.productorId}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                productorId: event.target.value,
              }))
            }
            disabled={catalogLoading}
            aria-label="Filtrar por productor"
          >
            <option value="">Todos los productores</option>

            {producers.map((producer) => (
              <option
                key={producer.ProductorId}
                value={producer.ProductorId}
              >
                {producer.Nombre}
              </option>
            ))}
          </select>

          <select
            value={filters.productoId}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                productoId: event.target.value,
              }))
            }
            disabled={catalogLoading}
            aria-label="Filtrar por producto"
          >
            <option value="">Todos los productos</option>

            {products.map((product) => (
              <option
                key={product.ProductoId}
                value={product.ProductoId}
              >
                {product.Nombre}
              </option>
            ))}
          </select>

          <input
            type="date"
            value={filters.fechaDesde}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                fechaDesde: event.target.value,
              }))
            }
            aria-label="Fecha desde"
          />

          <input
            type="date"
            value={filters.fechaHasta}
            min={filters.fechaDesde || undefined}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                fechaHasta: event.target.value,
              }))
            }
            aria-label="Fecha hasta"
          />

          <select
            value={filters.estado}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                estado: event.target.value,
              }))
            }
            aria-label="Filtrar por estado"
          >
            <option value="TODOS">Todos los estados</option>
            <option value="REGISTRADA">Registradas</option>
            <option value="ANULADA">Anuladas</option>
          </select>

          <button
            type="submit"
            className="history-filter-button"
          >
            Aplicar
          </button>

          <button
            type="button"
            className="history-clear-button"
            onClick={clearFilters}
          >
            <FilterX size={17} />
            Limpiar
          </button>
        </form>

        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Lote</th>
                <th>Fecha</th>
                <th>Productor</th>
                <th>Producto</th>
                <th>Peso</th>
                <th>Calidad</th>
                <th>Entregados</th>
                <th>Devueltos</th>
                <th>Estado</th>
                <th>Detalle</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="history-table__empty"
                  >
                    Cargando historial...
                  </td>
                </tr>
              ) : visibleRecords.length > 0 ? (
                visibleRecords.map((record) => (
                  <tr key={record.RecepcionId}>
                    <td>{record.NumeroLote}</td>

                    <td>
                      {formatDate(record.FechaRecepcion)}
                    </td>

                    <td>
                      <div className="history-producer">
                        <strong>{record.Productor}</strong>
                        <span>
                          {record.CodigoProductor}
                        </span>
                      </div>
                    </td>

                    <td>{record.Producto}</td>

                    <td>
                      {formatNumber(record.PesoKg)} kg
                    </td>

                    <td>
                      <span
                        className={`history-quality ${getQualityClass(
                          record.Calidad,
                        )}`}
                      >
                        {record.Calidad}
                      </span>
                    </td>

                    <td>
                      {formatNumber(
                        record.EnvasesEntregados,
                      )}
                    </td>

                    <td>
                      {formatNumber(
                        record.EnvasesDevueltos,
                      )}
                    </td>

                    <td>
                      <span
                        className={`history-status ${getStatusClass(
                          record.EstadoRegistro,
                        )}`}
                      >
                        {record.EstadoRegistro}
                      </span>
                    </td>

                    <td>
                      <button
                        type="button"
                        className="history-detail-button"
                        onClick={() =>
                          setSelectedRecord(record)
                        }
                        aria-label={`Ver detalle de ${record.NumeroLote}`}
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={10}
                    className="history-table__empty"
                  >
                    No se encontraron recepciones.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="history-panel__footer">
          <div className="history-page-size">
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
              <option value={10}>10</option>
              <option value={15}>15</option>
            </select>

            <span>por página</span>
          </div>

          <div className="history-pagination">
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

      {selectedRecord && (
        <div
          className="history-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRecord(null);
            }
          }}
        >
          <article
            className="history-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="history-modal-title"
          >
            <header className="history-modal__header">
              <div>
                <span>Recepción</span>

                <h3 id="history-modal-title">
                  {selectedRecord.NumeroLote}
                </h3>

                <p>
                  {formatDate(
                    selectedRecord.FechaRecepcion,
                  )}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Cerrar detalle"
              >
                <X size={21} />
              </button>
            </header>

            <div className="history-modal__body">
              <div className="history-modal__grid">
                <div>
                  <span>Productor</span>
                  <strong>
                    {selectedRecord.Productor}
                  </strong>
                </div>

                <div>
                  <span>Producto</span>
                  <strong>
                    {selectedRecord.Producto}
                  </strong>
                </div>

                <div>
                  <span>Responsable</span>
                  <strong>
                    {selectedRecord.Responsable}
                  </strong>
                </div>

                <div>
                  <span>Puesto</span>
                  <strong>
                    {selectedRecord.Puesto}
                  </strong>
                </div>

                <div>
                  <span>Peso</span>
                  <strong>
                    {formatNumber(
                      selectedRecord.PesoKg,
                    )}{' '}
                    kg
                  </strong>
                </div>

                <div>
                  <span>Calidad</span>
                  <strong>
                    {selectedRecord.Calidad}
                  </strong>
                </div>

                <div>
                  <span>Envases entregados</span>
                  <strong>
                    {formatNumber(
                      selectedRecord.EnvasesEntregados,
                    )}
                  </strong>
                </div>

                <div>
                  <span>Envases devueltos</span>
                  <strong>
                    {formatNumber(
                      selectedRecord.EnvasesDevueltos,
                    )}
                  </strong>
                </div>
              </div>

              <div className="history-modal__section">
                <span>Observaciones</span>

                <p>
                  {selectedRecord.Observaciones ||
                    'Sin observaciones registradas.'}
                </p>
              </div>

              <div className="history-modal__section">
                <span>Estado del registro</span>

                <strong>
                  {selectedRecord.EstadoRegistro}
                </strong>
              </div>
            </div>
          </article>
        </div>
      )}
    </section>
  );
}
