import { useState, type FormEvent } from 'react';

export function AssistantChat() {
  const [question, setQuestion] = useState('');
  const [sent, setSent] = useState('');
  const submit = (event: FormEvent<HTMLFormElement>) => { event.preventDefault(); if (question.trim()) { setSent(question.trim()); setQuestion(''); } };
  return <section className="card assistant-card"><div className="assistant-intro"><span className="assistant-orb">✳</span><div><strong>Ask APEX about your infrastructure</strong><p>Investigate incidents, understand predictions, and explore historical reliability signals.</p></div></div><div className="assistant-thread"><div className="assistant-message"><span>APEX</span><p>I can connect service signals, incident history, and deployment changes. Try asking what changed before an incident or why a prediction was generated.</p></div>{sent && <div className="assistant-message user-message"><span>YOU</span><p>{sent}</p></div>}</div><form className="assistant-compose" onSubmit={submit}><input value={question} onChange={(event)=>setQuestion(event.target.value)} placeholder="Ask about an incident, service, or prediction…" aria-label="Ask APEX a question"/><button className="btn btn-primary" type="submit" disabled={!question.trim()}>Ask APEX</button></form><small className="assistant-footnote">AI responses should be checked against the linked telemetry evidence.</small></section>;
}
