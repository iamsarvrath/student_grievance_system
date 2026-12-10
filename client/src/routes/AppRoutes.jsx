import { Route, Routes } from 'react-router-dom'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Register from '../pages/Register'
import About from '../pages/About'
import Contact from '../pages/Contact'
import StudentDashboard from '../pages/StudentDashboard'
import StudentGrievances from '../pages/StudentGrievances'
import NewGrievance from '../pages/NewGrievance'
import GrievanceDetails from '../pages/GrievanceDetails'
import StudentProfile from '../pages/StudentProfile'
import StudentNotifications from '../pages/StudentNotifications'
import RoleRoute from './RoleRoute'
import Unauthorized from '../pages/Unauthorized'
import OfficerDashboard from '../pages/OfficerDashboard'
import OfficerGrievances from '../pages/OfficerGrievances'
import OfficerDetails from '../pages/OfficerDetails'
import OfficerProfile from '../pages/OfficerProfile'
import OfficerNotifications from '../pages/OfficerNotifications'
import AdminDashboard from '../pages/AdminDashboard'
import AdminManagement from '../pages/AdminManagement'
import AdminGrievanceDetails from '../pages/AdminGrievanceDetails'
import AdminProfile from '../pages/AdminProfile'
import AdminNotifications from '../pages/AdminNotifications'
import NotFound from '../pages/NotFound'

function AppRoutes() {
  return <Routes><Route path="/" element={<Home />} /><Route path="/login" element={<Login />} /><Route path="/register" element={<Register />} /><Route path="/about" element={<About />} /><Route path="/contact" element={<Contact />} /><Route path="/unauthorized" element={<Unauthorized />} /><Route path="/dashboard" element={<RoleRoute allowedRoles={['STUDENT']}><StudentDashboard /></RoleRoute>} /><Route path="/student/dashboard" element={<RoleRoute allowedRoles={['STUDENT']}><StudentDashboard /></RoleRoute>} /><Route path="/student/grievances" element={<RoleRoute allowedRoles={['STUDENT']}><StudentGrievances /></RoleRoute>} /><Route path="/student/grievances/new" element={<RoleRoute allowedRoles={['STUDENT']}><NewGrievance /></RoleRoute>} /><Route path="/student/grievances/:id" element={<RoleRoute allowedRoles={['STUDENT']}><GrievanceDetails /></RoleRoute>} /><Route path="/student/profile" element={<RoleRoute allowedRoles={['STUDENT']}><StudentProfile /></RoleRoute>} /><Route path="/student/notifications" element={<RoleRoute allowedRoles={['STUDENT']}><StudentNotifications /></RoleRoute>} /><Route path="/officer/dashboard" element={<RoleRoute allowedRoles={['OFFICER']}><OfficerDashboard /></RoleRoute>} /><Route path="/officer/grievances" element={<RoleRoute allowedRoles={['OFFICER']}><OfficerGrievances /></RoleRoute>} /><Route path="/officer/grievances/:id" element={<RoleRoute allowedRoles={['OFFICER']}><OfficerDetails /></RoleRoute>} /><Route path="/officer/profile" element={<RoleRoute allowedRoles={['OFFICER']}><OfficerProfile /></RoleRoute>} /><Route path="/officer/notifications" element={<RoleRoute allowedRoles={['OFFICER']}><OfficerNotifications /></RoleRoute>} /><Route path="/admin/dashboard" element={<RoleRoute allowedRoles={['ADMIN']}><AdminDashboard /></RoleRoute>} /><Route path="/admin/grievances" element={<RoleRoute allowedRoles={['ADMIN']}><AdminManagement type="grievances" /></RoleRoute>} /><Route path="/admin/grievances/:id" element={<RoleRoute allowedRoles={['ADMIN']}><AdminGrievanceDetails /></RoleRoute>} /><Route path="/admin/users" element={<RoleRoute allowedRoles={['ADMIN']}><AdminManagement type="users" /></RoleRoute>} /><Route path="/admin/students" element={<RoleRoute allowedRoles={['ADMIN']}><AdminManagement type="students" /></RoleRoute>} /><Route path="/admin/officers" element={<RoleRoute allowedRoles={['ADMIN']}><AdminManagement type="officers" /></RoleRoute>} /><Route path="/admin/departments" element={<RoleRoute allowedRoles={['ADMIN']}><AdminManagement type="departments" /></RoleRoute>} /><Route path="/admin/categories" element={<RoleRoute allowedRoles={['ADMIN']}><AdminManagement type="categories" /></RoleRoute>} /><Route path="/admin/profile" element={<RoleRoute allowedRoles={['ADMIN']}><AdminProfile /></RoleRoute>} /><Route path="/admin/notifications" element={<RoleRoute allowedRoles={['ADMIN']}><AdminNotifications /></RoleRoute>} /><Route path="*" element={<NotFound />} /></Routes>
}

export default AppRoutes
