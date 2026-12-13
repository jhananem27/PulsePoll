
import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import './App.css'

const API = 'http://localhost:5000'
const socket = io(API)

function App() {
  const [polls, setPolls] = useState([])
  const [selectedOptions, setSelectedOptions] = useState({})
  const [question, setQuestion] = useState('')
  const [options, setOptions] = useState(['', ''])
  const [message, setMessage] = useState('')
  const [votedPolls, setVotedPolls] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('votedPolls') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    fetchPolls()

    socket.on('pollUpdated', (updatedPoll) => {
      setPolls((previous) =>
        previous.map((poll) =>
          poll._id === updatedPoll._id ? updatedPoll : poll
        )
      )
    })

    return () => {
      socket.off('pollUpdated')
    }
  }, [])

  const fetchPolls = async () => {
    try {
      const response = await fetch(`${API}/api/polls`)
      if (!response.ok) throw new Error('Failed to load polls')
      const data = await response.json()
      setPolls(data)
    } catch (error) {
      console.error(error)
    }
  }

  const addOption = () => {
    setOptions([...options, ''])
  }

  const removeOption = (index) => {
    if (options.length <= 2) return
    setOptions(options.filter((_, i) => i !== index))
  }

  const updateOption = (index, value) => {
    const updated = [...options]
    updated[index] = value
    setOptions(updated)
  }

  const createPoll = async (e) => {
    e.preventDefault()

    const validOptions = options
      .map((option) => option.trim())
      .filter(Boolean)

    if (!question.trim() || validOptions.length < 2) {
      setMessage('Enter a question and at least two options.')
      return
    }

    try {
      const response = await fetch(`${API}/api/polls/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: question.trim(),
          options: validOptions
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Could not create poll')
      }

      setPolls((previous) => [data.poll, ...previous])
      setQuestion('')
      setOptions(['', ''])
      setMessage('Poll created successfully! 🎉')
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleVote = async (pollId) => {
    const optionId = selectedOptions[pollId]

    if (!optionId) {
      alert('Please select an option!')
      return
    }

    if (votedPolls.includes(pollId)) {
      alert('You have already voted in this poll!')
      return
    }

    try {
      const response = await fetch(`${API}/api/polls/${pollId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Vote failed')
      }

      const updatedVotedPolls = [...votedPolls, pollId]
      setVotedPolls(updatedVotedPolls)
      localStorage.setItem(
        'votedPolls',
        JSON.stringify(updatedVotedPolls)
      )

      setPolls((previous) =>
        previous.map((poll) =>
          poll._id === pollId ? data.poll : poll
        )
      )

      alert('Your vote has been submitted successfully! 💜')
    } catch (error) {
      alert(error.message)
    }
  }

  const totalVotes = (poll) =>
    poll.options.reduce((total, option) => total + option.votes, 0)

  return (
    <div className="app">
      <header className="navbar">
        <a href="#home" className="logo">✦ PulsePoll<span>.</span></a>

        <nav>
          <a href="#home">Home</a>
          <a href="#polls">Live Polls</a>
          <a href="#create">Create Poll</a>
          <a href="#features">Features</a>
        </nav>

        <a href="#create" className="nav-button">Create Poll ↗</a>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <p className="eyebrow">✦ REAL-TIME POLLING PLATFORM</p>
            <h1>Your Voice.<br />
              <span>Your Vote.</span> Your Impact.
            </h1>
            <p className="hero-description">
              Create polls, share your opinions, and see results
              update instantly. Every voice matters.
            </p>

            <div className="hero-buttons">
              <a href="#polls" className="primary-btn">Explore Live Polls →</a>
              <a href="#create" className="secondary-btn">Create a Poll</a>
            </div>

            <div className="hero-stats">
              <div><strong>{polls.length}</strong><span>Polls Created</span></div>
              <div><strong>{polls.reduce((sum, poll) => sum + totalVotes(poll), 0)}</strong><span>Total Votes</span></div>
              <div><strong>Live</strong><span>Real-time Results</span></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="preview-card">
              <div className="preview-top">
                <span>✦ LIVE POLL</span>
                <span className="live-dot">● LIVE</span>
              </div>
              <h3>Which technology excites you the most?</h3>
              <div className="preview-option">
                <span>Artificial Intelligence</span>
                <strong>45%</strong>
                <div className="preview-bar"><div style={{ width: '45%' }} /></div>
              </div>
              <div className="preview-option">
                <span>Web Development</span>
                <strong>30%</strong>
                <div className="preview-bar"><div style={{ width: '30%' }} /></div>
              </div>
              <div className="preview-option">
                <span>Data Science</span>
                <strong>25%</strong>
                <div className="preview-bar"><div style={{ width: '25%' }} /></div>
              </div>
              <p className="preview-footer">✦ Results update in real time</p>
            </div>
            <div className="floating-star">✦</div>
          </div>
        </section>

        <section className="create-section" id="create">
          <p className="eyebrow">CREATE SOMETHING INTERESTING</p>
          <h2>Create Your Own Poll</h2>
          <p className="section-description">
            Ask a question and let people share their opinions.
          </p>

          <form className="create-form" onSubmit={createPoll}>
            <label>Poll Question</label>
            <input
              type="text"
              placeholder="Enter your question..."
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              required
            />

            <label>Poll Options</label>
            {options.map((option, index) => (
              <div className="option-input" key={index}>
                <input
                  type="text"
                  placeholder={`Option ${index + 1}`}
                  value={option}
                  onChange={(e) => updateOption(index, e.target.value)}
                />
                {options.length > 2 && (
                  <button type="button" onClick={() => removeOption(index)}>
                    ✕
                  </button>
                )}
              </div>
            ))}

            <button type="button" className="add-option-btn" onClick={addOption}>
              + Add Option
            </button>

            <button type="submit" className="submit-btn">
              Create Poll ✦
            </button>

            {message && <p className="form-message">{message}</p>}
          </form>
        </section>

        <section className="polls-section" id="polls">
          <p className="eyebrow">SHARE YOUR OPINION</p>
          <h2>Explore Live Polls</h2>
          <p className="section-description">
            Vote on questions and watch the results change live.
          </p>

          <div className="poll-container">
            {polls.length === 0 ? (
              <p className="empty-message">No polls yet. Be the first to create one!</p>
            ) : (
              polls.map((poll) => {
                const votes = totalVotes(poll)
                const alreadyVoted = votedPolls.includes(poll._id)

                return (
                  <div className="poll-card" key={poll._id}>
                    <div className="poll-card-top">
                      <span className="poll-tag">✦ LIVE POLL</span>
                      <span className="vote-count">{votes} votes</span>
                    </div>

                    <h3>{poll.question}</h3>

                    {poll.options.map((option) => {
                      const percentage = votes
                        ? Math.round((option.votes / votes) * 100)
                        : 0

                      return (
                        <div className="poll-option" key={option._id}>
                          <label>
                            <input
                              type="radio"
                              name={poll._id}
                              value={option._id}
                              checked={selectedOptions[poll._id] === option._id}
                              disabled={alreadyVoted}
                              onChange={() =>
                                setSelectedOptions({
                                  ...selectedOptions,
                                  [poll._id]: option._id
                                })
                              }
                            />
                            <span>{option.text}</span>
                          </label>

                          <div className="result-info">
                            <small>{option.votes} votes</small>
                            <strong>{percentage}%</strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}

                    <button
                      className="vote-btn"
                      onClick={() => handleVote(poll._id)}
                      disabled={alreadyVoted}
                    >
                      {alreadyVoted ? 'Already Voted ✓' : 'Submit Vote →'}
                    </button>
                  </div>
                )
              })
            )}
          </div>
        </section>

        <section className="features-section" id="features">
          <p className="eyebrow">WHY PULSEPOLL?</p>
          <h2>Everything You Need to Make Your Voice Heard</h2>

          <div className="feature-container">
            <div className="feature-card">
              <div className="feature-icon">⚡</div>
              <h3>Real-Time Updates</h3>
              <p>See poll results update instantly as people vote.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Live Analytics</h3>
              <p>Understand opinions with clear vote counts and percentages.</p>
            </div>

            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Vote Protection</h3>
              <p>Browser-level protection helps prevent repeat votes.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a href="#home" className="logo">✦ PulsePoll<span>.</span></a>
        <p>Every voice matters. Every vote counts. 💜</p>
        <small>© 2026 PulsePoll. Built with passion.</small>
      </footer>
    </div>
  )
}

export default App
