import { ArrowLeft, ExternalLink, MapPin, Pencil, Trash2 } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import QRCodeCard from '../components/QRCodeCard.jsx';

export default function ShopDetails({ shops, user, onDelete }) {
  const { slug } = useParams();
  const shop = shops.find((item) => item.slug === slug);
  const navigate = useNavigate();

  if (!shop) return <div className="panel empty-state"><strong>व्यवसाय नहीं मिला</strong><Link to="/shops" className="text-link">सूची पर वापस जाएं</Link></div>;

  async function removeShop() {
    if (!window.confirm(`${shop.businessName} को स्थायी रूप से हटाएं?`)) return;
    try {
      await onDelete(shop.slug);
      navigate('/shops');
    } catch (error) {
      window.alert(error.message);
    }
  }

  return (
    <>
      <Link to="/shops" className="back-link"><ArrowLeft size={16} /> सभी व्यवसाय</Link>
      <header className="page-header shop-detail-header"><div className="detail-title">{shop.logoUrl ? <img className="detail-logo" src={shop.logoUrl} alt="" /> : null}<div><span className="eyebrow">{shop.primaryCategory}</span><h1>{shop.businessName}</h1><p><MapPin size={15} /> {shop.city}</p></div></div><div className="detail-actions"><span className={`status-pill ${shop.active ? 'status-ready' : 'status-pending'}`}>{shop.active ? 'सक्रिय' : 'निष्क्रिय'}</span><Link className="button button-secondary" to={`/shops/${shop.slug}/edit`}><Pencil size={15} /> संपादित करें</Link>{user.role === 'admin' && <button className="button button-danger" onClick={removeShop}><Trash2 size={15} /> हटाएं</button>}</div></header>
      <section className="stat-grid shop-analytics">
        <article className="stat-card"><span>QR स्कैन</span><strong>{shop.analytics?.scans || 0}</strong><small>कुल पब्लिक स्कैन</small></article>
        <article className="stat-card"><span>ड्राफ़्ट बनाए</span><strong>{shop.analytics?.draftsGenerated || 0}</strong><small>कोई ड्राफ़्ट अपने आप पोस्ट नहीं होता</small></article>
      </section>
      <div className="content-grid detail-grid">
        {shop.active && shop.googleReviewUrl ? <QRCodeCard shop={shop} /> : <section className="panel empty-state inactive-qr"><div className="empty-icon"><MapPin size={21} /></div><strong>QR अभी सक्रिय नहीं है</strong><p>सक्रिय करने के लिए व्यवसाय संपादित करके Google रिव्यू लिंक जोड़ें।</p><Link className="button button-primary" to={`/shops/${shop.slug}/edit`}>व्यवसाय संपादित करें</Link></section>}
        <section className="panel profile-panel">
          <span className="eyebrow">GOOGLE BUSINESS PROFILE</span><h2>रिव्यू लिंक और अनुभव टैग</h2>
          {shop.googleReviewUrl ? <a className="button button-secondary full-button" href={shop.googleReviewUrl} target="_blank" rel="noreferrer">Google रिव्यू लिंक खोलें <ExternalLink size={15} /></a> : <p className="muted-copy">लिंक अभी जोड़ा नहीं गया है।</p>}
          <div className="keyword-list">{shop.keywords.map((keyword) => <span className="experience-chip" key={keyword}>{keyword}</span>)}</div>
          <div className="notice-box small-notice"><span>सभी ग्राहकों को रिव्यू लिंक समान रूप से दिखता है; रेटिंग के आधार पर कोई फ़िल्टर नहीं है।</span></div>
        </section>
      </div>
    </>
  );
}
