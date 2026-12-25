/** Shown while the backend config is loading or if the backend cannot be reached. */
export function StatusScreen({ status, error }) {
  return (
    <div className="screen centered">
      {status === 'loading' && <p className="dim">CONNECTING TO GAME SERVER ...</p>}
      {status === 'error' && (
        <>
          <p className="hot">!! SERVER OFFLINE !!</p>
          <p className="dim">{error}</p>
        </>
      )}
    </div>
  );
}
