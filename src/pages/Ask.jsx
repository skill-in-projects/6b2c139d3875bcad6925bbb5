import { useState } from 'react'
import { api, ApiError } from '../api.js'
import Header from '../components/Header.jsx'

function toMessage(error) {
  return error instanceof ApiError ? error.message : 'Could not reach the app. Please try again.'
}

export default function Ask() {
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState(null)
  const [testSet, setTestSet] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function run(action) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(err)
    } finally {
      setBusy(false)
    }
  }

  function ask(event) {
    event.preventDefault()
    return run(async () => {
      setAnswer(await api('/api/policy/ask', { query: question.trim() }))
    })
  }

  function runTestSet() {
    return run(async () => {
      setTestSet(await api('/api/policy/test-set', {}))
    })
  }

  if (error?.code === 'database_resting') {
    return (
      <main className="pd-resting">
        <p>This app is resting and will be back soon.</p>
      </main>
    )
  }

  return (
    <div className="pd-app">
      <Header />
      <main className="pd-main">
        <h1>Ask</h1>
        <p className="pd-lead">Type a question. Only the policy text that scores high enough is used as a source.</p>

        {error && <p className="pd-error">{toMessage(error)}</p>}

        <section className="pd-card">
          <form className="pd-row pd-search" onSubmit={ask}>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="For example: Can a customer return a gift card?"
            />
            <button className="pd-button" type="submit" disabled={busy || !question.trim()}>
              Ask
            </button>
          </form>

          {answer &&
            (answer.noSource ? (
              <p className="pd-nosource">No good source found</p>
            ) : (
              <ol className="pd-results">
                {answer.candidates
                  .filter((hit) => hit.isSource)
                  .map((hit) => (
                    <li key={hit.chunkId}>
                      <div className="pd-row">
                        <strong>
                          {hit.documentTitle}, chunk {hit.number}
                        </strong>
                        <span className="pd-score">similarity {hit.score.toFixed(3)}</span>
                      </div>
                      <p>{hit.text}</p>
                    </li>
                  ))}
              </ol>
            ))}
        </section>

        <section className="pd-card">
          <div className="pd-row">
            <h2>Test Set</h2>
            <button className="pd-button" type="button" disabled={busy} onClick={runTestSet}>
              Test Set
            </button>
          </div>
          <p className="pd-note">Runs the practice questions and saves the run.</p>

          {testSet && (
            <>
              <p className="pd-note">Saved as run {testSet.runNo}.</p>
              <table className="pd-table">
                <thead>
                  <tr>
                    <th>Question</th>
                    <th>Chunks and scores</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  {testSet.results.map((result) => (
                    <tr key={result.question}>
                      <td>{result.question}</td>
                      <td>
                        <ol className="pd-table-chunks">
                          {result.candidates.map((hit) => (
                            <li key={hit.chunkId} className={hit.isSource ? '' : 'is-below'}>
                              <span className="pd-score">{hit.score.toFixed(3)}</span> {hit.documentTitle}, chunk{' '}
                              {hit.number}: {hit.text}
                            </li>
                          ))}
                        </ol>
                      </td>
                      <td>{result.noSource ? 'No good source found' : 'Source found'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>
      </main>
    </div>
  )
}
