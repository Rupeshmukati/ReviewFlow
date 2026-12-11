import { Activity, LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';

export default function Login({ user, onLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (user) return <Navigate to="/" replace />;

  async function submit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    try {
      await onLogin({ email, password });
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand"><span className="brand-mark"><Activity size={20} /></span><span>Review<span className="brand-light">Flow</span></span></div>
        <span className="eyebrow">INTERNAL TEAM WORKSPACE</span>
        <h1>टीम में साइन इन करें</h1>
        <p>यह डैशबोर्ड केवल अधिकृत Admin और Sales टीम के लिए है।</p>
        <form onSubmit={submit}>
          <label className="field"><span>ईमेल</span><input type="email" autoComplete="username" required maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@company.com" /></label>
          <label className="field"><span>पासवर्ड</span><input type="password" autoComplete="current-password" required maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} placeholder="अपना पासवर्ड दर्ज करें" /></label>
          {error && <div className="error-banner" role="alert">{error}</div>}
          <button className="button button-primary login-submit" disabled={loading}>{loading ? 'साइन इन हो रहा है…' : <><LockKeyhole size={15} /> सुरक्षित साइन इन</>}</button>
        </form>
        <small>नया अकाउंट बनाने के लिए सिस्टम एडमिन से संपर्क करें।</small>
      </section>
    </main>
  );
}
