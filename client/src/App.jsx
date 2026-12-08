import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import PageHeader from './components/PageHeader';
import PortfolioRecords from './components/PortfolioRecords';
import Home from './pages/Home';
import About from './pages/About';
import Projects from './pages/Projects';
import Education from './pages/Education';
import Services from './pages/Services';
import Contact from './pages/Contact';
import AuthForm from './pages/AuthForm';
import { request } from './api';

const sessionKey = 'portfolioToken';

function App() {
  const navigate = useNavigate();
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(sessionStorage.getItem(sessionKey)));
  const [sessionError, setSessionError] = useState('');

  // Keep only the token across reloads. Load the account and role from Express.
  useEffect(() => {
    const token = sessionStorage.getItem(sessionKey);
    if (!token) return;
    const controller = new AbortController();
    request('/auth/me', { token, signal: controller.signal })
      .then((user) => setSession({ token, user }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        sessionStorage.removeItem(sessionKey);
        setSessionError(error.status === 401 ? 'Please sign in again.' : error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCheckingSession(false);
      });
    return () => controller.abort();
  }, []);

  function handleSignin(nextSession) {
    sessionStorage.setItem(sessionKey, nextSession.token);
    setSession(nextSession);
    setSessionError('');
  }

  function handleSignout() {
    sessionStorage.removeItem(sessionKey);
    setSession(null);
    setSessionError('');
    navigate('/', { replace: true });
    request('/auth/signout').catch(() => {});
  }

  async function refreshCurrentUser() {
    try {
      const user = await request('/auth/me', { token: session.token });
      setSession((current) => current?.token === session.token ? { token: session.token, user } : current);
    } catch (error) {
      if (error.status !== 401) throw error;
      if (sessionStorage.getItem(sessionKey) === session.token) handleSignout();
    }
  }

  return (
    <div className="app">
      <Navbar user={session?.user} onSignout={handleSignout} />
      <main>
        {sessionError && <p className="page-width form-error" role="alert">{sessionError}</p>}
        {checkingSession ? <p className="page-width" role="status">Checking your session…</p> : (
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/projects" element={<Projects session={session} />} />
            <Route path="/education" element={<Education session={session} />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact session={session} />} />
            <Route path="/signin" element={<AuthForm key="signin" user={session?.user} onSignin={handleSignin} />} />
            <Route path="/signup" element={<AuthForm key="signup" signup user={session?.user} />} />
            <Route path="/users" element={
              !session ? <Navigate to="/signin" replace /> : session.user.role === 'admin' ? (
                <>
                  <PageHeader eyebrow="ACCOUNTS" title="User accounts" />
                  <PortfolioRecords key={session.token} resource="users" session={session}
                    onCurrentUserChanged={refreshCurrentUser} />
                </>
              ) : <p className="page-width" role="alert">Administrator access required. <Link to="/">Return home</Link></p>
            } />
          </Routes>
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
