import { ArrowUpRight, Check } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { company, contact } from '../config/site';

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section studio-section">
      <div className="container-x">
        <Reveal className="studio-intro">
          <p className="eyebrow"><span className="section-index">01 /</span> About S&amp;D</p>
          <div>
            <p className="studio-location">Shailesh Gaurishankar Pal &amp; Dinesh Dalsingar Rajbhar · Malad East, Mumbai</p>
            <h2 id="about-title" className="h-section">A strong foundation.<br /><span className="muted-serif">A considered finish.</span></h2>
            <div className="studio-copy"><p>{company.name} (also known as SND Build Solution) brings together interior work, renovation and construction across Malad East and Mumbai. From civil foundations to bespoke interior finishing, we build spaces designed for everyday living.</p><p>Speak with {contact.names} about your residential or commercial project. Our services cover interior work, furniture and carpentry, home renovation, construction and civil work, tiles, marble and granite, plumbing and electrical, aluminium, glass and uPVC, and painting and finishing.</p></div>
            <a href="#contact" className="text-link">Talk to Shailesh Gaurishankar Pal &amp; Dinesh Dalsingar Rajbhar <ArrowUpRight size={19} /></a>
          </div>
        </Reveal>
        <div className="studio-principles">{company.values.map((value) => <span key={value}><Check size={16} />{value}</span>)}</div>
      </div>
    </section>
  );
}
