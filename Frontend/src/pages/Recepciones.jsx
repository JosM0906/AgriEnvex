import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ClipboardPlus,
  Container,
  Leaf,
  LoaderCircle,
  MessageSquareText,
  PackagePlus,
  RotateCcw,
  Save,
  ShieldCheck,
  Tag,
  UserRound,
  Weight,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { obtenerCatalogosRecepcion } from '../services/catalogoService';
import { registrarRecepcion } from '../services/recepcionService';

const initialForm = {
  productorId: '',
  productoId: '',
  responsableId: '',
  numeroLote: '',
  pesoKg: '',
  calidad: '',
  envasesEntregados: '',
  envasesDevueltos: '',
  observaciones: '',
};

function getErrorMessage(error) {
  return (
    error?.response?.data?.message ||
    error?.message ||
    'No fue posible registrar la recepción.'
  );
}

export default function Recepciones() {
  const [form, setForm] = useState(initialForm);
  const [catalogos, setCatalogos] = useState({
    productores: [],
    productos: [],
    responsables: [],
  });
  const [loadingCatalogs, setLoadingCatalogs] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({
    type: '',
    text: '',
  });

  useEffect(() => {
    const loadCatalogs = async () => {
      setLoadingCatalogs(true);
      setMessage({ type: '', text: '' });

      try {
        const data = await obtenerCatalogosRecepcion();
        setCatalogos(data);
      } catch (error) {
        setMessage({
          type: 'error',
          text: getErrorMessage(error),
        });
      } finally {
        setLoadingCatalogs(false);
      }
    };

    loadCatalogs();
  }, []);

  const selectedProduct = useMemo(
    () =>
      catalogos.productos.find(
        (producto) =>
          String(producto.ProductoId) ===
          String(form.productoId),
      ),
    [catalogos.productos, form.productoId],
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));

    if (message.text) {
      setMessage({ type: '', text: '' });
    }
  };

  const validateForm = () => {
    if (
      !form.productorId ||
      !form.productoId ||
      !form.responsableId ||
      !form.numeroLote.trim() ||
      !form.pesoKg ||
      !form.calidad
    ) {
      return 'Completa todos los campos obligatorios.';
    }

    const peso = Number(form.pesoKg);
    const entregados = Number(form.envasesEntregados || 0);
    const devueltos = Number(form.envasesDevueltos || 0);

    if (!Number.isFinite(peso) || peso <= 0) {
      return 'El peso debe ser mayor que cero.';
    }

    if (
      selectedProduct &&
      (peso < Number(selectedProduct.PesoMinimoKg) ||
        peso > Number(selectedProduct.PesoMaximoKg))
    ) {
      return `El peso permitido para ${selectedProduct.Nombre} es de ${selectedProduct.PesoMinimoKg} a ${selectedProduct.PesoMaximoKg} kg.`;
    }

    if (
      !Number.isInteger(entregados) ||
      !Number.isInteger(devueltos) ||
      entregados < 0 ||
      devueltos < 0
    ) {
      return 'Las cantidades de envases deben ser números enteros positivos.';
    }

    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const validationError = validateForm();

    if (validationError) {
      setMessage({
        type: 'error',
        text: validationError,
      });
      return;
    }

    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const payload = {
        productorId: Number(form.productorId),
        productoId: Number(form.productoId),
        responsableId: Number(form.responsableId),
        numeroLote: form.numeroLote.trim(),
        pesoKg: Number(form.pesoKg),
        calidad: form.calidad,
        envasesEntregados: Number(
          form.envasesEntregados || 0,
        ),
        envasesDevueltos: Number(
          form.envasesDevueltos || 0,
        ),
        observaciones:
          form.observaciones.trim() || null,
      };

      const response = await registrarRecepcion(payload);

      setMessage({
        type: 'success',
        text:
          response?.message ||
          'Recepción registrada correctamente.',
      });

      setForm((current) => ({
        ...initialForm,
        responsableId: current.responsableId,
      }));
    } catch (error) {
      setMessage({
        type: 'error',
        text: getErrorMessage(error),
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="reception-page">
      <header className="reception-header">
        <span className="reception-header__icon">
          <ClipboardPlus size={39} strokeWidth={1.6} />
        </span>

        <div className="reception-header__content">
          <div className="reception-header__title-row">
            <h2>Nueva recepción</h2>

            <span className="operation-status">
              <span className="operation-status__dot" />
              Operación activa
            </span>
          </div>

          <p>Registro rápido de materia prima</p>
        </div>
      </header>

      {message.text && (
        <div
          className={`reception-message reception-message--${message.type}`}
          role={message.type === 'error' ? 'alert' : 'status'}
        >
          {message.type === 'success' ? (
            <CheckCircle2 size={20} />
          ) : (
            <AlertCircle size={20} />
          )}

          <span>{message.text}</span>
        </div>
      )}

      <form
        className="reception-form"
        onSubmit={handleSubmit}
      >
        <div className="reception-form__columns">
          <article className="reception-card">
            <div className="reception-card__heading">
              <span className="reception-card__heading-icon">
                <UserRound size={27} strokeWidth={1.7} />
              </span>

              <h3>Información</h3>
              <span className="reception-card__line" />

              <Leaf
                className="reception-card__leaf"
                size={19}
                fill="currentColor"
                strokeWidth={1.4}
              />
            </div>

            <div className="reception-fields">
              <label className="reception-field">
                <span>Productor *</span>

                <div className="reception-control">
                  <UserRound size={21} strokeWidth={1.6} />

                  <select
                    name="productorId"
                    value={form.productorId}
                    onChange={handleChange}
                    disabled={loadingCatalogs || saving}
                    required
                  >
                    <option value="">
                      {loadingCatalogs
                        ? 'Cargando productores...'
                        : 'Seleccione un productor'}
                    </option>

                    {catalogos.productores.map(
                      (productor) => (
                        <option
                          key={productor.ProductorId}
                          value={productor.ProductorId}
                        >
                          {productor.Nombre}
                        </option>
                      ),
                    )}
                  </select>

                  <ChevronDown
                    className="reception-control__arrow"
                    size={19}
                  />
                </div>
              </label>

              <label className="reception-field">
                <span>Producto *</span>

                <div className="reception-control">
                  <Leaf
                    size={21}
                    fill="currentColor"
                    strokeWidth={1.4}
                  />

                  <select
                    name="productoId"
                    value={form.productoId}
                    onChange={handleChange}
                    disabled={loadingCatalogs || saving}
                    required
                  >
                    <option value="">
                      {loadingCatalogs
                        ? 'Cargando productos...'
                        : 'Seleccione un producto'}
                    </option>

                    {catalogos.productos.map(
                      (producto) => (
                        <option
                          key={producto.ProductoId}
                          value={producto.ProductoId}
                        >
                          {producto.Nombre}
                        </option>
                      ),
                    )}
                  </select>

                  <ChevronDown
                    className="reception-control__arrow"
                    size={19}
                  />
                </div>

                {selectedProduct && (
                  <small className="reception-field__help">
                    Peso permitido:{' '}
                    {selectedProduct.PesoMinimoKg}–{' '}
                    {selectedProduct.PesoMaximoKg} kg
                  </small>
                )}
              </label>

              <label className="reception-field">
                <span>Responsable *</span>

                <div className="reception-control">
                  <UserRound size={21} strokeWidth={1.6} />

                  <select
                    name="responsableId"
                    value={form.responsableId}
                    onChange={handleChange}
                    disabled={loadingCatalogs || saving}
                    required
                  >
                    <option value="">
                      {loadingCatalogs
                        ? 'Cargando responsables...'
                        : 'Seleccione un responsable'}
                    </option>

                    {catalogos.responsables.map(
                      (responsable) => (
                        <option
                          key={responsable.ResponsableId}
                          value={responsable.ResponsableId}
                        >
                          {responsable.Nombre} —{' '}
                          {responsable.Puesto}
                        </option>
                      ),
                    )}
                  </select>

                  <ChevronDown
                    className="reception-control__arrow"
                    size={19}
                  />
                </div>
              </label>

              <label className="reception-field">
                <span>Número de lote *</span>

                <div className="reception-control">
                  <Tag size={21} strokeWidth={1.6} />

                  <input
                    name="numeroLote"
                    value={form.numeroLote}
                    onChange={handleChange}
                    placeholder="Ej. AE-2026-001"
                    maxLength={40}
                    disabled={saving}
                    required
                  />
                </div>
              </label>

              <label className="reception-field">
                <span>Peso *</span>

                <div className="reception-control reception-control--unit">
                  <Weight size={21} strokeWidth={1.6} />

                  <input
                    type="number"
                    name="pesoKg"
                    min="0.01"
                    step="0.01"
                    value={form.pesoKg}
                    onChange={handleChange}
                    placeholder="Ingrese el peso"
                    disabled={saving}
                    required
                  />

                  <span className="reception-control__unit">
                    kg
                  </span>
                </div>
              </label>

              <label className="reception-field">
                <span>Calidad *</span>

                <div className="reception-control">
                  <ShieldCheck size={21} strokeWidth={1.6} />

                  <select
                    name="calidad"
                    value={form.calidad}
                    onChange={handleChange}
                    disabled={saving}
                    required
                  >
                    <option value="">
                      Seleccione la calidad
                    </option>
                    <option value="EXCELENTE">
                      Excelente
                    </option>
                    <option value="BUENA">Buena</option>
                    <option value="REGULAR">Regular</option>
                    <option value="RECHAZADA">
                      Rechazada
                    </option>
                  </select>

                  <ChevronDown
                    className="reception-control__arrow"
                    size={19}
                  />
                </div>
              </label>
            </div>
          </article>

          <article className="reception-card">
            <div className="reception-card__heading">
              <span className="reception-card__heading-icon">
                <Container size={26} strokeWidth={1.7} />
              </span>

              <h3>Envases</h3>
              <span className="reception-card__line" />

              <Leaf
                className="reception-card__leaf"
                size={19}
                fill="currentColor"
                strokeWidth={1.4}
              />
            </div>

            <div className="reception-fields reception-fields--containers">
              <label className="reception-field">
                <span>Entregados</span>

                <div className="reception-control">
                  <PackagePlus size={21} strokeWidth={1.6} />

                  <input
                    type="number"
                    name="envasesEntregados"
                    min="0"
                    step="1"
                    value={form.envasesEntregados}
                    onChange={handleChange}
                    placeholder="Ingrese cantidad"
                    disabled={saving}
                  />
                </div>
              </label>

              <label className="reception-field">
                <span>Devueltos</span>

                <div className="reception-control">
                  <RotateCcw size={21} strokeWidth={1.6} />

                  <input
                    type="number"
                    name="envasesDevueltos"
                    min="0"
                    step="1"
                    value={form.envasesDevueltos}
                    onChange={handleChange}
                    placeholder="Ingrese cantidad"
                    disabled={saving}
                  />
                </div>
              </label>

              <label className="reception-field reception-field--textarea">
                <span>Observaciones</span>

                <div className="reception-control reception-control--textarea">
                  <MessageSquareText
                    size={21}
                    strokeWidth={1.6}
                  />

                  <textarea
                    name="observaciones"
                    value={form.observaciones}
                    onChange={handleChange}
                    placeholder="Ingrese observaciones (opcional)"
                    rows={5}
                    maxLength={300}
                    disabled={saving}
                  />
                </div>
              </label>
            </div>
          </article>
        </div>

        <button
          className="save-reception-button"
          type="submit"
          disabled={saving || loadingCatalogs}
        >
          {saving ? (
            <LoaderCircle
              className="is-spinning"
              size={31}
              strokeWidth={1.8}
            />
          ) : (
            <Save size={31} strokeWidth={1.8} />
          )}

          <span>
            {saving
              ? 'Guardando recepción...'
              : 'Guardar recepción'}
          </span>
        </button>

        <div
          className="reception-bottom-ornament"
          aria-hidden="true"
        >
          <Leaf
            size={22}
            fill="currentColor"
            strokeWidth={1.4}
          />
        </div>
      </form>
    </section>
  );
}