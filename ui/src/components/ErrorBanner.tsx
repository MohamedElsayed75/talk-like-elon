interface ErrorBannerProps {
  message: string;
  onDismiss?: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-header">
        <p className="error-banner-title">Error: Request could not be completed</p>
        {onDismiss ? (
          <button
            type="button"
            className="button button-ghost"
            onClick={onDismiss}
          >
            Dismiss
          </button>
        ) : null}
      </div>
      <p className="error-banner-message">{message}</p>
    </div>
  );
}
