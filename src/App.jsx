import { useState, useEffect, useCallback } from 'react';
import SearchForm from './components/SearchForm.jsx';
import ResultCard from './components/ResultCard.jsx';
import {
  fetchSheetRows,
  rowsToRegistros,
  buscarPorDni,
  leerCacheResultado,
  guardarCacheResultado,
} from './services/googleSheets.js';

/**
 * App principal:
 * - Al montar: carga UNA vez los datos de la hoja (en memoria).
 * - Las búsquedas se hacen contra ese array; opcionalmente usa cache localStorage 10 min.
 */

const MSG_NO_REGISTRADO =
  'DNI no registrado. Consultar en delegación.';

export default function App() {
  const [registros, setRegistros] = useState([]);
  const [cargandoHoja, setCargandoHoja] = useState(true);
  const [errorHoja, setErrorHoja] = useState(null);

  const [ultimoDni, setUltimoDni] = useState(null);
  const [buscando, setBuscando] = useState(false);
  const [resultado, setResultado] = useState(null);
  /** 'ok' | 'no_encontrado' | null */
  const [estadoBusqueda, setEstadoBusqueda] = useState(null);

  // Carga inicial: una sola petición a Google Sheets
  useEffect(() => {
    let cancelado = false;

    async function cargar() {
      setCargandoHoja(true);
      setErrorHoja(null);
      try {
        const rows = await fetchSheetRows();
        if (cancelado) return;
        const lista = rowsToRegistros(rows);
        setRegistros(lista);
      } catch (err) {
        if (cancelado) return;
        setErrorHoja(err.message || 'Error al cargar los datos.');
        setRegistros([]);
      } finally {
        if (!cancelado) setCargandoHoja(false);
      }
    }

    cargar();
    return () => {
      cancelado = true;
    };
  }, []);

  const handleBuscar = useCallback(
    (dniNormalizado) => {
      if (cargandoHoja || errorHoja) return;

      setUltimoDni(dniNormalizado);
      setBuscando(true);
      setEstadoBusqueda(null);
      setResultado(null);

      // Simulamos un tick de "loading" para UX clara (búsqueda en memoria es instantánea)
      requestAnimationFrame(() => {
        const cached = leerCacheResultado(dniNormalizado);
        if (cached) {
          setBuscando(false);
          if (cached.encontrado && cached.registro) {
            setResultado(cached.registro);
            setEstadoBusqueda('ok');
          } else {
            setEstadoBusqueda('no_encontrado');
          }
          return;
        }

        const encontrado = buscarPorDni(registros, dniNormalizado);
        setBuscando(false);

        if (encontrado) {
          guardarCacheResultado(dniNormalizado, true, encontrado);
          setResultado(encontrado);
          setEstadoBusqueda('ok');
        } else {
          guardarCacheResultado(dniNormalizado, false, null);
          setEstadoBusqueda('no_encontrado');
        }
      });
    },
    [cargandoHoja, errorHoja, registros]
  );

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">Consulta de lugar de votación</h1>
        <p className="app__subtitle">
          Ingresá tu DNI para ver escuela, dirección y mesa asignada.
        </p>
      </header>

      <main className="app__main">
        {cargandoHoja && (
          <p className="app__status app__status--loading" role="status">
            Cargando padrón…
          </p>
        )}

        {errorHoja && !cargandoHoja && (
          <div className="app__alert app__alert--error" role="alert">
            <strong>No se pudieron cargar los datos.</strong>
            <p>{errorHoja}</p>
          </div>
        )}

        {!cargandoHoja && !errorHoja && (
          <>
            <SearchForm
              onBuscar={handleBuscar}
              busquedaEnProgreso={buscando}
              deshabilitado={false}
            />

            {buscando && (
              <p className="app__status app__status--loading" role="status">
                Buscando…
              </p>
            )}

            {!buscando && estadoBusqueda === 'ok' && resultado && (
              <ResultCard
                escuela={resultado.escuela}
                direccion={resultado.direccion}
                mesa={resultado.mesa}
              />
            )}

            {!buscando && estadoBusqueda === 'no_encontrado' && ultimoDni && (
              <p className="app__msg app__msg--warn" role="status">
                {MSG_NO_REGISTRADO}
              </p>
            )}
          </>
        )}
      </main>

      <footer className="app__footer">
        <small>Información provista por el sindicato. Uso interno.</small>
      </footer>
    </div>
  );
}
