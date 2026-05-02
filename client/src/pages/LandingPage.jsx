import {useState} from 'react'
import {Link} from 'react-router-dom'

const examplePrompt = 'Create a customer feedback form for a SaaS product onboarding flow'

export default function LandingPage() {
  const [prompt, setPrompt] = useState(examplePrompt)

  return (
    <main className="page landing-page">
      <section className="landing-compact-shell">
        <div className="landing-hero">
          <div className="hero-badge">✨ AI-Powered Form Builder</div>
          <h1 className="hero-title">
            Create stunning forms<br />
            <span className="hero-gradient">with a single prompt</span>
          </h1>
          <p className="hero-description">
            Describe your form in plain English. Our AI generates a complete, beautiful,
            publishable form in seconds — edit, preview, publish, and track responses all in one place.
          </p>
        </div>

        <div className="prompt-card">
          <label className="prompt-label" htmlFor="landing-prompt">Try it — describe your form</label>
          <textarea
            id="landing-prompt"
            className="prompt-input"
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g. Create a registration form for a tech conference..."
          />
          <div className="prompt-actions">
            <button className="btn btn-ghost" onClick={() => setPrompt(examplePrompt)}>
              Use example
            </button>
            <Link to="/auth" state={{prompt}} className="btn btn-primary">
              Start Building →
            </Link>
          </div>
        </div>

        <div className="landing-grid">
          <div className="spark-card">
            <div className="spark-icon">🧠</div>
            <h3>AI Generation</h3>
            <p>Enter a prompt or comma-separated fields. The AI generates a full schema with question types, validation, and options.</p>
          </div>
          <div className="spark-card">
            <div className="spark-icon">🎨</div>
            <h3>Visual Builder</h3>
            <p>Edit every question, switch types, add options, set validation. Live preview shows exactly what respondents will see.</p>
          </div>
          <div className="spark-card">
            <div className="spark-icon">📊</div>
            <h3>Track Responses</h3>
            <p>Publish with a shareable link. View submissions, response counts, and activity — all from your dashboard.</p>
          </div>
        </div>

        <div className="prompt-help-box">
          <strong>💡 Prompt tips</strong>
          <ul className="prompt-help-list">
            <li>Comma-separated fields: <code>Name, Email, Age, Feedback</code></li>
            <li>Natural language: <code>Create a form with name, email, and rating</code></li>
            <li>Descriptive: <code>Build a customer satisfaction survey for an e-commerce site</code></li>
          </ul>
        </div>
      </section>
    </main>
  )
}
