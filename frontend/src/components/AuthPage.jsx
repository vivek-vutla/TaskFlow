import { useState } from 'react';
import { CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react';
import { authApi, sessionStore } from '../api.js';

export default function AuthPage({ onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));

  async function submit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = mode === 'login'
        ? await authApi.login({ email: form.email, password: form.password })
        : await authApi.register(form);
      sessionStore.setToken(result.token);
      onAuthenticated(result.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function switchMode(value) {
    setMode(value);
    setError('');
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <div className="auth-brand"><span><CheckCircle2 size={22} /></span>TaskFlow</div>
        <div className="auth-story-copy">
          <span className="auth-kicker"><Sparkles size={15} /> Work better together</span>
          <h1>Turn shared plans into finished work.</h1>
          <p>Create focused tasks, assign teammates, share context and keep every project moving.</p>
          <div className="auth-feature-list">
            <span><CheckCircle2 size={18} /> Personal and assigned task views</span>
            <span><CheckCircle2 size={18} /> Comments, reminders and live status updates</span>
            <span><CheckCircle2 size={18} /> Drag-and-drop planning boards</span>
          </div>
        </div>
        <p className="auth-story-footer">A calmer workspace for productive teams.</p>
      </section>

      <section className="auth-form-side">
        <div className="auth-card">
          <div className="auth-mobile-brand"><CheckCircle2 size={21} />TaskFlow</div>
          <span className="eyebrow">Welcome to TaskFlow</span>
          <h2>{mode === 'login' ? 'Sign in to your workspace' : 'Create your account'}</h2>
          <p>{mode === 'login' ? 'Pick up where you left off.' : 'Start organizing work with your team.'}</p>

          <div className="auth-tabs" role="tablist">
            <button className={mode === 'login' ? 'active' : ''} type="button" onClick={() => switchMode('login')}>Sign in</button>
            <button className={mode === 'register' ? 'active' : ''} type="button" onClick={() => switchMode('register')}>Register</button>
          </div>

          <form onSubmit={submit}>
            {mode === 'register' && (
              <label className="auth-field"><span>Full name</span><div><UserRound size={18} /><input name="name" value={form.name} onChange={update} placeholder="Your name" autoComplete="name" required /></div></label>
            )}
            <label className="auth-field"><span>Email address</span><div><Mail size={18} /><input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" autoComplete="email" required /></div></label>
            <label className="auth-field"><span>Password</span><div><LockKeyhole size={18} /><input name="password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={update} placeholder="At least 8 characters" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength="8" required /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            {error && <div className="auth-error">{error}</div>}
            <button className="auth-submit" type="submit" disabled={loading}>{loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          </form>

          <div className="demo-login-note">
            <strong>Local demo account</strong>
            <span>vivek@taskflow.local · TaskFlow@123</span>
          </div>
        </div>
      </section>
    </main>
  );
}

