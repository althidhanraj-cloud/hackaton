
import './App.css'

function App() {
  return (
    <div className="app">
      <header className="navbar">
        <h2 className="logo">AAROGYA <span>AI</span></h2>

        <nav>
          <a href="#home">Home</a>
          <a href="#features">Features</a>
          <a href="#about">About</a>
        </nav>

        <button className="login-btn">Get Started</button>
      </header>

      <main id="home" className="hero-section">
        <div className="hero-content">
          <p className="tagline">INTELLIGENT HEALTHCARE PLATFORM</p>

          <h1>
            Your Health.<br />
            Our <span>Intelligence.</span>
          </h1>

          <p className="description">
            Experience smarter healthcare with AI-powered health
            insights, risk analysis and intelligent assistance.
          </p>

          <button className="primary-btn">
            Explore AAROGYA AI →
          </button>
        </div>

        <div className="hero-card">
          <div className="medical-icon">✚</div>
          <h2>Healthcare Intelligence</h2>
          <p>Your intelligent health companion</p>

          <div className="status">
            <span className="status-dot"></span>
            AI System Ready
          </div>
        </div>
      </main>

      <section id="features" className="features">
        <h2>Smarter Healthcare Starts Here</h2>
        <p>Technology designed to make healthcare more intelligent.</p>
      </section>
    </div>
  )
}

export default App
