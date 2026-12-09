export function formatPrice(amount) {
  const num = Number(amount || 0);
  return `$${num.toLocaleString('es-AR')}`;
}

export function formatOrderDate(iso) {
  try {
    return new Intl.DateTimeFormat('es-AR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function cleanWhatsAppUrl(phone, text = '') {
  const digits = String(phone || '5493876623597').replace(/\D/g, '');
  if (!text) return `https://wa.me/${digits}`;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/**
 * Resolves static public asset paths cleanly for both root servers (/)
 * and GitHub Pages subpaths (https://user.github.io/repo/).
 */
export function assetUrl(src = '') {
  if (!src) return '';
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:') ||
    src.startsWith('blob:') ||
    src.startsWith('./')
  ) {
    return src;
  }
  if (src.startsWith('/images/') || src.startsWith('/favicon')) {
    return `.${src}`;
  }
  return src;
}
