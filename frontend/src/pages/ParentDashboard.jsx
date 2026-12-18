import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

function ParentDashboard() {
    const {
        tokens,
        login,
        register,
        logout,
        api,
    } = useAuth();

    const [mode, setMode] = useState("login");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");

    const [children, setChildren] = useState([]), [selected, setSelected] = useState(null), [nickname, setNickname] = useState(''), [age, setAge] = useState(9);
    const [mission, setMission] = useState(null), [progress, setProgress] = useState(null), [stage, setStage] = useState(0), [activityAnswers, setActivityAnswers] = useState({}), [answers, setAnswers] = useState({}), [result, setResult] = useState(null), [error, setError] = useState(''), [busy, setBusy] = useState(false);

    async function signIn(e) {
        e.preventDefault();
        setError("");
        setBusy(true);

        try {
            if (mode === "register") {
                await register(username, email, password);
            } else {
                await login(username, password);
            }

            setPassword("");
        } catch (error) {
            setError(error.message);
        } finally {
            setBusy(false);
        }
    }
    async function loadChildren() { try { setChildren(await api('/children/')) } catch (e) { setError(e.message) } }
    const isAuthenticated = Boolean(tokens?.access);

    useEffect(() => {
        if (isAuthenticated) {
            loadChildren();
        } else {
            setChildren([]);
            reset();
        }
    }, [isAuthenticated]);
    async function addChild(e) { e.preventDefault(); setError(''); try { await api('/children/', { method: 'POST', body: { nickname, age: Number(age) } }); setNickname(''); await loadChildren() } catch (e) { setError(e.message) } }
    async function openChild(child) { setError(''); try { const [m, p] = await Promise.all([api('/missions/meet-ai/'), api(`/children/${child.id}/progress/`)]); setSelected(child); setMission(m); setProgress(p); setStage(0); setAnswers({}); setActivityAnswers({}); setResult(null) } catch (e) { setError(e.message) } }
    async function submitQuiz() { setBusy(true); setError(''); try { const r = await api(`/children/${selected.id}/missions/${mission.slug}/submit/`, { method: 'POST', body: { answers } }); setResult(r); setProgress(await api(`/children/${selected.id}/progress/`)) } catch (e) { setError(e.message) } finally { setBusy(false) } }
    const activity = mission?.activities[stage], isQuiz = mission && stage >= mission.activities.length;
    const reset = () => { setSelected(null); setMission(null); setProgress(null); setStage(0); setAnswers({}); setActivityAnswers({}); setResult(null) };
    return <div className="shell"><header><div className="brand">✦ AI Explorers <span>Academy</span></div>{tokens && <button className="ghost" onClick={() => {
        reset();
        setChildren([]);
        setError("");
        logout();
    }}>Sign out</button>}</header><main>
            {!tokens ? <section className="panel auth"><div className="eyebrow">WELCOME TO THE DISCOVERY LAB</div><h1>Learn AI. Think for yourself. 🚀</h1><p>A parent-guided adventure in artificial intelligence.</p><form onSubmit={signIn}><label>Username<input required value={username} onChange={e => setUsername(e.target.value)} autoComplete="username" /></label>{mode === 'register' && <label>Email (optional)<input type="email" value={email} onChange={e => setEmail(e.target.value)} /></label>}<label>Password<input type="password" required minLength={8} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === 'register' ? 'new-password' : 'current-password'} /></label><button disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Parent sign in' : 'Create parent account'}</button></form><button className="link" onClick={() => setMode(m => m === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'New here? Create an account' : 'Already have an account? Sign in'}</button></section>
                : !selected ? <><div className="hero"><div className="eyebrow">PARENT DASHBOARD</div><h1>Your young explorers ✨</h1><p>Add a child profile, then launch the first learning mission.</p></div><div className="layout"><section className="panel"><h2>Add an explorer</h2><form onSubmit={addChild}><label>Nickname only<input required maxLength={40} value={nickname} onChange={e => setNickname(e.target.value)} placeholder="e.g. Star Learner" /></label><label>Age (8–14)<input type="number" min="8" max="14" required value={age} onChange={e => setAge(e.target.value)} /></label><button>Add child profile</button></form><p className="hint">Use a nickname rather than a child's real name. Mission 1 is currently designed for ages 8–10.</p></section><section className="panel"><h2>Child profiles</h2>{children.length === 0 ? <p>No explorers added yet.</p> : children.map(c => <div className="child" key={c.id}><div><strong>🧑‍🚀 {c.nickname}</strong><small>Age {c.age}</small></div><button disabled={c.age > 10} onClick={() => openChild(c)}>{c.age > 10 ? 'Coming soon' : 'Open mission →'}</button></div>)}</section></div></>
                    : <><div className="topline"><button className="ghost" onClick={reset}>← Parent dashboard</button><span>Explorer: {selected.nickname}</span></div><section className="panel mission"><div className="eyebrow">MISSION 01 · {mission.path}</div><h1>{mission.title}</h1><p>{mission.summary}</p><div className="progress"><div style={{ width: `${result ? 100 : Math.round(stage / (mission.activities.length + 1) * 100)}%` }} /></div>
                        {!isQuiz ? <div className="activity"><div className="eyebrow">ACTIVITY {stage + 1} OF {mission.activities.length}</div><h2>{activity.title}</h2>{activity.kind === 'story' ? <div className="speech"><div className="nova">🤖 NOVA</div><p>{activity.content.narration}</p></div> : activity.kind === 'choice' ? <><h3>{activity.content.prompt}</h3><div className="options">{activity.content.options.map((opt, i) => <button className={activityAnswers[activity.id] === i ? 'selected' : 'option'} key={i} onClick={() => setActivityAnswers(a => ({ ...a, [activity.id]: i }))}>{opt}</button>)}</div>{activityAnswers[activity.id] !== undefined && <div className="feedback"><strong>{activityAnswers[activity.id] === activity.content.correct_index ? 'Great thinking!' : 'Nice try — keep learning!'}</strong><p>{activity.content.explanation}</p></div>}</> : <><h3>{activity.content.prompt}</h3><textarea placeholder="Think about your answer here (not uploaded or saved)…" rows="4" /><p className="hint">{activity.content.guidance}</p></>}<button className="next" disabled={activity.kind === 'choice' && activityAnswers[activity.id] === undefined} onClick={() => setStage(s => s + 1)}>{stage === mission.activities.length - 1 ? 'Start knowledge check →' : 'Continue →'}</button></div>
                            : !result ? <div className="activity"><div className="eyebrow">FINAL CHALLENGE</div><h2>Knowledge check 🧠</h2><p>Answer all five questions. Four correct answers earn your badge.</p>{mission.questions.map((q, i) => <fieldset key={q.id}><legend>{i + 1}. {q.prompt}</legend>{q.options.map((opt, j) => <label className="answer" key={j}><input type="radio" name={`q-${q.id}`} checked={answers[q.id] === j} onChange={() => setAnswers(a => ({ ...a, [q.id]: j }))} />{opt}</label>)}</fieldset>)}<button disabled={busy || Object.keys(answers).length !== mission.questions.length} onClick={submitQuiz}>{busy ? 'Checking…' : 'Submit my answers'}</button></div>
                                : <div className="activity"><div className="celebrate">{result.passed ? '🏅' : '🌱'}</div><h2>{result.passed ? 'Mission complete!' : 'Keep exploring!'}</h2><p>You answered <strong>{result.score} of {result.total}</strong> questions correctly.</p>{result.passed && <p className="success">AI Discovery Badge earned · {result.xp} XP</p>}{mission.questions.map(q => { const f = result.feedback.find(x => x.id === q.id); return <div className="review" key={q.id}><strong>{q.prompt}</strong><p>{answers[q.id] === f.correct_index ? '✓ Correct' : '↪ Review: ' + q.options[f.correct_index]}</p><small>{f.explanation}</small></div> })}<button onClick={() => { setAnswers({}); setResult(null) }}>Try the quiz again</button></div>}
                    </section><section className="panel parent-summary"><h2>Parent progress summary</h2><p>Best score: {progress?.progress?.[0]?.best_score ?? 0}/5 · XP: {progress?.progress?.[0]?.xp ?? 0}</p><p>Badges: {progress?.badges?.map(b => b.title).join(', ') || 'None yet'}</p><p className="hint">This dashboard is visible only after parent authentication.</p></section></>}
            {error && <div className="error" role="alert">{error}</div>}
        </main><footer>Built for curiosity, critical thinking and safe learning. · Prototype only</footer></div>;
}
export default ParentDashboard;
