import { BrowserRouter, Route, Routes, Navigate } from 'react-router-dom'
import './App.css'
import Layout from './layout.jsx'
import Home from './pages/home.jsx'
import SignUp from './pages/auth/SignUpPage.jsx'
import Login from './pages/auth/LoginPage.jsx'
import About from './pages/About.jsx'
import CreateStadium from './pages/admin/CreateStadium.jsx'

import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import MessagesAdmin from './pages/admin/MessagesAdmin.jsx'
import OwnerDashboard from './pages/owner/OwnerDashboard.jsx'

import { Toaster } from 'react-hot-toast'
import { useContext } from 'react'
import { AuthContext } from './context/AuthContext.jsx'
import Stadiums from './pages/Stadiums.jsx'
import Profile from './pages/Profile.jsx'
import StadiumsAdmin from './pages/admin/StadiumsAdmin.jsx'
import UpdateStadium from './pages/admin/UpdateStadium.jsx'
import StudiumOwner from './pages/owner/StudiumOwner.jsx'
import ReservationsOwner from './pages/owner/ReservationsOwner.jsx'
import UsersAdmin from './pages/admin/UsersAdmin.jsx'
import UpdateUser from './pages/admin/UpdateUser.jsx'
import CreateUser from './pages/admin/CreateUser.jsx'
import ReservationPage from './pages/user/ReservationPage.jsx'
import Contact from './pages/Contact.jsx'
import CalendarReadOnly from './pages/owner/Calendar.jsx'
import { SocketProvider } from './context/socket.context.jsx'
import PrivacyPolicy from './components/PrivacyPolicy.jsx'
import TermsOfService from './components/TermsOfService.jsx'

function App() {
  const { user } = useContext(AuthContext)

  const layoutProps = {
    admin: user?.role === 'Admin',
    owner: user?.role === 'Owner',
  }

  return (
    <>
      <BrowserRouter>
        <Routes>
          {user?.role === 'Admin' && (
            <Route element={<Layout {...layoutProps} />}>
              <Route path="/" element={<AdminDashboard />} />
              <Route path="/create-stadium" element={<CreateStadium />} />
              <Route path="/edit-stadium/:id" element={<UpdateStadium />} />
              <Route path="/stadiums" element={<StadiumsAdmin />} />
              <Route path="/users" element={<UsersAdmin />} />
              <Route path="/messages" element={<MessagesAdmin />} />
              <Route path="/create-user" element={<CreateUser />} />
              <Route path="/update-user/:id" element={<UpdateUser />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          )}

          {user?.role === 'Owner' && (
            <Route element={<Layout {...layoutProps} />}>
              <Route path="/" element={<OwnerDashboard />} />
              <Route path="/stadiums" element={<StudiumOwner />} />
              <Route path="/reservations/:stadiumId" element={<ReservationsOwner />} />
              <Route path="/owner/stadium/:id/calendar" element={<CalendarReadOnly />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          )}

          {(user?.role === 'Player' ) && (
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/stadiums" element={<Stadiums />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/reserve/:id" element={<ReservationPage />} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          )}
          
          {(!user) && (
            <Route element={<Layout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/stadiums" element={<Stadiums />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/reserve/:id" element={<ReservationPage />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsOfService />} />


              <Route
                path="/register"
                element={ <SignUp />}
              />
              <Route
                path="/login"
                element={ <Login />}
              />

              <Route path="*" element={<Navigate to="/login" replace />} />
            </Route>
          )}

        </Routes>
      </BrowserRouter>
      <Toaster />
    </>
  )
}

export default App
