import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import PageHeader from '../components/PageHeader';
import { request } from '../api';

export default function AuthForm({ signup = false, user, onSignin }) {
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [created, setCreated] = useState(false);
  const [busy, setBusy] = useState(false);
  const title = signup ? 'Sign up' : 'Sign in';

  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (signup) {
        await request('/api/users', { method: 'POST', body: values });
        setValues({ name: '', email: '', password: '' });
        setCreated(true);
      } else {
        const { email, password } = values;
        const session = await request('/auth/signin', { method: 'POST', body: { email, password } });
        onSignin(session);
        navigate('/', { replace: true });
      }
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (user) return <Navigate to="/" replace />;

  return (
    <>
      <PageHeader eyebrow="ACCOUNT" title={title} />
      <section className="page-width account-section">
        {created ? (
          <div className="contact-form">
            <p role="status">Your account was created.</p>
            <Link className="button primary-button" to="/signin">Sign in</Link>
          </div>
        ) : (
          <form className="contact-form" onSubmit={handleSubmit}>
            {signup && <label>Name
              <input name="name" value={values.name} onChange={handleChange} autoComplete="name" required />
            </label>}
            <label>Email
              <input name="email" type="email" value={values.email} onChange={handleChange} autoComplete="email" required />
            </label>
            <label>Password
              <input name="password" type="password" value={values.password} onChange={handleChange}
                autoComplete={signup ? 'new-password' : 'current-password'} minLength={signup ? 6 : undefined} required />
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="button primary-button" disabled={busy}>{title}</button>
            <Link to={signup ? '/signin' : '/signup'}>{signup ? 'Already have an account? Sign in' : 'Create an account'}</Link>
          </form>
        )}
      </section>
    </>
  );
}
