import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Formulario de búsqueda por DNI.
 * - Solo números, entre 7 y 8 dígitos.
 * - Debounce de 300 ms en el valor del input (evita trabajo innecesario al tipear rápido).
 */

const DEBOUNCE_MS = 300;

function soloDigitos(val) {
  return val.replace(/\D/g, '');
}

export default function SearchForm({
  onBuscar,
  busquedaEnProgreso,
  deshabilitado,
}) {
  const [inputValue, setInputValue] = useState('');
  const [debouncedDni, setDebouncedDni] = useState('');
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      const limpio = soloDigitos(inputValue).slice(0, 8);
      setDebouncedDni(limpio);
    }, DEBOUNCE_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [inputValue]);

  const handleChange = useCallback((e) => {
    const limpio = soloDigitos(e.target.value).slice(0, 8);
    setInputValue(limpio);
  }, []);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      // Al enviar usamos el valor ya tipeado (sin esperar el debounce) para no perder el último dígito.
      const dni = soloDigitos(inputValue).slice(0, 8);
      if (dni.length < 7 || dni.length > 8) {
        return;
      }
      onBuscar(dni);
    },
    [inputValue, onBuscar]
  );

  const dniValido =
    soloDigitos(inputValue).length >= 7 &&
    soloDigitos(inputValue).length <= 8;

  return (
    <form className="search-form" onSubmit={handleSubmit} noValidate>
      <label htmlFor="dni-input" className="search-form__label">
        DNI (sin puntos)
      </label>
      <div className="search-form__row">
        <input
          id="dni-input"
          name="dni"
          type="tel"
          inputMode="numeric"
          autoComplete="off"
          maxLength={8}
          placeholder="Ej: 12345678"
          className="search-form__input"
          value={inputValue}
          onChange={handleChange}
          disabled={deshabilitado}
          aria-invalid={inputValue.length > 0 && !dniValido}
          aria-describedby="dni-hint"
        />
        <button
          type="submit"
          className="search-form__button"
          disabled={deshabilitado || busquedaEnProgreso || !dniValido}
        >
          {busquedaEnProgreso ? 'Buscando…' : 'Consultar'}
        </button>
      </div>
      <p id="dni-hint" className="search-form__hint">
        Ingresá entre 7 y 8 dígitos numéricos.
      </p>
    </form>
  );
}
