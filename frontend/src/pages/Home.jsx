import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function Home() {
  const { isAuthenticated } = useAuth()

  return (
    <div className="mx-auto max-w-4xl px-4 py-20 text-center">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-indigo-300/90">Intern assignment</p>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
        React + FastAPI
        <span className="block bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
          JWT-ready dashboard
        </span>
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400">
        Sign in to load your profile from <code className="rounded bg-white/10 px-1.5 py-0.5 text-sm">/auth/me</code> and
        browse products from the protected catalog API.
      </p>
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        {isAuthenticated ? (
          <Link
            to="/dashboard"
            className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-8 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition hover:opacity-95"
          >
            Open dashboard
          </Link>
        ) : (
          <>
            <Link
              to="/register"
              className="rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-8 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/30 transition hover:opacity-95"
            >
              Get started
            </Link>
            <Link
              to="/login"
              className="rounded-xl border border-white/15 bg-white/5 px-8 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Sign in
            </Link>
          </>
        )}
      </div>
    </div>
  )
}
