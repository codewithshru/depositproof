import { BrowserRouter, Route, Routes } from 'react-router'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import { AuthProvider } from './hooks/useAuth'
import AddEntry from './pages/AddEntry'
import Compare from './pages/Compare'
import Home from './pages/Home'
import NewProperty from './pages/NewProperty'
import NotFound from './pages/NotFound'
import Privacy from './pages/Privacy'
import Properties from './pages/Properties'
import Property from './pages/Property'
import Review from './pages/Review'
import Shared from './pages/Shared'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="shared" element={<Shared />} />
            <Route path="privacy" element={<Privacy />} />
            <Route element={<RequireAuth />}>
              <Route path="properties" element={<Properties />} />
              <Route path="properties/new" element={<NewProperty />} />
              <Route path="properties/:id" element={<Property />} />
              <Route path="properties/:id/add" element={<AddEntry />} />
              <Route path="properties/:id/review/:type" element={<Review />} />
              <Route path="properties/:id/compare" element={<Compare />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
