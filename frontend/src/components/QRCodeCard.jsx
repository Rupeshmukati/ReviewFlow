import { Download, ExternalLink, Printer, QrCode } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

function publicShopUrl(slug) {
  const frontendUrl = import.meta.env.VITE_FRONTEND_URL || window.location.origin;
  return `${frontendUrl.replace(/\/$/, '')}/r/${encodeURIComponent(slug)}`;
}

export default function QRCodeCard({ shop }) {
  const scanUrl = publicShopUrl(shop.slug);

  function downloadQr() {
    const svg = document.querySelector('#shop-qr svg');
    if (!svg) return;
    const source = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${shop.slug}-qr.svg`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  }

  return (
    <section className="panel qr-panel">
      <div className="panel-heading">
        <div><span className="eyebrow">READY TO PRINT</span><h2>आपका QR कार्ड</h2></div>
        <span className="icon-tile"><QrCode size={19} /></span>
      </div>
      <div className="qr-card" id="printable-qr">
        <div className="qr-brand"><span className="brand-mark small"><QrCode size={15} /></span><span>ReviewFlow</span></div>
        <div className="qr-code" id="shop-qr"><QRCodeSVG value={scanUrl} size={156} level="H" includeMargin /></div>
        <h3>{shop.name}</h3>
        <p>अपना अनुभव साझा करें</p>
        <span className="qr-scan-label">SCAN • SHARE • SUPPORT LOCAL</span>
      </div>
      <div className="qr-actions">
        <button className="button button-secondary" onClick={downloadQr}><Download size={16} /> QR डाउनलोड</button>
        <button className="button button-primary" onClick={() => window.print()}><Printer size={16} /> कार्ड प्रिंट</button>
      </div>
      <a className="text-link" href={scanUrl} target="_blank" rel="noreferrer">पब्लिक पेज देखें <ExternalLink size={14} /></a>
    </section>
  );
}
