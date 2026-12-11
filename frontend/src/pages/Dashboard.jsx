import { ArrowUpRight, MapPin, Plus, QrCode, Store, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard({ shops, loading }) {
  const activeCount = shops.filter((shop) => shop.active).length;
  const scans = shops.reduce((total, shop) => total + (shop.analytics?.scans || 0), 0);
  const newest = shops.slice(0, 3);

  return (
    <>
      <header className="page-header">
        <div><span className="eyebrow">YOUR BUSINESS, YOUR VOICE</span><h1>डैशबोर्ड</h1><p>स्थानीय व्यवसायों के लिए फ़ीडबैक और QR कार्ड मैनेज करें।</p></div>
        <Link className="button button-primary" to="/onboard"><Plus size={17} /> व्यवसाय जोड़ें</Link>
      </header>
      <section className="stat-grid">
        <article className="stat-card"><div className="stat-icon mint"><Store size={19} /></div><span>कुल व्यवसाय</span><strong>{shops.length}</strong><small>इस वर्कस्पेस में</small></article>
        <article className="stat-card"><div className="stat-icon lilac"><QrCode size={19} /></div><span>सक्रिय QR कार्ड</span><strong>{activeCount}</strong><small>Google लिंक वाले व्यवसाय</small></article>
        <article className="stat-card"><div className="stat-icon peach"><Star size={19} /></div><span>कुल QR स्कैन</span><strong>{scans}</strong><small>सभी व्यवसायों में</small></article>
      </section>
      <section className="content-grid dashboard-content">
        <div className="panel shops-panel">
          <div className="panel-heading"><div><span className="eyebrow">WORKSPACE</span><h2>आपके व्यवसाय</h2></div><Link className="subtle-link" to="/shops">सभी देखें <ArrowUpRight size={15} /></Link></div>
          {loading ? <div className="empty-state">लोड हो रहा है…</div> : newest.length ? (
            <div className="shop-list">
              {newest.map((shop) => <Link className="shop-row" to={`/shops/${shop.slug}`} key={shop._id}>
                <div className="shop-avatar">{shop.logoUrl ? <img src={shop.logoUrl} alt="" /> : shop.businessName.slice(0, 1)}</div>
                <div className="shop-info"><strong>{shop.businessName}</strong><span><MapPin size={13} /> {shop.city}</span></div>
                <span className={`status-pill ${shop.active ? 'status-ready' : 'status-pending'}`}>{shop.active ? 'सक्रिय' : 'निष्क्रिय'}</span>
                <ArrowUpRight className="row-arrow" size={16} />
              </Link>)}
            </div>
          ) : <div className="empty-state"><div className="empty-icon"><Store size={21} /></div><strong>अभी कोई व्यवसाय नहीं</strong><p>पहला व्यवसाय जोड़ें और उसका QR कार्ड बनाएं।</p><Link className="button button-primary" to="/onboard"><Plus size={16} /> व्यवसाय जोड़ें</Link></div>}
        </div>
        <aside className="panel flow-panel">
          <span className="eyebrow">HOW IT WORKS</span><h2>सरल शुरुआत,<br />सच्ची राय।</h2><p className="flow-intro">दुकान जोड़ने से लेकर ग्राहक के अपने शब्दों तक।</p>
          <div className="mini-flow">
            {[['01', 'व्यवसाय जोड़ें', 'प्रोफ़ाइल की स्थिति दर्ज करें'], ['02', 'QR कार्ड प्रिंट करें', 'काउंटर पर रखें'], ['03', 'ग्राहक से सुनें', 'हर ग्राहक को समान मौका']].map(([number, title, description]) => <div className="mini-flow-row" key={number}><span>{number}</span><div><strong>{title}</strong><small>{description}</small></div></div>)}
          </div>
          <div className="policy-note"><Star size={15} /><span>हर रेटिंग पर Google रिव्यू लिंक समान रूप से दिखता है।</span></div>
        </aside>
      </section>
    </>
  );
}
