import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { ModalDialog } from './ModalDialog.jsx';
import { ProductGlyph, SqueezeBottleIcon } from './RolaIcons.jsx';
import { assetUrl, formatPrice } from '../lib/format.js';

export function ProductModal({ product, aderezos, addonExtras, open, onClose, onAddToCart }) {
  const [quantity, setQuantity] = useState(1);
  const [selectedAderezos, setSelectedAderezos] = useState([]);
  const [selectedExtraIds, setSelectedExtraIds] = useState([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (open && product) {
      setQuantity(1);
      setSelectedAderezos([]);
      setSelectedExtraIds([]);
      setNote('');
    }
  }, [open, product?.id]);

  if (!product) return null;

  const toggleAderezo = (name) => {
    setSelectedAderezos((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const toggleExtra = (id) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const chosenExtras = addonExtras.filter((e) => selectedExtraIds.includes(e.id));
  const extrasSum = chosenExtras.reduce((acc, item) => acc + Number(item.price || 0), 0);
  const unitTotal = Number(product.price || 0) + extrasSum;
  const lineTotal = unitTotal * quantity;

  const handleSubmit = (e) => {
    e.preventDefault();
    onAddToCart({
      key: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: product.id,
      name: product.name,
      unitPrice: Number(product.price || 0),
      quantity,
      aderezos: product.allowAderezos ? selectedAderezos : [],
      extras: product.allowExtras
        ? chosenExtras.map((ex) => ({ id: ex.id, name: ex.name, price: Number(ex.price) }))
        : [],
      note: note.trim(),
    });
    onClose();
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={product.name}
      subtitle={product.includesFries ? 'Incluye porción de papas fritas' : undefined}
      size="md"
    >
      <form onSubmit={handleSubmit}>
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            alignItems: 'center',
            marginBottom: '1.15rem',
            paddingBottom: '1rem',
            borderBottom: '1px solid var(--cream-faint)',
          }}
        >
          {product.image ? (
            <img
              src={assetUrl(product.image)}
              alt={product.name}
              width="120"
              height="90"
              style={{
                width: 108,
                height: 82,
                objectFit: 'cover',
                borderRadius: 12,
                border: '1px solid var(--cream-line)',
                flexShrink: 0,
              }}
            />
          ) : (
            <div className="product-card__glyph-circle" style={{ flexShrink: 0 }}>
              <ProductGlyph type={product.iconType} size={30} />
            </div>
          )}
          <div>
            {product.description ? (
              <p style={{ margin: '0 0 0.35rem', fontSize: '0.9rem', color: 'var(--cream-2)' }}>
                {product.description}
              </p>
            ) : null}
            <strong
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.5rem',
                letterSpacing: '0.02em',
              }}
            >
              {formatPrice(product.price)}
            </strong>
          </div>
        </div>

        {product.allowAderezos && aderezos.length > 0 ? (
          <div className="field">
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <SqueezeBottleIcon size={18} />
              Elegí tus aderezos (sin cargo)
            </label>
            <div className="check-grid">
              {aderezos.map((ad) => (
                <label key={ad.id} className="check-chip">
                  <input
                    type="checkbox"
                    checked={selectedAderezos.includes(ad.name)}
                    onChange={() => toggleAderezo(ad.name)}
                  />
                  <span>{ad.name}</span>
                </label>
              ))}
            </div>
          </div>
        ) : null}

        {product.allowExtras && addonExtras.length > 0 ? (
          <div className="field">
            <label>¿Querés sumar extras?</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
              {addonExtras.map((extra) => (
                <label key={extra.id} className="addon-row">
                  <span className="addon-row__left">
                    <input
                      type="checkbox"
                      checked={selectedExtraIds.includes(extra.id)}
                      onChange={() => toggleExtra(extra.id)}
                    />
                    <span>{extra.name}</span>
                  </span>
                  <span className="addon-row__price">+ {formatPrice(extra.price)}</span>
                </label>
              ))}
            </div>
          </div>
        ) : null}

        <div className="field">
          <label htmlFor="product-custom-note">Aclaraciones para cocina (opcional)</label>
          <input
            id="product-custom-note"
            type="text"
            className="input"
            maxLength={160}
            placeholder="Ej: Sin tomate, huevo bien cocido, poco ají..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.9rem',
            marginTop: '1.2rem',
            paddingTop: '1rem',
            borderTop: '1px solid var(--cream-line)',
          }}
        >
          <div className="qty-control" aria-label="Cantidad">
            <button
              type="button"
              aria-label="Restar cantidad"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              <Minus size={15} />
            </button>
            <span>{quantity}</span>
            <button
              type="button"
              aria-label="Sumar cantidad"
              onClick={() => setQuantity((q) => Math.min(20, q + 1))}
            >
              <Plus size={15} />
            </button>
          </div>

          <button type="submit" className="btn btn--cream" style={{ flex: '1 1 200px' }}>
            <ShoppingBag size={18} />
            Agregar al pedido · {formatPrice(lineTotal)}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
