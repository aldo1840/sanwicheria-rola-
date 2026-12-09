import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * Accessible modal dialog powered by the native <dialog> element:
 * - Opened via showModal() for top-layer rendering, inert background, focus containment, and Esc close.
 * - Uses closedby="any" (with pointerdown/pointerup fallback for browsers without closedBy).
 * - Uses pure CSS overscroll-behavior: contain on dialog:modal & dialog::backdrop (no body scroll lock).
 */
export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  closedBy = 'any',
  children,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native dialog closedBy support
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || closedBy !== 'any') return;
    if (typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype) {
      return;
    }

    const isOutside = (e) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [closedBy]);

  const handleNativeClose = () => {
    if (dialogRef.current) {
      dialogRef.current.returnValue = '';
    }
    onClose?.();
  };

  return (
    <dialog
      ref={dialogRef}
      className={`rola-dialog rola-dialog--${size}`}
      aria-labelledby={titleId}
      onClose={handleNativeClose}
      {...{ closedby: closedBy }}
    >
      <div className="rola-dialog__header">
        <div>
          <h1 id={titleId} className="rola-dialog__title">
            {title}
          </h1>
          {subtitle ? <p className="rola-dialog__subtitle">{subtitle}</p> : null}
        </div>
        <button
          type="button"
          className="rola-icon-btn"
          aria-label="Cerrar ventana"
          onClick={() => dialogRef.current?.close()}
        >
          <X size={20} />
        </button>
      </div>
      <div className="rola-dialog__body">{children}</div>
    </dialog>
  );
}
