import config from '../config.js';

// Builds the correct link for each channel, optionally with a pre-filled message.
export function buildLinks(message = '') {
  const { email, whatsapp, telegram, instagram } = config.contact;
  const text = encodeURIComponent(message || `Hi ${config.bandName}, I'd like to ask about booking you.`);
  return [
    { key: 'whatsapp', label: 'WhatsApp', href: `https://wa.me/${whatsapp}?text=${text}`, color: '#25D366' },
    { key: 'telegram', label: 'Telegram', href: `https://t.me/${telegram}`, color: '#2AABEE' },
    { key: 'instagram', label: 'Instagram', href: `https://instagram.com/${instagram}`, color: '#E1306C' },
    {
      key: 'email',
      label: 'Email',
      href: `mailto:${email}?subject=${encodeURIComponent('Booking inquiry')}&body=${text}`,
      color: '#f5b83d',
    },
  ];
}

export default function ContactButtons({ message }) {
  return (
    <div className="contact-buttons">
      {buildLinks(message).map((l) => (
        <a
          key={l.key}
          className="contact-btn"
          style={{ '--c': l.color }}
          href={l.href}
          target="_blank"
          rel="noreferrer"
        >
          {l.label}
        </a>
      ))}
    </div>
  );
}