
import './App.css'
import Register from './components/register'
import Header from './components/header'
import Footer from './components/footer'
import Login from './components/login'
import { Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/protectedRoute'
import Dashboard from './components/dashboard'
import TicketsList from './components/ticketsList'
import TicketDetails from './components/ticketDetails'
import CreateTicket from './components/createTicket'
import NotFound from './components/notFound'
import AdminTicketDetails from './components/adminTicketDetails'
import AdminPanel from './components/adminPanel'

function App() {
  return (
    <>
      <Header />
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Navigate to="/login" />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/tickets/:id"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminTicketDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminPanel />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/new"
          element={
            <ProtectedRoute allowedRoles={['customer']}>
              <CreateTicket />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets/:id"
          element={
            <ProtectedRoute>
              <TicketDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tickets"
          element={
            <ProtectedRoute>
              <TicketsList />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </>
  )
}

export default App
