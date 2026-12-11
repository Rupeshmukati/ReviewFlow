import { ArrowLeft, ArrowUpRight, MapPin, Plus, QrCode } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ShopList({ shops }) {
  return (
    <>
      <header className="page-header">
        <div><span className="eyebrow">YOUR WORKSPACE</span><h1>मेरे व्यवसाय</h1><p>दुकानें, प्रोफ़ाइल स्थिति और QR कार्ड।</p></div>
        <Link className="button button-primary" to="/onboard"><Plus size={17} /> व्यवसाय जोड़ें</Link>
      </header>
      {shops.length ? <div className="shops-grid">{shops.map((shop) => <Link className="panel shop-card" to={`/shops/${shop.slug}`} key={shop._id}><div className="shop-card-top"><div className="shop-avatar large">{shop.logoUrl ? <img src={shop.logoUrl} alt="" /> : shop.businessName.slice(0, 1)}</div><span className={`status-pill ${shop.active ? 'status-ready' : 'status-pending'}`}>{shop.active ? 'सक्रिय' : 'निष्क्रिय'}</span></div><h2>{shop.businessName}</h2><p>{shop.primaryCategory}</p><div className="shop-card-meta"><span><MapPin size={14} />{shop.city}</span><span><QrCode size={14} />{shop.analytics?.scans || 0} स्कैन</span></div><div className="shop-card-footer">व्यवसाय देखें <ArrowUpRight size={16} /></div></Link>)}</div> : <section className="panel empty-state"><div className="empty-icon"><QrCode size={21} /></div><strong>आपकी सूची खाली है</strong><p>एक व्यवसाय जोड़कर शुरुआत करें।</p><Link className="button button-primary" to="/onboard"><Plus size={16} /> व्यवसाय जोड़ें</Link><Link className="subtle-link back-all" to="/"><ArrowLeft size={15} /> डैशबोर्ड</Link></section>}
    </>
  );
}
