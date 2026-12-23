import { HashRouter, Route, Routes } from 'react-router-dom'
import PolicyLibrary from './pages/PolicyLibrary.jsx'
import './App.css'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<PolicyLibrary />} />
      </Routes>
    </HashRouter>
  )
}
