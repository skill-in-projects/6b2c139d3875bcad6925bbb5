import { HashRouter, Route, Routes } from 'react-router-dom'
import PolicyLibrary from './pages/PolicyLibrary.jsx'
import Ask from './pages/Ask.jsx'
import './App.css'

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<PolicyLibrary />} />
        <Route path="/ask" element={<Ask />} />
      </Routes>
    </HashRouter>
  )
}
