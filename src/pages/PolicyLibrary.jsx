import { useEffect, useState } from 'react'
import { api, ApiError } from '../api.js'

function toMessage(error) {
  return error instanceof ApiError ? error.message : 'Could not reach the app. Please try again.'
}

export default function PolicyLibrary() {
  const [documents, setDocuments] = useState([])
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const [title, setTitle] = useState('')
  const [text, setText] = useState('')
  const [question, setQuestion] = useState('')
  const [results, setResults] = useState(null)

  const selected = documents.find((doc) => doc.id === selectedId) ?? documents[0] ?? null

  useEffect(() => {
    let ignore = false
    api('/api/policy/documents')
      .then((list) => {
        if (!ignore) setDocuments(list)
      })
      .catch((err) => {
        if (!ignore) setError(err)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [])

  async function refresh(newSelectedId) {
    setDocuments(await api('/api/policy/documents'))
    if (newSelectedId) setSelectedId(newSelectedId)
  }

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

  function addDocument(event) {
    event.preventDefault()
    return run(async () => {
      const { id } = await api('/api/policy/documents', { title: title.trim(), body: text })
      await refresh(id)
      setTitle('')
      setText('')
    })
  }

  function loadPracticeData() {
    return run(async () => {
      await api('/api/policy/practice-data', {})
      await refresh()
    })
  }

  function resplit() {
    return run(async () => {
      await api(`/api/policy/documents/${selected.id}/resplit`, {})
      await refresh()
    })
  }

  function search(event) {
    event.preventDefault()
    return run(async () => {
      setResults(await api('/api/policy/search', { query: question.trim() }))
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
      <header className="pd-header">
        <span className="pd-brand">Policy Desk</span>
      </header>

      <main className="pd-main">
        <h1>Policy Library</h1>
        <p className="pd-lead">Add a policy document and see how it is split into numbered chunks.</p>

        {error && <p className="pd-error">{toMessage(error)}</p>}

        {loading ? (
          <p>Loading…</p>
        ) : (
          <div className="pd-grid">
            <section className="pd-card">
              <h2>Documents</h2>
              {documents.length === 0 && (
                <button className="pd-button" type="button" disabled={busy} onClick={loadPracticeData}>
                  Load practice data
                </button>
              )}
              <ul className="pd-doc-list">
                {documents.map((doc) => (
                  <li key={doc.id}>
                    <button
                      type="button"
                      className={doc.id === selected?.id ? 'is-selected' : ''}
                      onClick={() => setSelectedId(doc.id)}
                    >
                      <span>{doc.title}</span>
                      <small>{doc.chunks.length} chunks</small>
                    </button>
                  </li>
                ))}
              </ul>

              <form className="pd-form" onSubmit={addDocument}>
                <label>
                  Title
                  <input value={title} onChange={(e) => setTitle(e.target.value)} required />
                </label>
                <label>
                  Policy text
                  <textarea
                    rows={8}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="One rule per line"
                    required
                  />
                </label>
                <button className="pd-button" type="submit" disabled={busy}>
                  Add document
                </button>
              </form>
            </section>

            <section className="pd-card">
              {selected ? (
                <>
                  <div className="pd-row">
                    <h2>{selected.title}</h2>
                    <button className="pd-button" type="button" disabled={busy} onClick={resplit}>
                      Re-split
                    </button>
                  </div>
                  <p className="pd-note">Split rule: one chunk per line.</p>
                  <ol className="pd-chunks">
                    {selected.chunks.map((chunk) => (
                      <li key={chunk.id}>
                        <span className="pd-num">{chunk.number}</span>
                        <p>{chunk.text}</p>
                      </li>
                    ))}
                  </ol>
                </>
              ) : (
                <p>No document yet. Add one, or load the practice data.</p>
              )}
            </section>
          </div>
        )}

        <section className="pd-card">
          <h2>Test search</h2>
          <form className="pd-row pd-search" onSubmit={search}>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask a question, for example: Can a customer return a gift card?"
            />
            <button className="pd-button" type="submit" disabled={busy || !question.trim()}>
              Find nearest chunks
            </button>
          </form>
          {results && results.length === 0 && <p className="pd-note">No chunks yet.</p>}
          {results && results.length > 0 && (
            <ol className="pd-results">
              {results.map((hit) => (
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
          )}
        </section>
      </main>
    </div>
  )
}
