import { useEffect } from 'react';
import config from '../config.js';
import Hero from '../components/Hero.jsx';
import SignatureMoments from '../components/SignatureMoments.jsx';
import Gallery from '../components/Gallery.jsx';
import BookingForm from '../components/BookingForm.jsx';
import Members from '../components/Members.jsx';

export default function Home() {
  useEffect(() => {
    const sectionByPath = { '/gallery': 'work', '/booking': 'book' };
    const sectionId = sectionByPath[window.location.pathname.replace(/\/$/, '')];
    if (sectionId) requestAnimationFrame(() => document.getElementById(sectionId)?.scrollIntoView());

    const revealTargets = document.querySelectorAll('.reveal-on-scroll');
    if (!('IntersectionObserver' in window)) {
      revealTargets.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    revealTargets.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="site">
      <header className="nav">
        <a href="#top" className="logo">{config.bandName}</a>
        <nav aria-label="Main navigation">
          <a href="#about">About</a><a href="#members">Members</a><a href="#moments">Moments</a><a href="#work">Gallery</a>
          <a href="#book" className="nav-cta">Book Us</a><a href="/admin/login" className="nav-admin">Admin</a>
        </nav>
      </header>

      <main>
        <Hero />
        <SignatureMoments />

        <section id="about" className="section about-section reveal-on-scroll">
          <div className="section-heading"><span className="section-eyebrow">WHO WE ARE · 03</span><h2>Music with <em>meaning.</em></h2><p className="section-sub">{config.about}</p></div>
          <div className="services">{config.services.map((service) => <article className="service" key={service.title}><span className="icon">{service.icon}</span><h3>{service.title}</h3><p>{service.text}</p></article>)}</div>
        </section>

        <div className="members-wrap reveal-on-scroll"><Members /></div>
        <Gallery />

        <section className="booking-invitation reveal-on-scroll" aria-labelledby="booking-invitation-title">
          <span className="section-eyebrow">YOUR EVENT · OUR SOUND</span>
          <h2 id="booking-invitation-title">Let's make it <em>unforgettable.</em></h2>
          <p>Tell us what you're celebrating. We'll help you find the right sound for the moment.</p>
          <a href="#book" className="btn primary">Start planning <span aria-hidden="true">↗</span></a>
        </section>

        <section id="book" className="section booking-section">
          <div className="section-heading"><span className="section-eyebrow">BOOKING ENQUIRIES · 04</span><h2>Tell us about <em>your day.</em></h2><p className="section-sub">Share a few details and let's start planning the music for your event.</p></div>
          <BookingForm />
        </section>
      </main>

      <footer className="site-footer"><div className="footer-inner"><div className="footer-brand"><a href="#top" className="footer-logo">{config.bandName}</a><p>Live music. Real connection. Moments that stay with you.</p><a className="footer-cta" href="#book">Book Soul Lift ↗</a></div><div className="footer-col"><h4>EXPLORE</h4><a href="#about">About</a><a href="#members">The band</a><a href="#moments">Signature moments</a><a href="#work">Gallery</a></div><div className="footer-col"><h4>LET'S CONNECT</h4><a href={`https://wa.me/${config.contact.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp</a>{config.contact.instagram && <a href={config.contact.instagram} target="_blank" rel="noreferrer">Instagram</a>}{config.contact.email && <a href={`mailto:${config.contact.email}`}>{config.contact.email}</a>}</div><div className="footer-col"><h4>BASED IN</h4><span>Addis Ababa</span><span>Ethiopia</span><a href="#book">Available for events ↗</a></div></div><div className="footer-bottom"><p>© {new Date().getFullYear()} {config.bandName} All rights reserved.</p><a href="#top">BACK TO TOP ↑</a></div></footer>

      <a className="float-wa" href={`https://wa.me/${config.contact.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat with Soul Lift on WhatsApp">✳</a>
    </div>
  );
}
