import { Button } from "./Button";

export function LoadingState({ label }: { label: string }) {
  return (
    <p className="fc-state" role="status">
      {label}
    </p>
  );
}

export function EmptyState({ message }: { message: string }) {
  return <p className="fc-state">{message}</p>;
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="fc-state fc-state-error" role="alert">
      <p>{message}</p>
      {onRetry ? (
        <Button variant="secondary" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}
