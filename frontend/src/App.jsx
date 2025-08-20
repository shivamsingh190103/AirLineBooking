import React from 'react'
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom'
import './index.css'

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b">
        <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <Link to="/" className="text-xl font-semibold">SkyBook</Link>
          <nav className="flex gap-4 text-sm">
            <Link to="/flights" className="hover:text-blue-600">Flights</Link>
            <Link to="/book" className="hover:text-blue-600">Book</Link>
            <Link to="/signin" className="hover:text-blue-600">Sign In</Link>
            <Link to="/signup" className="hover:text-blue-600">Sign Up</Link>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
      <footer className="border-t py-6 text-center text-sm text-slate-500">© {new Date().getFullYear()} SkyBook</footer>
    </div>
  )
}

function Home() {
  return (
    <div className="grid gap-6 md:grid-cols-2 items-center">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold mb-3">Find and book your next flight</h1>
        <p className="text-slate-600 mb-6">Search flights by route and price, then book seats instantly.</p>
        <div className="flex gap-3">
          <Link to="/flights" className="px-4 py-2 rounded bg-blue-600 text-white">Search Flights</Link>
          <Link to="/signup" className="px-4 py-2 rounded border">Create Account</Link>
        </div>
      </div>
      <div className="h-56 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100" />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signin" element={<Auth mode="signin" />} />
          <Route path="/signup" element={<Auth mode="signup" />} />
          <Route path="/flights" element={<Flights />} />
          <Route path="/book" element={<Book />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

function Input({ label, ...props }) {
  return (
    <label className="block text-sm mb-3">
      <span className="block mb-1 text-slate-600">{label}</span>
      <input {...props} className="w-full rounded border px-3 py-2 focus:outline-none focus:ring focus:border-blue-500" />
    </label>
  )
}

async function api(path, options = {}) {
  const token = localStorage.getItem('token')
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
  if (token) headers['x-access-token'] = token
  const res = await fetch(path, { ...options, headers })
  if (!res.ok) throw new Error((await res.json()).message || 'Request failed')
  return res.json()
}

function Auth({ mode }) {
  const isSignin = mode === 'signin'
  const [form, setForm] = React.useState({ email: '', password: '' })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      if (isSignin) {
        const data = await api('/auth/api/v1/signIn', { method: 'POST', body: JSON.stringify(form) })
        localStorage.setItem('token', data.data)
        window.location.href = '/flights'
      } else {
        await api('/auth/api/v1/signup', { method: 'POST', body: JSON.stringify(form) })
        window.location.href = '/signin'
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto">
      <h2 className="text-2xl font-semibold mb-4">{isSignin ? 'Sign In' : 'Create Account'}</h2>
      {error && <p className="mb-3 text-red-600 text-sm">{error}</p>}
      <form onSubmit={onSubmit} className="bg-white rounded-xl border p-6 grid gap-3">
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <button disabled={loading} className="mt-2 px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">{loading ? 'Please wait…' : (isSignin ? 'Sign In' : 'Sign Up')}</button>
      </form>
    </div>
  )
}

function Flights() {
  const [query, setQuery] = React.useState({ departureAirportId: '', arrivalAirportId: '', minPrice: '', maxPrice: '' })
  const [data, setData] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const search = async (e) => {
    e?.preventDefault()
    setLoading(true)
    setError('')
    try {
      const usp = new URLSearchParams()
      Object.entries(query).forEach(([k, v]) => { if (v) usp.set(k, v) })
      const res = await api(`/flightservice/api/v1/flights?${usp.toString()}`)
      setData(res.data || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-4">Search Flights</h2>
      <form onSubmit={search} className="grid md:grid-cols-5 gap-3 bg-white border rounded-xl p-4 mb-6">
        <Input label="Departure Airport ID" type="number" value={query.departureAirportId} onChange={(e) => setQuery({ ...query, departureAirportId: e.target.value })} />
        <Input label="Arrival Airport ID" type="number" value={query.arrivalAirportId} onChange={(e) => setQuery({ ...query, arrivalAirportId: e.target.value })} />
        <Input label="Min Price" type="number" value={query.minPrice} onChange={(e) => setQuery({ ...query, minPrice: e.target.value })} />
        <Input label="Max Price" type="number" value={query.maxPrice} onChange={(e) => setQuery({ ...query, maxPrice: e.target.value })} />
        <button className="self-end px-4 py-2 rounded bg-blue-600 text-white">Search</button>
      </form>

      {error && <p className="mb-3 text-red-600 text-sm">{error}</p>}

      <div className="grid gap-4">
        {data.map((f) => (
          <div key={f.id} className="bg-white border rounded-xl p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">Flight #{f.id} • {f.flightNumber}</p>
              <p className="text-sm text-slate-600">From {f.departureAirportId} to {f.arrivalAirportId}</p>
              <p className="text-sm text-slate-600">Price: ₹{f.price} • Seats: {f.totalSeats}</p>
            </div>
            <Link to={`/book?flightId=${f.id}`} className="px-3 py-2 rounded border hover:bg-slate-50">Book</Link>
          </div>
        ))}
      </div>
    </div>
  )
}

function Book() {
  const params = new URLSearchParams(window.location.search)
  const flightIdFromUrl = params.get('flightId') || ''
  const [form, setForm] = React.useState({ flightId: flightIdFromUrl, noOfSeats: 1 })
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [success, setSuccess] = React.useState('')

  const onSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      const res = await api('/bookingservice/api/v1/bookings', { method: 'POST', body: JSON.stringify(form) })
      setSuccess(`Booking confirmed. ID: ${res.data.id}, Total: ₹${res.data.totalCost}`)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md">
      <h2 className="text-2xl font-semibold mb-4">Book Seats</h2>
      {error && <p className="mb-3 text-red-600 text-sm">{error}</p>}
      {success && <p className="mb-3 text-green-700 text-sm">{success}</p>}
      <form onSubmit={onSubmit} className="bg-white rounded-xl border p-6 grid gap-3">
        <Input label="Flight ID" type="number" value={form.flightId} onChange={(e) => setForm({ ...form, flightId: Number(e.target.value) })} required />
        <Input label="Number of Seats" type="number" min={1} value={form.noOfSeats} onChange={(e) => setForm({ ...form, noOfSeats: Number(e.target.value) })} required />
        <button disabled={loading} className="mt-2 px-4 py-2 rounded bg-blue-600 text-white disabled:opacity-50">{loading ? 'Booking…' : 'Confirm Booking'}</button>
      </form>
      <p className="text-xs text-slate-500 mt-3">You must be signed in. Your token is sent automatically via header.</p>
    </div>
  )
}

export default App
