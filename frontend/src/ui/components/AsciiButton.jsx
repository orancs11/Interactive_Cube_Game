/** A button drawn like the rest of the game: `[ LABEL ]`. */
export function AsciiButton({ label, onClick, disabled = false, selected }) {
  return (
    <button
      type="button"
      className={selected ? 'ascii-btn selected' : 'ascii-btn'}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={selected}
    >
      {`[ ${label} ]`}
    </button>
  );
}
