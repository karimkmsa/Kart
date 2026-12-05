import { Link } from 'react-router-dom'

export function EmptyState({ title, text, action }) {
  return (
    <div className="mx-auto max-w-md rounded-lg border border-dashed border-line bg-white px-6 py-12 text-center">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      {text && <p className="mt-2 text-muted">{text}</p>}
      {action?.to && (
        <Link to={action.to} className="mt-6 inline-block rounded-md bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-deep">
          {action.label}
        </Link>
      )}
      {action?.onClick && (
        <button onClick={action.onClick} className="mt-6 rounded-md bg-accent px-5 py-2.5 text-sm font-bold text-white hover:bg-accent-deep">
          {action.label}
        </button>
      )}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="mx-auto max-w-md rounded-lg border border-danger/40 bg-white px-6 py-10 text-center">
      <h2 className="font-display text-2xl font-bold">Couldn't load the store</h2>
      <p className="mt-2 text-muted">{message}</p>
      <button onClick={onRetry} className="mt-6 rounded-md bg-ink px-5 py-2.5 text-sm font-bold text-white">
        Try again
      </button>
    </div>
  )
}

export function PageTitle({ children }) {
  return <h1 className="font-display text-4xl font-extrabold tracking-tight">{children}</h1>
}
