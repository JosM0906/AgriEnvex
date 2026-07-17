import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bell,
  Boxes,
  PackageCheck,
  Scale,
  Sprout,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import api from '../services/api';

const EMPTY_DASHBOARD = {
  fechaConsulta: null,
  resumenDia: {
    TotalRecepciones: 0,
    TotalKg: 0,
    TotalEnvasesEntregados: 0,
    TotalEnvasesDevueltos: 0,
    VariacionNetaEnvases: 0,
  },
  comparacion: {
    RecepcionesPorcentaje: 0,
    KgPorcentaje: 0,
    EnvasesPorcentaje: 0,
    AlertasPorcentaje: 0,
  },
  alertasActivas: 0,
  envasesEnCirculacion: 0,
  recepcionesPorDia: [],
  recepcionesPorProducto: [],
  ultimasRecepciones: [],
};

const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function formatNumber(value) {
  return Number(value ?? 0).toLocaleString('es-GT', {
    maximumFractionDigits: 2,
  });
}

function formatDate(value) {
  if (!value) return 'Sin fecha';
  const date = new Date(value);
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function formatShortDate(value) {
  const date = new Date(value);
  return `${date.getDate()} ${MONTHS[date.getMonth()].slice(0, 3)}`;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Buenos días';
  if (hour < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

function getStatus(record) {
  if (String(record.EstadoRegistro).toUpperCase() === 'ANULADA') {
    return { label: 'Anulada', className: 'status--review' };
  }

  if (String(record.Calidad).toUpperCase() === 'REGULAR') {
    return { label: 'En revisión', className: 'status--pending' };
  }

  return { label: 'Completado', className: 'status--success' };
}

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'No fue posible cargar el dashboard.'
  );
}

export default function Dashboard() {
  const [data, setData] = useState(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get('/dashboard');
      setData(response?.data?.data ?? EMPTY_DASHBOARD);
    } catch (requestError) {
      setData(EMPTY_DASHBOARD);
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = useMemo(() => [
    {
      label: 'Recepciones',
      value: data.resumenDia.TotalRecepciones,
      percentage: data.comparacion.RecepcionesPorcentaje,
      icon: PackageCheck,
    },
    {
      label: 'Kg',
      value: formatNumber(data.resumenDia.TotalKg),
      percentage: data.comparacion.KgPorcentaje,
      icon: Scale,
    },
    {
      label: 'Envases',
      value: formatNumber(data.envasesEnCirculacion),
      percentage: data.comparacion.EnvasesPorcentaje,
      icon: Boxes,
    },
    {
      label: 'Alertas',
      value: data.alertasActivas,
      percentage: data.comparacion.AlertasPorcentaje,
      icon: Bell,
      alert: true,
    },
  ], [data]);

  const dailyData = useMemo(
    () => data.recepcionesPorDia.map((item) => ({
      dia: formatShortDate(item.Fecha),
      recepciones: Number(item.TotalRecepciones ?? 0),
    })),
    [data.recepcionesPorDia],
  );

  const productData = useMemo(
    () => data.recepcionesPorProducto.map((item) => ({
      producto: item.Producto,
      kg: Number(item.TotalKg ?? 0),
    })),
    [data.recepcionesPorProducto],
  );

  return (
    <section className="dashboard">
      <div className="welcome">
        <span className="welcome__icon">
          <Sprout size={38} />
        </span>

        <div>
          <h2>{getGreeting()}, Josmary Osorio</h2>
          <p>Datos operativos del {formatDate(data.fechaConsulta)}</p>
        </div>

        <button
          type="button"
          className="dashboard__refresh"
          onClick={loadDashboard}
          disabled={loading}
        >
          
          {loading ? 'Actualizando...' : 'Actualizar'}
        </button>
      </div>

      {error && (
        <div className="dashboard__message dashboard__message--error">
          <span>{error}</span>
          <button type="button" onClick={loadDashboard}>Reintentar</button>
        </div>
      )}

      <div className="kpi-grid">
        {cards.map((card) => {
          const direction = Number(card.percentage) < 0 ? 'down' : 'up';
          const TrendIcon = direction === 'down' ? ArrowDown : ArrowUp;
          const Icon = card.icon;

          return (
            <article className="kpi-card" key={card.label}>
              <span className={`kpi-card__icon ${card.alert ? 'kpi-card__icon--alert' : ''}`}>
                <Icon size={28} />
              </span>

              <div className="kpi-card__body">
                <span className="kpi-card__label">{card.label}</span>
                <strong>{loading ? '—' : card.value}</strong>
                <small className={`kpi-card__trend kpi-card__trend--${direction}`}>
                  <TrendIcon size={15} />
                  {Math.abs(Number(card.percentage)).toFixed(1)}% vs día anterior
                </small>
              </div>
            </article>
          );
        })}
      </div>

      <div className="chart-grid">
        <article className="panel panel--chart">
          <div className="panel__heading">
            <h3>Recepciones por día</h3>
          </div>

          <div className="chart-container">
            {dailyData.length === 0 ? (
              <div className="chart-empty">No hay recepciones para mostrar.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData}>
                  <CartesianGrid stroke="#E5E9E1" vertical={false} />
                  <XAxis dataKey="dia" tickLine={false} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="recepciones" fill="#789b4a" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>

        <article className="panel panel--chart">
          <div className="panel__heading">
            <h3>Kg por producto</h3>
          </div>

          <div className="chart-container">
            {productData.length === 0 ? (
              <div className="chart-empty">No hay productos para mostrar.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={productData}
                  layout="vertical"
                  margin={{ right: 65, left: 8 }}
                >
                  <CartesianGrid stroke="#E5E9E1" horizontal={false} />
                  <XAxis type="number" tickFormatter={formatNumber} />
                  <YAxis
                    type="category"
                    dataKey="producto"
                    width={90}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value) => [`${formatNumber(value)} kg`, 'Peso']}
                  />
                  <Bar dataKey="kg" fill="#5f8742" radius={[0, 6, 6, 0]}>
                    <LabelList
                      dataKey="kg"
                      position="right"
                      formatter={formatNumber}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>
      </div>

      <article className="panel panel--table">
        <div className="panel__heading panel__heading--table">
          <h3>Últimas recepciones</h3>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Lote</th>
                <th>Productor</th>
                <th>Producto</th>
                <th>Peso</th>
                <th>Estado</th>
              </tr>
            </thead>

            <tbody>
              {data.ultimasRecepciones.length === 0 ? (
                <tr>
                  <td colSpan={5} className="table-empty">
                    No hay recepciones registradas.
                  </td>
                </tr>
              ) : (
                data.ultimasRecepciones.slice(0, 5).map((record) => {
                  const status = getStatus(record);

                  return (
                    <tr key={record.RecepcionId || record.NumeroLote}>
                      <td>{record.NumeroLote}</td>
                      <td>{record.Productor}</td>
                      <td>{record.Producto}</td>
                      <td>{formatNumber(record.PesoKg)} kg</td>
                      <td>
                        <span className={`status ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Link className="panel__link" to="/historial">
          Ver todas las recepciones
          <ArrowRight size={17} />
        </Link>
      </article>
    </section>
  );
}