import { ArrowLeft, ArrowRight, CircleHelp, Store } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';

const blankForm = {
  businessName: '',
  primaryCategory: '',
  city: '',
  googleReviewUrl: '',
  keywordsText: '',
  logoUrl: '',
  active: true
};

function formFromShop(shop) {
  return {
    businessName: shop.businessName,
    primaryCategory: shop.primaryCategory,
    city: shop.city,
    googleReviewUrl: shop.googleReviewUrl || '',
    keywordsText: shop.keywords.join(', '),
    logoUrl: shop.logoUrl || '',
    active: shop.active
  };
}

export default function OnboardShop({ shops, onCreate, onUpdate }) {
  const { slug } = useParams();
  const editing = Boolean(slug);
  const shop = shops.find((item) => item.slug === slug);
  const [form, setForm] = useState(blankForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setForm(shop ? formFromShop(shop) : blankForm);
  }, [shop]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      businessName: form.businessName,
      primaryCategory: form.primaryCategory,
      city: form.city,
      googleReviewUrl: form.googleReviewUrl,
      keywords: form.keywordsText.split(',').map((keyword) => keyword.trim()).filter(Boolean),
      logoUrl: form.logoUrl,
      active: form.active
    };
    try {
      const saved = editing ? await onUpdate(slug, payload) : await onCreate(payload);
      navigate(`/shops/${saved.slug}`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (editing && !shop) {
    return <section className="panel empty-state"><strong>व्यवसाय नहीं मिला</strong><Link to="/shops" className="text-link">सूची पर वापस जाएं</Link></section>;
  }

  return (
    <div className="form-page">
      <Link to={editing ? `/shops/${slug}` : '/'} className="back-link"><ArrowLeft size={16} /> {editing ? 'व्यवसाय पर वापस' : 'डैशबोर्ड पर वापस'}</Link>
      <header className="page-header compact-header"><div><span className="eyebrow">MERCHANT ONBOARDING</span><h1>{editing ? 'व्यवसाय संपादित करें' : 'नया व्यवसाय जोड़ें'}</h1><p>Google का आधिकारिक रिव्यू लिंक और व्यवसाय की जानकारी जोड़ें।</p></div></header>
      <form className="panel form-panel" onSubmit={submit}>
        <div className="form-section-title"><span className="form-step">01</span><div><h2>व्यवसाय की जानकारी</h2><p>ये जानकारी ग्राहक पेज और AI ड्राफ़्ट में इस्तेमाल होगी।</p></div></div>
        <div className="field-grid">
          <label className="field full-field"><span>व्यवसाय का नाम <b>*</b></span><input required minLength={2} maxLength={100} value={form.businessName} onChange={(event) => update('businessName', event.target.value)} placeholder="जैसे: शर्मा बेकरी" /></label>
          <label className="field"><span>मुख्य श्रेणी <b>*</b></span><input required minLength={2} maxLength={80} value={form.primaryCategory} onChange={(event) => update('primaryCategory', event.target.value)} placeholder="जैसे: बेकरी, कैफ़े" /></label>
          <label className="field"><span>शहर / इलाका <b>*</b></span><input required minLength={2} maxLength={120} value={form.city} onChange={(event) => update('city', event.target.value)} placeholder="जैसे: इंदिरानगर, लखनऊ" /></label>
          <label className="field full-field"><span>अनुभव टैग <small>कॉमा लगाकर अलग करें · अधिकतम 20</small></span><input value={form.keywordsText} onChange={(event) => update('keywordsText', event.target.value)} placeholder="जैसे: ताज़ा बेकरी, मददगार स्टाफ, उचित कीमत" /><small>ग्राहक उपलब्ध टैग में से अपने अनुभव से मेल खाने वाले चुन सकेंगे।</small></label>
          <label className="field full-field"><span>लोगो URL <small>वैकल्पिक</small></span><input type="url" value={form.logoUrl} onChange={(event) => update('logoUrl', event.target.value)} placeholder="https://example.com/logo.png" /></label>
        </div>
        <div className="form-divider" />
        <div className="form-section-title"><span className="form-step">02</span><div><h2>Google Business Profile</h2><p>सक्रिय QR के लिए आधिकारिक रिव्यू लिंक आवश्यक है।</p></div></div>
        <label className="field full-field review-url-field"><span>Google रिव्यू लिंक {form.active && <b>*</b>}</span><input type="url" required={form.active} value={form.googleReviewUrl} onChange={(event) => update('googleReviewUrl', event.target.value)} placeholder="https://g.page/r/…/review" /><small>Google Business Profile से कॉपी किया गया आधिकारिक HTTPS लिंक इस्तेमाल करें।</small></label>
        <div className="notice-box"><CircleHelp size={17} /><span>यह ऐप Google पासवर्ड या API टोकन नहीं मांगता। नया प्रोफ़ाइल Google के आधिकारिक सेटअप में, मालिक की सहमति से बनाएं।</span></div>
        <label className="active-toggle"><input type="checkbox" checked={form.active} onChange={(event) => update('active', event.target.checked)} /><span><strong>ग्राहक QR पेज सक्रिय रखें</strong><small>इसे सक्रिय करने के लिए Google रिव्यू लिंक आवश्यक है। निष्क्रिय दुकान का QR पेज नहीं खुलेगा।</small></span></label>
        {error && <div className="error-banner" role="alert">{error}</div>}
        <div className="form-footer"><span><Store size={15} /> {editing ? 'बदलाव सेव होंगे' : 'यूनिक QR slug स्वतः बनेगा'}</span><button className="button button-primary" type="submit" disabled={saving}>{saving ? 'सेव हो रहा है…' : editing ? 'बदलाव सेव करें' : 'व्यवसाय जोड़ें'} <ArrowRight size={16} /></button></div>
      </form>
    </div>
  );
}
