import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../api';

const personFields = [
  { name: 'firstname', label: 'First name' },
  { name: 'lastname', label: 'Last name' },
  { name: 'email', label: 'Email', type: 'email' }
];

const portfolioFields = [
  { name: 'title', label: 'Title' },
  ...personFields,
  { name: 'completion', label: 'Completion date', type: 'date' },
  { name: 'description', label: 'Description', type: 'textarea' }
];

const recordTypes = {
  projects: { label: 'Project', fields: portfolioFields },
  qualifications: { label: 'Qualification', fields: portfolioFields },
  contacts: { label: 'Contact', fields: [
    ...personFields,
    { name: 'contactNumber', label: 'Contact number', type: 'tel', optional: true },
    { name: 'message', label: 'Message', type: 'textarea', optionalOnEdit: true }
  ] },
  users: { label: 'User', fields: [
    { name: 'name', label: 'Name' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'password', label: 'Password', type: 'password', optionalOnEdit: true }
  ] }
};

// The same form handles records with different fields and uses their existing API routes.
export default function PortfolioRecords({ resource, session, onCurrentUserChanged }) {
  const { label, fields } = recordTypes[resource];
  const token = session?.token;
  const admin = session?.user.role === 'admin';
  const path = `/api/${resource}`;
  const [records, setRecords] = useState([]);
  const [values, setValues] = useState({});
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!token) return;
    const controller = new AbortController();
    request(path, { token, signal: controller.signal })
      .then(setRecords)
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [path, token]);

  function clearForm() {
    setValues({});
    setEditing(null);
  }

  function editRecord(record) {
    const form = {};
    for (const field of fields) {
      if (field.type !== 'password') {
        const value = record[field.name] ?? '';
        form[field.name] = field.type === 'date' ? value.slice(0, 10) : value;
      }
    }
    setValues(form);
    setEditing(record._id);
    setError('');
    setMessage('');
    document.getElementById(`${resource}-title`)?.focus();
  }

  async function saveRecord(event) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setMessage('');
    try {
      const body = { ...values };
      if (editing && !body.password) delete body.password;
      await request(editing ? `${path}/${editing}` : path, {
        method: editing ? 'PUT' : 'POST', body, token
      });
      if (resource === 'users' && editing === session.user.id) await onCurrentUserChanged();
      setMessage(`${label} ${editing ? 'updated' : 'created'}.`);
      clearForm();
      setRecords(await request(path, { token }));
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function deleteRecord(record) {
    if (!window.confirm(`Delete this ${label.toLowerCase()}?`)) return;
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await request(`${path}/${record._id}`, { method: 'DELETE', token });
      if (editing === record._id) clearForm();
      setRecords(records.filter((item) => item._id !== record._id));
      setMessage(`${label} deleted.`);
      if (resource === 'users' && record._id === session.user.id) await onCurrentUserChanged();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  if (!token) return (
    <section className="page-width records-section">
      <Link to="/signin">Sign in to view saved {resource}.</Link>
    </section>
  );

  return (
    <section className="page-width records-section" aria-label={`Saved ${resource}`}>
      <h2>{admin ? `Manage ${resource}` : `Saved ${resource}`}</h2>
      {admin && (
        <form className="contact-form record-form" onSubmit={saveRecord}>
          <h3 id={`${resource}-title`} tabIndex={-1}>{editing ? 'Edit' : 'Add'} {label.toLowerCase()}</h3>
          <fieldset disabled={busy || loading}>
            {fields.map((field) => {
              const input = {
                name: field.name,
                value: values[field.name] ?? '',
                required: !field.optional && !(editing && field.optionalOnEdit),
                onChange: (event) => setValues({ ...values, [field.name]: event.target.value })
              };
              return (
                <label key={field.name}>
                  {field.label}
                  {editing && field.type === 'password' && ' (leave blank to keep current password)'}
                  {field.type === 'textarea' ? <textarea {...input} rows="4" /> :
                    <input {...input} type={field.type || 'text'}
                      minLength={field.type === 'password' ? 6 : undefined}
                      autoComplete={field.type === 'password' ? 'new-password' : undefined} />}
                </label>
              );
            })}
            <div className="button-row">
              <button className="button primary-button">{editing ? 'Save changes' : `Add ${label.toLowerCase()}`}</button>
              {editing && <button type="button" className="button secondary-button" onClick={clearForm}>Cancel</button>}
            </div>
          </fieldset>
        </form>
      )}
      {error && <p className="form-error" role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {loading && <p role="status">Loading {resource}…</p>}
      {!loading && !error && records.length === 0 && <p>No saved {resource} yet.</p>}
      <div className="record-list">
        {records.map((record) => (
          <article className="contact-panel" key={record._id}>
            <h3>{record.title || record.name || `${record.firstname} ${record.lastname}`}</h3>
            {record.completion && <p>Completed {record.completion.slice(0, 10)}</p>}
            {record.description && <p>{record.description}</p>}
            {admin && (
              <>
                {record.title && <p>{record.firstname} {record.lastname}</p>}
                <p>{record.email}</p>
                {record.role && <p>Role {record.role}</p>}
                {record.contactNumber && <p>{record.contactNumber}</p>}
                {record.message && <p>{record.message}</p>}
                <div className="button-row">
                  <button className="button secondary-button" type="button" disabled={busy}
                    onClick={() => editRecord(record)}>Edit</button>
                  <button className="button secondary-button" type="button" disabled={busy}
                    onClick={() => deleteRecord(record)}>Delete</button>
                </div>
              </>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
