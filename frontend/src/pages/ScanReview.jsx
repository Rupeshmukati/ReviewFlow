import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../services/api.js';

const commonExperienceDetails = [
  'Friendly service',
  'Helpful staff',
  'Good quality',
  'Quick service',
  'Clean place',
  'Fair price',
  'Long wait',
  'Order issue',
  'Could improve',
  'Not as expected',
  'मददगार स्टाफ',
  'अच्छी गुणवत्ता',
  'तेज़ सेवा',
  'साफ़-सुथरी जगह',
  'उचित कीमत',
  'लंबा इंतज़ार',
  'ऑर्डर की समस्या',
  'सुधार की गुंजाइश',
  'अनुभव उम्मीद से अलग'
];

export default function ScanReview() {
  const { slug } = useParams();
  const [shop, setShop] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [selectedDraft, setSelectedDraft] = useState(0);
  const [ownReview, setOwnReview] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const experienceDetails = useMemo(
    () => [...new Set([...commonExperienceDetails, ...(shop?.keywords || [])])],
    [shop]
  );

  useEffect(() => {
    let active = true;
    api.getShop(slug)
      .then((result) => {
        if (active) setShop(result);
      })
      .catch((requestError) => {
        if (active) setLoadError(requestError.message);
      });
    return () => { active = false; };
  }, [slug]);

  function toggleTag(tag) {
    setSelectedTags((current) => current.includes(tag)
      ? current.filter((value) => value !== tag)
      : current.length < 2 ? [...current, tag] : current);
  }

  async function generate() {
    if (!selectedTags.length) {
      setError('Choose at least one detail that reflects your experience.');
      return;
    }

    setLoading(true);
    setError('');
    setNotice('');
    try {
      const result = await api.createDrafts({ slug, selectedTags });
      setDrafts(result.drafts.map((text) => ({ text })));
      setSelectedDraft(0);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function updateDraft(index, text) {
    setDrafts((current) => current.map((draft, draftIndex) => (
      draftIndex === index ? { ...draft, text } : draft
    )));
    setSelectedDraft(index);
  }

  async function copyReview(text, openGoogle = false) {
    const review = text.trim();
    if (!review) {
      setError('Add your review text before copying.');
      return;
    }

    setError('');
    setNotice('');
    try {
      await navigator.clipboard.writeText(review);
      setNotice('Review copied! Give your star rating on Google and paste.');
      void api.logReviewCopied(slug).catch((requestError) => {
        console.error('Unable to log copied review:', requestError);
      });
      if (openGoogle) {
        window.setTimeout(() => { window.location.href = shop.googleReviewUrl; }, 400);
      }
    } catch {
      setError('Could not access the clipboard. Please copy the text manually or open Google to write your review.');
    }
  }

  if (loadError) {
    return (
      <main className="public-page">
        <section className="public-card public-error">
          <div className="empty-icon">!</div>
          <h1>Review page unavailable</h1>
          <p>{loadError}</p>
        </section>
      </main>
    );
  }

  if (!shop) return <main className="public-page"><div className="public-loading">Loading business details…</div></main>;

  return (
    <main className="public-page">
      <header className="public-brand">
        <span className="brand-mark">R</span>
        <span>ReviewFlow</span>
      </header>
      <section className="public-card review-flow-card">
        {shop.logoUrl
          ? <img className="public-shop-logo" src={shop.logoUrl} alt="" />
          : <div className="public-shop-avatar">{shop.businessName.slice(0, 1)}</div>}
        <span className="eyebrow">SHARE YOUR EXPERIENCE</span>
        <h1>{shop.businessName}</h1>
        <p className="public-intro">{shop.primaryCategory} · {shop.city}</p>

        {notice && <div className="notice-box review-toast" role="status">{notice}</div>}
        {error && <div className="error-banner" role="alert">{error}</div>}

        <fieldset className="review-experience-fieldset">
          <legend>What reflects your actual experience? <small>Choose 1-2</small></legend>
          <p>Select only details that are true for your visit. Your selections help prepare two options you can edit.</p>
          <div className="experience-tags">
            {experienceDetails.map((tag) => (
              <button
                className={`experience-chip${selectedTags.includes(tag) ? ' selected' : ''}`}
                type="button"
                key={tag}
                aria-pressed={selectedTags.includes(tag)}
                onClick={() => toggleTag(tag)}
              >
                {tag}
              </button>
            ))}
          </div>
        </fieldset>

        {!drafts.length && (
          <button className="button button-primary generate-button" type="button" onClick={generate} disabled={loading}>
            {loading ? 'Preparing your options…' : 'Generate 2 Options'}
          </button>
        )}

        {drafts.length > 0 && (
          <section className="drafts-section review-options-section" aria-label="Editable review options">
            <div className="drafts-title">
              <h2>Review options</h2>
              <p>Choose and edit either option so it matches your experience before sharing.</p>
              <button className="button button-secondary regenerate-button" type="button" onClick={generate} disabled={loading}>
                {loading ? 'Regenerating…' : 'Regenerate'}
              </button>
            </div>
            <div className="draft-list">
              {drafts.slice(0, 2).map((draft, index) => (
                <article className={`draft-card review-option${selectedDraft === index ? ' draft-selected' : ''}`} key={index}>
                  <div className="draft-heading">
                    <button className="draft-select" type="button" onClick={() => setSelectedDraft(index)} aria-pressed={selectedDraft === index}>
                      <span className="draft-radio">{selectedDraft === index ? '✓' : ''}</span>
                      <span>Option {index + 1}</span>
                    </button>
                  </div>
                  <textarea
                    className="draft-editor"
                    value={draft.text}
                    onFocus={() => setSelectedDraft(index)}
                    onChange={(event) => updateDraft(index, event.target.value)}
                    maxLength={500}
                    rows={4}
                    aria-label={`Editable review option ${index + 1}`}
                  />
                  <div className="review-card-actions">
                    <button className="button button-secondary" type="button" onClick={() => copyReview(draft.text)}>
                      Copy Text
                    </button>
                    <button className="button button-primary" type="button" onClick={() => copyReview(draft.text, true)}>
                      Copy &amp; Open Google Review
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        <section className="own-review-section">
          <h2>Write your own review</h2>
          <p>Prefer your own words? Write and edit anything you want.</p>
          <textarea
            className="draft-editor own-review-editor"
            value={ownReview}
            onChange={(event) => setOwnReview(event.target.value)}
            maxLength={5000}
            rows={5}
            placeholder="Share your honest experience…"
            aria-label="Write your own review"
          />
          <div className="review-card-actions">
            <button className="button button-secondary" type="button" onClick={() => copyReview(ownReview)}>
              Copy Text
            </button>
            <button className="button button-primary" type="button" onClick={() => copyReview(ownReview, true)}>
              Copy &amp; Open Google Review
            </button>
          </div>
        </section>

        <a className="button button-google direct-google-link" href={shop.googleReviewUrl} target="_blank" rel="noreferrer">
          Write your own review directly on Google
        </a>
        <p className="privacy-foot">Review options are suggestions only. Your text is not stored; only anonymous scan, option, and copy events are counted.</p>
      </section>
    </main>
  );
}
