import { BrowserRouter } from 'react-router-dom'
import Footer from './components/layout/Footer'
import Navbar from './components/layout/Navbar'
import AppRoutes from './routes/AppRoutes'
import { AuthProvider } from './context/AuthContext'
import './App.css'

function App() {
  return <BrowserRouter><AuthProvider><Navbar /><AppRoutes /><Footer /></AuthProvider></BrowserRouter>
}

export default App
