import { ArrowUpRight, Check } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import { company } from '../config/site';

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section studio-section">
      <div className="container-x">
        <Reveal className="studio-intro">
          <p className="eyebrow"><span className="section-index">01 /</span> About S&amp;D</p>
          <div>
            <p className="studio-location">Shailesh Gaurishankar Pal &amp; Dinesh Dalsingar Rajbhar · Malad East, Mumbai</p>
            <h2 id="about-title" className="h-section">A strong foundation.<br /><span className="muted-serif">A considered finish.</span></h2>
            <div className="studio-copy"><p><strong>{company.name}</strong> (SND Build Solution) is a Mumbai-based interior work, renovation, and turnkey construction company led by <strong>Shailesh Pal</strong> (Shailesh Gaurishankar Pal) and <strong>Dinesh Rajbhar</strong> (Dinesh Dalsingar Rajbhar), operating out of Malad East, Mumbai.</p><p>Guided by quality, durability, and reliability, our team handles residential and commercial interior work, bespoke furniture and carpentry, home renovation, civil construction, tiles, marble and granite, plumbing and electrical, aluminium, glass and uPVC systems, and painting and finishing.</p></div>
            <a href="#contact" className="text-link">Talk to Shailesh Gaurishankar Pal &amp; Dinesh Dalsingar Rajbhar <ArrowUpRight size={19} /></a>
          </div>
        </Reveal>
        <div className="studio-principles">{company.values.map((value) => <span key={value}><Check size={16} />{value}</span>)}</div>
      </div>
    </section>
  );
}
