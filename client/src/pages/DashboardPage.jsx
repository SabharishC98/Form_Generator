import {useEffect, useMemo, useState} from 'react'
import {useParams} from 'react-router-dom'
import {useAuth} from '../contexts/AuthContext'
import {api} from '../lib/api'

export default function DashboardPage() {
  const {id} = useParams()
  const {token} = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const result = await api.getDashboard(id, token)
        setData(result)
      } catch (err) {
        setError(err.message || 'Failed to load dashboard.')
      }
    }
    fetchDashboard()
  }, [id, token])

  const completionRate = useMemo(() => {
    if (!data?.summary) return 0
    const {totalResponses, questionCount} = data.summary
    if (questionCount === 0) return 0
    return Math.min(100, Math.round((totalResponses / Math.max(1, questionCount)) * 100))
  }, [data])

  if (error) {
    return (
      <main className="page dashboard-page">
        <div className="dashboard-error">{error}</div>
      </main>
    )
  }

  if (!data) {
    return (
      <main className="page dashboard-page">
        <div className="spinner" />
      </main>
    )
  }

  const {form, summary, latestResponses} = data

  const getQuestionTitle = (questionId) => {
    const q = form.questions?.find((q) => q.id === questionId)
    return q?.title || questionId
  }

  return (
    <main className="page dashboard-page">
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>{form.title}</h1>
          {form.description && <p className="dashboard-desc">{form.description}</p>}
          {form.slug && form.status === 'published' && (
            <div className="dashboard-slug">
              🔗 <a href={`/forms/${form.slug}`} target="_blank" rel="noopener noreferrer">{`${window.location.origin}/forms/${form.slug}`}</a>
            </div>
          )}
        </div>

        <div className="dashboard-stats">
          <div className="stat-card">
            <div className="stat-value">{summary.totalResponses}</div>
            <div className="stat-label">Total Responses</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{summary.questionCount}</div>
            <div className="stat-label">Questions</div>
          </div>
          <div className="stat-card">
            <div className={`stat-value status-${summary.status}`}>
              {summary.status === 'published' ? '🟢 Published' : '📝 Draft'}
            </div>
            <div className="stat-label">Status</div>
          </div>
          <div className="stat-card">
            <div className="activity-meter">
              <div className="activity-meter-fill" style={{height: `${completionRate}%`}} />
            </div>
            <div className="stat-label">Activity</div>
          </div>
        </div>

        <div className="dashboard-responses">
          <h2>Latest Responses</h2>
          {latestResponses.length === 0 ? (
            <p className="empty-hint">No responses yet. Share your form to start collecting!</p>
          ) : (
            <div className="response-list">
              {latestResponses.map((resp, i) => (
                <div className="response-card" key={resp._id || i}>
                  <div className="response-card-header">
                    <span className="response-number">#{latestResponses.length - i}</span>
                    <span className="response-date">
                      {new Date(resp.createdAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                  <div className="response-answers">
                    {resp.answers?.map((a, j) => (
                      <div className="response-answer" key={j}>
                        <span className="answer-question">{getQuestionTitle(a.questionId)}</span>
                        <span className="answer-value">
                          {Array.isArray(a.value) ? a.value.join(', ') : String(a.value)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
