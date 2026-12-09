import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { api } from '../lib/api.js';
import { assetUrl } from '../lib/format.js';

export function AdminLogin({ onSuccess, onBackToStore }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await api.login(email, password);
      onSuccess(data.admin);
    } catch (err) {
      setError(err.message || 'No se pudo iniciar sesión.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="admin-login-page">
      <div className="admin-login-card">
        <div className="admin-login-card__brand">
          <img
            src={assetUrl('/images/rola-logo.png')}
            alt="Rola Sanguchería"
            width="92"
            height="92"
            className="admin-login-card__logo"
          />
          <h1 className="admin-login-card__title">Panel Administrador</h1>
          <p className="admin-login-card__sub">
            Ingresá con tu cuenta para gestionar el menú, precios, bebidas, extras y sucursales.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="admin-email">Correo electrónico</label>
            <input
              id="admin-email"
              name="email"
              type="email"
              autoComplete="username"
              spellCheck={false}
              enterKeyHint="next"
              required
              autoFocus
              data-error="admin-email-error"
              className="input"
              placeholder="admin@rolasangucheria.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <div id="admin-email-error" className="field-error">
              <span role="img" aria-label="Error">⚠</span> Ingresá un correo válido (ej: admin@rolasangucheria.com).
            </div>
          </div>

          <div className="field">
            <label htmlFor="admin-password">Contraseña</label>
            <div className="input-password-wrap">
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                enterKeyHint="done"
                required
                data-error="admin-password-error"
                className="input"
                placeholder="Tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="input-password-toggle"
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div id="admin-password-error" className="field-error">
              <span role="img" aria-label="Error">⚠</span> Ingresá tu contraseña de administrador.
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
            className="btn btn--cream btn--block"
            style={{ marginTop: '0.4rem' }}
          >
            <Lock size={16} />
            {submitting ? 'Ingresando...' : 'Ingresar al Panel'}
          </button>
        </form>

        <div
          style={{
            marginTop: '1.35rem',
            paddingTop: '1.1rem',
            borderTop: '1px solid var(--cream-faint)',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <button type="button" className="btn btn--ghost btn--sm" onClick={onBackToStore}>
            <ArrowLeft size={15} />
            Volver a la página del local
          </button>
        </div>
      </div>
    </main>
  );
}
