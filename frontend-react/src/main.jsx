import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

class AppErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <main style={{ maxWidth: 720, margin: '12vh auto', padding: 24, color: '#26362c', fontFamily: 'Segoe UI, Arial, sans-serif' }}>
          <p style={{ color: '#a14f48', fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase' }}>Application error</p>
          <h1 style={{ margin: '10px 0', fontSize: 24 }}>The dashboard could not load</h1>
          <p style={{ color: '#647168', lineHeight: 1.6 }}>{this.state.error.message}</p>
          <button onClick={() => window.location.reload()} style={{ marginTop: 18, padding: '10px 14px', border: 0, borderRadius: 5, color: '#fff', background: '#28613d', cursor: 'pointer' }}>Reload application</button>
        </main>
      )
    }

    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </StrictMode>,
)
