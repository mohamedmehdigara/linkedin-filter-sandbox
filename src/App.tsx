import { type FormEvent, useState } from 'react';import { WORKPLACE_MODES, type DatePostedWindow } from './domain/types';
import { useAppDispatch, useAppSelector } from './store/hooks';
import {
  addExcludeKeyword,
  removeExcludeKeyword,
  resetFilters,
  setDatePosted,
  setQuery,
  setStrictMode,
  toggleEasyApply,
  toggleHidePromoted,
  toggleMode,
} from './store/filtersSlice';
import { selectFeedView } from './store/selectors';

export default function App() {
  const filters = useAppSelector((state) => state.filters);
  const { visible, total, conflictsBlocked, promotedBlocked, audited } =
    useAppSelector(selectFeedView);
  const dispatch = useAppDispatch();

  const [kw, setKw] = useState('');
  const [selectedId, setSelectedId] = useState('li-102');

  const selected =
    audited.find((a) => a.job.id === selectedId) ?? visible[0] ?? audited[0];

  const onExcludeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!kw.trim()) return;
    dispatch(addExcludeKeyword(kw));
    setKw('');
  };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>LinkedIn Jobs Filter Sandbox</h1>
          <p>Vite + React + Redux Toolkit + TypeScript (Node 26.15.1)</p>
        </div>
        <div className="mode-toggle">
          <button
            type="button"
            className={!filters.strictMode ? 'active' : ''}
            onClick={() => dispatch(setStrictMode(false))}
          >
            Default (Leaky)
          </button>
          <button
            type="button"
            className={filters.strictMode ? 'active' : ''}
            onClick={() => dispatch(setStrictMode(true))}
          >
            Strict Verified
          </button>
        </div>
      </header>

      <section className="toolbar">
        <input
          type="search"
          placeholder="Search keywords..."
          value={filters.query}
          onChange={(e) => dispatch(setQuery(e.target.value))}
        />
        <select
          value={filters.datePosted}
          onChange={(e) => dispatch(setDatePosted(e.target.value as DatePostedWindow))}
        >
          <option value="any">Any time</option>
          <option value="r86400">Past 24 hours (f_TPR=r86400)</option>
          <option value="r604800">Past week</option>
          <option value="r2592000">Past month</option>
        </select>

        {WORKPLACE_MODES.map((mode) => (
          <label key={mode} className="pill">
            <input
              type="checkbox"
              checked={filters.modes.includes(mode)}
              onChange={() => dispatch(toggleMode(mode))}
            />
            {mode}
          </label>
        ))}

        <label className="pill">
          <input
            type="checkbox"
            checked={filters.easyApplyOnly}
            onChange={() => dispatch(toggleEasyApply())}
          />
          Easy Apply
        </label>

        <label className="pill">
          <input
            type="checkbox"
            checked={filters.hidePromoted}
            onChange={() => dispatch(toggleHidePromoted())}
          />
          Hide Promoted
        </label>

        <button type="button" onClick={() => dispatch(resetFilters())}>
          Reset
        </button>
      </section>

      <form className="exclude-row" onSubmit={onExcludeSubmit}>
        <input
          type="text"
          placeholder="Exclude keyword (e.g. hybrid)"
          value={kw}
          onChange={(e) => setKw(e.target.value)}
        />
        <button type="submit">Add Exclusion</button>
        {filters.excludeKeywords.map((word) => (
          <button
            key={word}
            type="button"
            className="chip"
            onClick={() => dispatch(removeExcludeKeyword(word))}
          >
            ✕ {word}
          </button>
        ))}
      </form>

      <div className="summary">
        <span>Showing <strong>{visible.length}</strong> / {total}</span>
        <span>Conflicts blocked: <strong>{conflictsBlocked}</strong></span>
        <span>Promoted blocked: <strong>{promotedBlocked}</strong></span>
      </div>

      <div className="split">
        <div className="list">
          {visible.map(({ job, status }) => (
            <button
              key={job.id}
              type="button"
              className={`card ${selected?.job.id === job.id ? 'selected' : ''}`}
              onClick={() => setSelectedId(job.id)}
            >
              <div className="card-head">
                <strong>{job.title}</strong>
                <span className={`badge ${status}`}>{status}</span>
              </div>
              <small>
                {job.company} · {job.locationLabel}
                {job.isPromoted ? ' · Promoted' : ''}
              </small>
            </button>
          ))}
        </div>

        {selected && (
          <aside className="detail">
            <h2>{selected.job.title}</h2>
            <p className="meta">
              {selected.job.company} · tag: <code>{selected.job.taggedMode}</code> · status:{' '}
              <strong>{selected.status}</strong>
            </p>
            <p>{selected.job.description}</p>
            <h4>Audit Reasons</h4>
            <ul>
              {selected.reasons.length ? (
                selected.reasons.map((reason) => <li key={reason}>{reason}</li>)
              ) : (
                <li>No conflicts detected</li>
              )}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}