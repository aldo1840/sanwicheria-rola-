import { useEffect, useState } from 'react';
import {
  Bike,
  CheckCircle2,
  ExternalLink,
  Minus,
  Plus,
  Store,
  Trash2,
} from 'lucide-react';
import { ModalDialog } from './ModalDialog.jsx';
import { WhatsAppIcon } from './RolaIcons.jsx';
import { api } from '../lib/api.js';
import { formatPrice } from '../lib/format.js';

export function CartModal({
  open,
  onClose,
  items,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  branches,
  selectedBranchId,
  onSelectBranch,
  isStoreOpen,
}) {
  const [deliveryMode, setDeliveryMode] = useState('delivery');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('efectivo');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmation, setConfirmation] = useState(null);

  const activeBranch =
    branches.find((b) => b.id === selectedBranchId) || branches[0] || null;

  useEffect(() => {
    if (!open) {
      setError('');
    }
  }, [open]);

  useEffect(() => {
    if (activeBranch && !activeBranch.hasDelivery && deliveryMode === 'delivery') {
      setDeliveryMode('retiro');
    }
  }, [activeBranch, deliveryMode]);

  const subtotal = items.reduce((sum, item) => {
    const extrasSum = (item.extras || []).reduce((a, ex) => a + Number(ex.price || 0), 0);
    return sum + (Number(item.unitPrice) + extrasSum) * item.quantity;
  }, 0);

  const deliveryFee =
    deliveryMode === 'delivery' ? Number(activeBranch?.deliveryFee || 0) : 0;
  const total = subtotal + deliveryFee;

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');

    if (!items.length) {
      setError('Agregá al menos un producto antes de enviar el pedido.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        branchId: activeBranch?.id,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        deliveryMode,
        address: deliveryMode === 'delivery' ? address.trim() : '',
        paymentMethod,
        notes: notes.trim(),
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          aderezos: item.aderezos || [],
          extraIds: (item.extras || []).map((ex) => ex.id),
          note: item.note || '',
        })),
      };

      const data = await api.createOrder(payload);
      setConfirmation(data);
      onClearCart();
    } catch (err) {
      setError(err.message || 'No pudimos registrar el pedido. Probá nuevamente.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseAll = () => {
    setConfirmation(null);
    setError('');
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleCloseAll}
      title={confirmation ? '¡Pedido listo para WhatsApp!' : 'Tu Pedido'}
      subtitle={
        confirmation
          ? `Código ${confirmation.order.orderNumber} · ${confirmation.order.branchName}`
          : activeBranch
            ? `${activeBranch.name} · ${activeBranch.address}`
            : undefined
      }
      size="lg"
    >
      {confirmation ? (
        <div style={{ textAlign: 'center', padding: '0.6rem 0 0.4rem' }}>
          <CheckCircle2
            size={54}
            style={{ color: 'var(--green)', margin: '0 auto 0.8rem' }}
          />
          <p style={{ margin: '0 0 0.4rem', fontSize: '1.05rem', fontWeight: 700 }}>
            Registramos tu pedido {confirmation.order.orderNumber} por{' '}
            {formatPrice(confirmation.order.total)}.
          </p>
          <p style={{ margin: '0 0 1.4rem', color: 'var(--cream-muted)', fontSize: '0.92rem' }}>
            Hacé clic en el botón de abajo para enviarlo por WhatsApp a Rola Sanguchería y
            confirmar el tiempo de entrega.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
            <a
              href={confirmation.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--whatsapp btn--block"
            >
              <WhatsAppIcon size={20} />
              Enviar pedido por WhatsApp ahora
              <ExternalLink size={16} />
            </a>
            <button
              type="button"
              className="btn btn--outline btn--block"
              onClick={handleCloseAll}
            >
              Volver al menú
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '1.6rem 0.5rem' }}>
          <p style={{ margin: '0 0 1rem', color: 'var(--cream-muted)' }}>
            Todavía no sumaste ningún sánguche ni bebida a tu pedido.
          </p>
          <button type="button" className="btn btn--cream" onClick={handleCloseAll}>
            Explorar el Menú
          </button>
        </div>
      ) : (
        <form onSubmit={handleCheckout}>
          {!isStoreOpen ? (
            <div className="alert alert--error" role="status">
              En este momento el local figura cerrado, pero podés dejar tu consulta por WhatsApp.
            </div>
          ) : null}

          <div className="cart-list">
            {items.map((item) => {
              const extrasSum = (item.extras || []).reduce(
                (a, ex) => a + Number(ex.price || 0),
                0
              );
              const lineTotal = (Number(item.unitPrice) + extrasSum) * item.quantity;
              return (
                <div key={item.key} className="cart-item">
                  <div className="cart-item__top">
                    <div>
                      <div className="cart-item__name">{item.name}</div>
                      {item.aderezos?.length > 0 ? (
                        <div className="cart-item__meta">
                          Aderezos: {item.aderezos.join(', ')}
                        </div>
                      ) : null}
                      {item.extras?.length > 0 ? (
                        <div className="cart-item__meta">
                          Extras: {item.extras.map((ex) => ex.name).join(', ')}
                        </div>
                      ) : null}
                      {item.note ? (
                        <div className="cart-item__meta">Nota: {item.note}</div>
                      ) : null}
                    </div>
                    <button
                      type="button"
                      className="rola-icon-btn"
                      style={{ width: 32, height: 32 }}
                      aria-label={`Quitar ${item.name}`}
                      onClick={() => onRemoveItem(item.key)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <div className="cart-item__bottom">
                    <div className="qty-control">
                      <button
                        type="button"
                        aria-label="Restar unidad"
                        onClick={() => onUpdateQty(item.key, item.quantity - 1)}
                      >
                        <Minus size={14} />
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label="Sumar unidad"
                        onClick={() => onUpdateQty(item.key, item.quantity + 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>
                    <strong style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>
                      {formatPrice(lineTotal)}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>

          {branches.length > 1 ? (
            <div className="field">
              <label htmlFor="checkout-branch">Sucursal</label>
              <select
                id="checkout-branch"
                className="select"
                value={activeBranch?.id || ''}
                onChange={(e) => onSelectBranch(e.target.value)}
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} — {b.address}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="field">
            <label>¿Cómo recibís tu pedido?</label>
            <div className="segment-control">
              {activeBranch?.hasDelivery !== false ? (
                <button
                  type="button"
                  className={`segment-btn ${deliveryMode === 'delivery' ? 'segment-btn--active' : ''}`}
                  onClick={() => setDeliveryMode('delivery')}
                >
                  <Bike size={18} />
                  Delivery
                </button>
              ) : null}
              {activeBranch?.hasPickup !== false ? (
                <button
                  type="button"
                  className={`segment-btn ${deliveryMode === 'retiro' ? 'segment-btn--active' : ''}`}
                  onClick={() => setDeliveryMode('retiro')}
                >
                  <Store size={18} />
                  Retiro por el local
                </button>
              ) : null}
            </div>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="checkout-name">Tu nombre *</label>
              <input
                id="checkout-name"
                name="fullname"
                type="text"
                className="input"
                autoComplete="name"
                enterKeyHint="next"
                required
                data-error="checkout-name-error"
                placeholder="Ej: Facundo"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <div id="checkout-name-error" className="field-error">
                <span role="img" aria-label="Error">⚠</span> Ingresá tu nombre para el pedido.
              </div>
            </div>

            <div className="field">
              <label htmlFor="checkout-phone">Tu WhatsApp / Teléfono</label>
              <input
                id="checkout-phone"
                name="tel"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                enterKeyHint="next"
                className="input"
                placeholder="Ej: 3876-..."
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>
          </div>

          {deliveryMode === 'delivery' ? (
            <div className="field">
              <label htmlFor="checkout-address">Dirección de envío *</label>
              <input
                id="checkout-address"
                name="street-address"
                type="text"
                autoComplete="street-address"
                enterKeyHint="next"
                required
                data-error="checkout-address-error"
                className="input"
                placeholder="Calle, número y referencia (Ej: Barrio Centro, casa rejas negras)"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <div id="checkout-address-error" className="field-error">
                <span role="img" aria-label="Error">⚠</span> Ingresá tu dirección para el delivery.
              </div>
            </div>
          ) : (
            <div className="alert" style={{ marginBottom: '1rem' }}>
              <Store size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Retirás por <strong>{activeBranch?.address}</strong> ({activeBranch?.city}).
              </span>
            </div>
          )}

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="checkout-payment">Forma de pago</label>
              <select
                id="checkout-payment"
                className="select"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="efectivo">Efectivo</option>
                <option value="transferencia">Transferencia</option>
              </select>
            </div>

            <div className="field">
              <label htmlFor="checkout-notes">Aclaración general (opcional)</label>
              <input
                id="checkout-notes"
                type="text"
                enterKeyHint="done"
                className="input"
                placeholder="Ej: Con cambio de $20.000"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          <div className="order-summary-box">
            <div className="order-summary-row">
              <span>Subtotal</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            {deliveryMode === 'delivery' ? (
              <div className="order-summary-row">
                <span>Delivery ({activeBranch?.name})</span>
                <span>{deliveryFee > 0 ? formatPrice(deliveryFee) : 'A coordinar'}</span>
              </div>
            ) : null}
            <div className="order-summary-row order-summary-row--total">
              <span>Total estimado</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          {error ? (
            <div className="alert alert--error" role="alert">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn--whatsapp btn--block"
          >
            <WhatsAppIcon size={20} />
            {submitting ? 'Armando tu pedido...' : 'Confirmar y enviar por WhatsApp'}
          </button>
        </form>
      )}
    </ModalDialog>
  );
}
