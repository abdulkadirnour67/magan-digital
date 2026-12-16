import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import maganLogo from '../../assets/images/magan-logo-transparent.png';
import { contentSections } from './site-content-fields.js';
import './style.css';
import './polish.css';

const emptyPackage = { name: '', price: '', description: '', features: '', highlighted: false, active: true };
const titleFor = id => id === 'overview' ? 'Dashboard' : id === 'packages' ? 'Packages' : contentSections.find(section => section.id === id)?.label || 'Dashboard';

function App() {
  const [token, setToken] = useState(localStorage.getItem('magan-admin-token'));
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [packages, setPackages] = useState([]);
  const [siteContent, setSiteContent] = useState({});
  const [activeSection, setActiveSection] = useState('overview');
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(emptyPackage);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  const homeHref = window.location.port === '5173'
    ? `${window.location.protocol}//${window.location.hostname}:5000/`
    : '/';

  const loadPackages = async () => {
    const response = await fetch('/api/packages');
    if (!response.ok) throw new Error('Packages could not be loaded.');
    setPackages(await response.json());
  };
  const loadContent = async () => {
    const response = await fetch('/api/site-content');
    if (!response.ok) throw new Error('Site content could not be loaded.');
    setSiteContent(await response.json());
  };
  useEffect(() => {
    if (!token) return;
    Promise.all([loadPackages(), loadContent()]).catch(err => setError(err.message));
  }, [token]);

  const login = async event => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Sign in failed.');
      localStorage.setItem('magan-admin-token', data.token);
      setToken(data.token);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const logout = () => { localStorage.removeItem('magan-admin-token'); setToken(null); setActiveSection('overview'); };
  const packageHeaders = { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` };
  const savePackage = async event => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    const body = { ...draft, features: Array.isArray(draft.features) ? draft.features : draft.features.split('\n').map(value => value.trim()).filter(Boolean) };
    try {
      const response = await fetch(`/api/packages${editing ? `/${editing._id}` : ''}`, { method: editing ? 'PUT' : 'POST', headers: packageHeaders, body: JSON.stringify(body) });
      if (!response.ok) throw new Error((await response.json()).message || 'Package could not be saved.');
      setDraft(emptyPackage); setEditing(null); setNotice('Package saved.'); await loadPackages();
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };
  const editPackage = item => { setEditing(item); setDraft({ ...item, features: item.features.join('\n') }); setError(''); setNotice(''); window.scrollTo({ top: 0, behavior: 'smooth' }); };
  const deletePackage = async id => {
    if (!window.confirm('Delete this package?')) return;
    setError(''); setNotice('');
    try {
      const response = await fetch(`/api/packages/${id}`, { method: 'DELETE', headers: packageHeaders });
      if (!response.ok) throw new Error('Package could not be deleted.');
      setNotice('Package deleted.'); await loadPackages();
    } catch (err) { setError(err.message); }
  };

  const updateContentField = (sectionId, fieldId, language, value, type) => {
    const parsed = type === 'list' ? value.split('\n').map(item => item.trim()).filter(Boolean) : value;
    setSiteContent(previous => ({
      ...previous,
      [sectionId]: {
        ...previous[sectionId],
        [fieldId]: { ...(previous[sectionId]?.[fieldId] || { en: '', so: '' }), [language]: parsed }
      }
    }));
  };
  const saveContentSection = async event => {
    event.preventDefault(); setBusy(true); setError(''); setNotice('');
    try {
      const response = await fetch(`/api/site-content/${activeSection}`, {
        method: 'PUT', headers: packageHeaders,
        body: JSON.stringify({ values: siteContent[activeSection] || {} })
      });
      const saved = await response.json();
      if (!response.ok) throw new Error(saved.message || 'Section could not be saved.');
      setSiteContent(previous => ({ ...previous, [activeSection]: saved }));
      setNotice(`${titleFor(activeSection)} updated successfully.`);
    } catch (err) { setError(err.message); }
    finally { setBusy(false); }
  };

  const activeConfig = useMemo(() => contentSections.find(section => section.id === activeSection), [activeSection]);
  const stats = [
    { label: 'Content sections', value: contentSections.length, detail: 'Ready to edit' },
    { label: 'Packages', value: packages.length, detail: 'Plans on your website' },
    { label: 'Languages', value: '2', detail: 'English and Somali' }
  ];

  if (!token) return <main className="login">
    <div className="login-card">
      <form className="reference-login-form" autoComplete="off" onSubmit={login}>
        <div className="brand-lockup"><img className="login-logo" src={maganLogo} alt="Magan Digital" /></div>
        <div className="login-heading"><h1>Sign in</h1><p className="login-subtitle">Welcome back, please enter your details.</p></div>
        <label className="reference-field"><span aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20v-1.5a7 7 0 0 1 14 0V20Z"/></svg></span><input aria-label="Email address" autoComplete="off" placeholder="Email address" type="email" value={form.email} onChange={event => setForm({ ...form, email: event.target.value })} required /></label>
        <label className="reference-field"><span aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/></svg></span><input aria-label="Password" autoComplete="new-password" placeholder="Password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={event => setForm({ ...form, password: event.target.value })} required /><button className="show-password" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'HIDE' : 'SHOW'}</button></label>
        <button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <a className="back-home-button" href={homeHref}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m3 10 9-7 9 7"/><path d="M5 9v11h5v-6h4v6h5V9"/></svg><span>Back Home</span></a>
        {error && <p className="error" role="alert">{error}</p>}
      </form>
      <section className="login-art" aria-label="Decorative purple planet illustration"><div className="planet-scene" aria-hidden="true"><i className="planet planet-large"/><i className="planet planet-orb"/><i className="planet planet-small"/><i className="planet planet-moon"/><i className="planet-star star-one"/><i className="planet-star star-two"/><i className="planet-star star-three"/></div><i className="planet-ring" aria-hidden="true"/></section>
    </div>
  </main>;

  return <main className="admin-app">
    <aside className="admin-sidebar">
      <a href={homeHref} className="admin-brand"><img src={maganLogo} alt="Magan Digital" /></a>
      <p className="sidebar-caption">WORKSPACE</p>
      <button className={`sidebar-link ${activeSection === 'overview' ? 'active' : ''}`} onClick={() => { setActiveSection('overview'); setError(''); setNotice(''); }}><span className="sidebar-icon">⌂</span>Overview</button>
      <p className="sidebar-caption">WEBSITE CONTENT</p>
      <nav className="sidebar-nav" aria-label="Website content sections">
        {contentSections.map(section => <button key={section.id} className={`sidebar-link ${activeSection === section.id ? 'active' : ''}`} onClick={() => { setActiveSection(section.id); setError(''); setNotice(''); }}><span className="sidebar-icon">{section.label.slice(0,1)}</span>{section.label}</button>)}
      </nav>
      <p className="sidebar-caption">STORE</p>
      <button className={`sidebar-link ${activeSection === 'packages' ? 'active' : ''}`} onClick={() => { setActiveSection('packages'); setError(''); setNotice(''); }}><span className="sidebar-icon">◇</span>Packages</button>
      <div className="sidebar-bottom"><span className="admin-avatar">MD</span><span><strong>Magan Admin</strong><small>Content manager</small></span><button className="sidebar-logout" onClick={logout} aria-label="Log out" title="Log out">↪</button></div>
    </aside>

    <section className="admin-main">
      <header className="admin-topbar"><div><span className="admin-breadcrumb">Magan Digital / Admin</span><h1>{titleFor(activeSection)}</h1></div><div className="topbar-actions"><span className="save-indicator"><i /> Connected</span><button className="admin-home-link" onClick={() => window.open(homeHref, '_blank', 'noopener')}>View website ↗</button><button className="admin-logout-top" onClick={logout} aria-label="Log out"><span aria-hidden="true">↪</span> Log out</button></div></header>
      <div className="admin-content">
        {error && <div className="admin-alert error-alert" role="alert">{error}</div>}
        {notice && <div className="admin-alert success-alert" role="status">{notice}</div>}

        {activeSection === 'overview' && <>
          <div className="welcome-banner"><div><p className="admin-eyebrow">CONTENT CONTROL CENTER</p><h2>Welcome back</h2><p>Manage your website copy and pricing from one place.</p></div><button onClick={() => setActiveSection('home')}>Edit website content <span>→</span></button></div>
          <div className="stat-grid">{stats.map(stat => <article className="stat-card" key={stat.label}><span>{stat.label}</span><strong>{stat.value}</strong><small>{stat.detail}</small></article>)}</div>
          <section className="admin-panel quick-panel"><div className="panel-heading"><div><h2>Website sections</h2><p>Select a section to update its English and Somali content.</p></div><span className="panel-badge">{contentSections.length} sections</span></div><div className="quick-grid">{contentSections.map(section => <button key={section.id} className="quick-link" onClick={() => setActiveSection(section.id)}><span className="quick-link-icon">{section.label.slice(0,1)}</span><span><strong>{section.label}</strong><small>{section.description}</small></span><b>→</b></button>)}</div></section>
        </>}

        {activeConfig && <form className="admin-panel content-editor" onSubmit={saveContentSection}>
          <div className="panel-heading"><div><h2>Edit {activeConfig.label}</h2><p>{activeConfig.description} Changes appear on the public website after saving.</p></div><span className="panel-badge">EN · SO</span></div>
          <div className="language-headings"><span>English</span><span>Somali</span></div>
          <div className="cms-fields">{activeConfig.fields.map(([fieldId, label, type]) => {
            const value = siteContent[activeSection]?.[fieldId] || { en: type === 'list' ? [] : '', so: type === 'list' ? [] : '' };
            const input = (language, languageLabel) => {
              const fieldValue = Array.isArray(value[language]) ? value[language].join('\n') : value[language] || '';
              const common = { value: fieldValue, onChange: event => updateContentField(activeSection, fieldId, language, event.target.value, type), 'aria-label': `${label} (${languageLabel})` };
              return type === 'textarea' || type === 'list' ? <textarea {...common} rows={type === 'list' ? 5 : 3} placeholder={type === 'list' ? 'One item per line' : `Enter ${label.toLowerCase()}…`} /> : <input {...common} type="text" placeholder={label} />;
            };
            return <div className={`cms-field ${type === 'textarea' || type === 'list' ? 'cms-field-tall' : ''}`} key={fieldId}><label>{label}{type === 'list' && <small>One item per line</small>}</label><div className="cms-language-inputs">{input('en','English')}{input('so','Somali')}</div></div>;
          })}</div>
          <div className="editor-actions"><p>Both language versions are saved together.</p><button className="admin-primary-button" type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button></div>
        </form>}

        {activeSection === 'packages' && <div className="package-manager">
          <section className="admin-panel"><div className="panel-heading"><div><h2>{editing ? 'Edit package' : 'Add package'}</h2><p>Manage the plans displayed on your website.</p></div>{editing && <button type="button" className="admin-secondary-button" onClick={() => { setEditing(null); setDraft(emptyPackage); }}>Cancel edit</button>}</div>
            <form className="package-editor-form" onSubmit={savePackage}><label>Package name<input value={draft.name} onChange={event => setDraft({ ...draft, name: event.target.value })} required /></label><label>Price<input value={draft.price} onChange={event => setDraft({ ...draft, price: event.target.value })} required /></label><label className="wide-field">Description<textarea value={draft.description} onChange={event => setDraft({ ...draft, description: event.target.value })} rows="2" /></label><label className="wide-field">Features <small>One feature per line</small><textarea value={draft.features} onChange={event => setDraft({ ...draft, features: event.target.value })} rows="4" /></label><label className="check-field"><input type="checkbox" checked={draft.highlighted} onChange={event => setDraft({ ...draft, highlighted: event.target.checked })} /> Highlight this package</label><label className="check-field"><input type="checkbox" checked={draft.active !== false} onChange={event => setDraft({ ...draft, active: event.target.checked })} /> Show on website</label><div className="wide-field form-submit-row"><button className="admin-primary-button" disabled={busy}>{busy ? 'Saving…' : editing ? 'Update package' : 'Add package'}</button></div></form>
          </section>
          <section className="package-list"><div className="panel-heading"><div><h2>Current packages</h2><p>{packages.length} plans in your store</p></div></div>{packages.length === 0 ? <div className="empty-state">No packages have been added yet.</div> : packages.map(item => <article className="package-row" key={item._id}><div><div className="package-row-title"><h3>{item.name}</h3>{item.active === false && <span className="status-hidden">Hidden</span>}{item.highlighted && <span className="status-featured">Featured</span>}</div><strong>{item.price}</strong><p>{item.description}</p><small>{item.features?.length || 0} features</small></div><div className="package-row-actions"><button className="admin-secondary-button" onClick={() => editPackage(item)}>Edit</button><button className="admin-danger-button" onClick={() => deletePackage(item._id)}>Delete</button></div></article>)}</section>
        </div>}
      </div>
    </section>
  </main>;
}

createRoot(document.getElementById('root')).render(<App/>);
