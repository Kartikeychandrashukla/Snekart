import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import Toast from '../components/Toast'
import ScrollToTop from '../components/ScrollToTop'
import WhatsAppButton from '../components/WhatsAppButton'
import { useAuth } from '../context/AuthContext'

export default function RootLayout() {
  const { logout } = useAuth()
  const navigate   = useNavigate()
  const { pathname } = useLocation()
  // The site sits inside a hamper box: the header is the lid, the footer the base and the
  // page between them has box walls down each side. Admin stays plain, for working room.
  const boxed = !pathname.startsWith('/admin')
  const [toast, setToast] = useState(null) // { message, type }

  useEffect(() => {
    function onUnauthorized() {
      logout()
      setToast({ message: 'Session expired. Please log in again.', type: 'warning' })
      navigate('/login')
    }
    function onLogout(e) {
      setToast({ message: e.detail?.message ?? 'Logged out successfully.', type: 'success' })
      navigate('/')
    }
    window.addEventListener('snekart:unauthorized', onUnauthorized)
    window.addEventListener('snekart:logout', onLogout)
    return () => {
      window.removeEventListener('snekart:unauthorized', onUnauthorized)
      window.removeEventListener('snekart:logout', onLogout)
    }
  }, [logout, navigate])

  return (
    <div className="flex flex-col min-h-screen bg-taupe">
      <ScrollToTop />
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
      <Navbar />
      {boxed ? (
        // From sm up the lid and base stick out a little past the walls, like a real box.
        <div className="flex-1 flex flex-col sm:px-2.5 lg:px-4">
          {/* Box walls */}
          <div className="flex-1 flex flex-col bg-gradient-to-b from-forest to-[#26402F] px-1.5 sm:px-2.5 lg:px-3">
            <main className="relative flex-1 bg-cream overflow-x-clip border-x border-marigold/40">
              {/* Soft shade along the inside of each wall */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-0 z-30 w-4 sm:w-6 bg-gradient-to-r from-black/[0.08] to-transparent" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 z-30 w-4 sm:w-6 bg-gradient-to-l from-black/[0.08] to-transparent" />
              <Page />
            </main>
          </div>
        </div>
      ) : (
        <main className="flex-1 bg-cream">
          <Page />
        </main>
      )}
      <Footer />
      <WhatsAppButton />
    </div>
  )
}

function Page() {
  return (
    // Lazy-loaded pages (see App.jsx) show this while their code downloads
    <Suspense fallback={<div className="bg-cream min-h-screen" />}>
      <Outlet />
    </Suspense>
  )
}
