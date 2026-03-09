import { Outlet } from 'react-router-dom'
import Header from './components/header'
import AdminLayout from './components/AdminLayout'
import OwnerLayout from './components/OwnerLayout'
import Footer from './components/footer'

const Layout = ({ admin, owner }) => {
  if (admin) {
    return (
      <div className="admin-layout">
        <AdminLayout />
      </div>
    )
  }
  if (owner) {
    return (
      <div className="owner-layout">
        <OwnerLayout />
      </div>
    )
  }

  return (
    <div className="default-layout">
      <Header />
      <main><Outlet /></main>
      <Footer/>
    </div>
  )
}

export default Layout
