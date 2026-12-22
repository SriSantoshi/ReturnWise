import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Check, X, HelpCircle, RotateCcw, Send } from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { Empty, PageHead } from '../components/ui';
import ProductArt from '../components/ProductArt';
import Stage3D from '../three/Stage3D';

const QUESTIONS = [
  ['started', 'How did the problem start?', [['normal', 'During normal use'], ['after_event', 'After a drop, surge or similar'], ['unsure', 'Not sure']]],
  ['physical', 'Is there any physical damage, such as cracks or dents?', [['no', 'No'], ['yes', 'Yes'], ['unsure', 'Not sure']]],
  ['water', 'Has it been exposed to water or another liquid?', [['no', 'No'], ['yes', 'Yes'], ['unsure', 'Not sure']]],
  ['repair', 'Has it been repaired before?', [['none', 'No'], ['authorised', 'Yes, authorised centre'], ['unauthorised', 'Yes, somewhere else'], ['unsure', 'Not sure']]],
];
const VERDICT = { covered: ['Likely Covered', Check], excluded: ['Likely Excluded', X], verify: ['Needs Verification', HelpCircle] };
const Bot = ({ children }) => <motion.div className="msg bot" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}><span className="orb"><Sparkles size={14} /></span><div>{children}</div></motion.div>;
const Me = ({ children }) => <motion.div className="msg me" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>{children}</motion.div>;

export default function SmartAssist() {
  const { purchases, run } = useStore();
  const [params, setParams] = useSearchParams();
  const p = purchases.find((x) => x.id === params.get('product'));
  const [issue, setIssue] = useState('');
  const [draft, setDraft] = useState('');
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const end = useRef(null);
  const step = Object.keys(answers).length;

  const restart = () => { setIssue(''); setDraft(''); setAnswers({}); setResult(null); };
  useEffect(restart, [p?.id]);
  useEffect(() => { if (issue) end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [issue, step, result, busy]);

  const answer = async (key, value) => {
    const next = { ...answers, [key]: value };
    setAnswers(next);
    if (Object.keys(next).length < QUESTIONS.length) return;
    setBusy(true);
    const r = await run((s) => s.checkEligibility(p.id, { ...next, issue }));
    setBusy(false);
    if (r) setResult(r); else setAnswers(answers);
  };

  return (
    <>
      <PageHead title="SmartAssist" text="A guided, rule-based check of likely warranty cover.">
        {p && <button className="btn ghost" onClick={restart}><RotateCcw size={15} />Start over</button>}
      </PageHead>
      {purchases.length === 0 ? <Empty title="No products to check" text="Add a purchase first." /> : (
        <div className="assist">
          <aside aria-label="Choose a product">
            {purchases.filter((x) => x.returnStatus !== 'refunded').map((x) => (
              <button key={x.id} className={x.id === p?.id ? 'on' : ''} onClick={() => setParams({ product: x.id })}><ProductArt {...x} alt="" /><span>{x.name}<small>{x.brand}</small></span></button>
            ))}
          </aside>
          <div className="assist-main">
          <Stage3D scene="assist" className={`assist-3d ${result?.verdict || ''}`} label={`Assistant orb${p ? ` beside ${p.name}` : ''}`}
            art={p?.art} hue={p?.hue} hasProduct={!!p} typed={draft} busy={busy}
            shield={result ? { covered: 'active', excluded: 'excluded', verify: 'scanning' }[result.verdict] : busy ? 'scanning' : 'idle'} />
          <section className="chat">
            <div className="msgs" aria-live="polite">
              <Bot>{p ? <>What is wrong with your <b>{p.name}</b>?</> : 'Select a product to begin.'}</Bot>
              {issue && <Me>{issue}</Me>}
              {issue && QUESTIONS.slice(0, step + 1).map(([key, q, opts]) => (
                <div key={key} className="msg-group">
                  <Bot>{q}</Bot>
                  {answers[key] ? <Me>{opts.find((o) => o[0] === answers[key])[1]}</Me> : <div className="options">{opts.map(([v, l]) => <button key={v} className="choice" onClick={() => answer(key, v)}>{l}</button>)}</div>}
                </div>
              ))}
              {busy && <Bot><span className="typing"><i /><i /><i /></span></Bot>}
              {result && p && (() => { const [label, Icon] = VERDICT[result.verdict]; return (
                <motion.div className={`result ${result.verdict}`} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }}>
                  <header><span><Icon size={24} /></span><div><small>Preliminary result</small><h2>{label}</h2></div></header>
                  <h4>Why</h4>
                  <ul>{result.reasons.map((r) => <li key={r.text} className={r.ok}>{r.ok === 'yes' ? <Check size={15} /> : r.ok === 'no' ? <X size={15} /> : <HelpCircle size={15} />}{r.text}</li>)}</ul>
                  <h4>Relevant policy (sample terms)</h4>
                  <p><b>Covered:</b> {result.policy.covers.join('; ')}.</p>
                  <p><b>Excluded:</b> {result.policy.excludes.join('; ')}.</p>
                  <p className="disclaimer">The manufacturer or authorized service provider makes the final warranty decision.</p>
                </motion.div>); })()}
              <div ref={end} />
            </div>
            <form className="composer" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) setIssue(draft.trim()); }}>
              <input id="issue" value={draft} onChange={(e) => setDraft(e.target.value)} disabled={!p || !!issue} placeholder={issue ? 'Answer the questions above' : 'Describe the problem'} aria-label="Describe the product issue" />
              <button className="btn primary" disabled={!p || !!issue || !draft.trim()} aria-label="Send"><Send size={17} /></button>
            </form>
            <p className="disclaimer">Preliminary guidance only. The manufacturer or authorized service provider makes the final warranty decision.</p>
          </section>
          </div>
        </div>
      )}
    </>
  );
}
