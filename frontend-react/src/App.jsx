import './App.css'
import { PublicDashboard } from './PublicDashboard'

// NO AUTHENTICATION SYSTEM
// Direct public access - everyone sees the same information
function App() {
  return <PublicDashboard />
}

export default App
