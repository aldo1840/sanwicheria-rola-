/**
 * Synchronizes aria-invalid and aria-describedby with CSS :user-invalid
 * and provides a WeakMap-based fallback when :user-invalid is unavailable.
 */
export function initAccessibleFormValidation() {
  if (typeof document === 'undefined') return;

  const supportsUserInvalid =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('selector(:user-invalid)');

  const linkError = (el, shown) => {
    const errorId = el.dataset?.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  if (supportsUserInvalid) {
    const flagged = new WeakSet();
    const syncAria = (el) => {
      if (!el?.matches?.('input, select, textarea')) return;
      const invalid = el.matches(':user-invalid');
      if (invalid) {
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
      }
    };

    document.addEventListener('blur', (e) => syncAria(e.target), true);
    document.addEventListener('input', (e) => {
      if (e.target?.hasAttribute?.('aria-invalid')) syncAria(e.target);
    });
    document.addEventListener('change', (e) => syncAria(e.target), true);
    document.addEventListener('invalid', (e) => syncAria(e.target), true);
    document.addEventListener(
      'reset',
      (e) => {
        if (!e.target?.elements) return;
        setTimeout(() => [...e.target.elements].forEach((el) => syncAria(el)));
      },
      true
    );
    return;
  }

  // Fallback for browsers without :user-invalid
  const dirtyState = new WeakMap();
  const updateFallback = (input) => {
    if (!input.validity) return;
    const isValid = input.validity.valid;
    input.classList.toggle('user-invalid-fallback', !isValid);
    input.classList.toggle('user-valid-fallback', isValid);
    input.setAttribute('aria-invalid', isValid ? 'false' : 'true');
    linkError(input, !isValid);
  };

  document.addEventListener(
    'invalid',
    (e) => {
      const input = e.target;
      if (!input?.checkValidity) return;
      dirtyState.set(input, { hasInteracted: true, hasBlurred: true });
      updateFallback(input);
    },
    true
  );

  document.addEventListener(
    'blur',
    (e) => {
      const input = e.target;
      if (!input?.checkValidity) return;
      const st = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
      st.hasBlurred = true;
      dirtyState.set(input, st);
      if (st.hasInteracted) updateFallback(input);
    },
    true
  );

  document.addEventListener('input', (e) => {
    const input = e.target;
    if (!input?.checkValidity) return;
    const st = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
    st.hasInteracted = true;
    dirtyState.set(input, st);
    if (st.hasBlurred) updateFallback(input);
  });
}
