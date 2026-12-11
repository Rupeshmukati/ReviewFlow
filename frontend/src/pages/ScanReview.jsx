import { MessageCircle, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../services/api.js';

export default function ScanReview() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getShop(slug).then(setShop).catch((requestError) => setLoadError(requestError.message));
  }, [slug]);

  async function generate() {
    setLoading(true);
    setError('');
    setNotice('');
    setDraft('');
    try {
      const result = await api.createDrafts({ slug });
      setDraft(result.drafts[0] || '');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (shop) generate();
  }, [shop]);

  async function copyAndOpenReview() {
    setError('');
    setNotice('');
    try {
      await navigator.clipboard.writeText(draft);
      setNotice('Copied! Paste on Google');
      void api.logReviewCopied(slug).catch((requestError) => {
        console.error('Unable to log copied review:', requestError);
      });
      window.setTimeout(() => {
        window.location.href = shop.googleReviewUrl;
      }, 300);
    } catch {
      setError('Could not copy the review. Please try again.');
    }
  }

  if (loadError) return <main className="public-page"><section className="public-card public-error"><div className="empty-icon"><MessageCircle size={22} /></div><h1>पेज नहीं खुला</h1><p>{loadError}</p><Link className="text-link" to="/">ReviewFlow पर जाएं</Link></section></main>;
  if (!shop) return <main className="public-page"><div className="public-loading">दुकान का पेज खुल रहा है…</div></main>;

  return (
    <main className="public-page">
      <section className="public-card">
        {shop.logoUrl ? <img className="public-shop-logo" src={shop.logoUrl} alt="" /> : <div className="public-shop-avatar">{shop.businessName.slice(0, 1)}</div>}
        <h1>{shop.businessName}</h1>
        {error && <div className="error-banner" role="alert">{error}</div>}
        {notice && <div className="notice-box" role="status">{notice}</div>}
        {loading && <div className="public-generating" role="status"><span className="loading-dot" /> Preparing review…</div>}
        {!loading && draft && <div className="draft-card draft-selected"><div className="draft-heading"><span>Review preview</span><button className="icon-button" type="button" onClick={generate} aria-label="Generate a new review" title="Generate a new review"><RefreshCw size={16} /></button></div><textarea className="draft-editor" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={500} rows={4} aria-label="Review text" /></div>}
        <button className="button button-primary public-review-cta-button" type="button" onClick={copyAndOpenReview} disabled={!draft || loading}>Tap to Copy Review &amp; Open Google</button>
      </section>
    </main>
  );
}
