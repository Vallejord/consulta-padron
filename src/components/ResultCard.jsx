/**
 * Tarjeta con el lugar de votación cuando el DNI existe en la planilla.
 */
export default function ResultCard({ escuela, direccion, mesa }) {
  return (
    <article className="result-card" aria-live="polite">
      <h2 className="result-card__title">Tu lugar de votación</h2>
      <dl className="result-card__list">
        <div className="result-card__item">
          <dt>Escuela</dt>
          <dd>{escuela}</dd>
        </div>
        <div className="result-card__item">
          <dt>Dirección</dt>
          <dd>{direccion}</dd>
        </div>
        <div className="result-card__item">
          <dt>Mesa</dt>
          <dd>{mesa}</dd>
        </div>
      </dl>
    </article>
  );
}
