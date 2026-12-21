import { Footer } from '../components/landing/Footer.jsx';
import { Hero } from '../components/landing/Hero.jsx';
import { HowItWorks } from '../components/landing/HowItWorks.jsx';
import { Modes } from '../components/landing/Modes.jsx';
import { Pipeline } from '../components/landing/Pipeline.jsx';
import { Problem } from '../components/landing/Problem.jsx';
import { Products } from '../components/landing/Products.jsx';
import { Users } from '../components/landing/Users.jsx';
import { Validation } from '../components/landing/Validation.jsx';
import { Nav } from '../components/Nav.jsx';
import { SkipLink } from '../components/SkipLink.jsx';
import { useScrollReveal } from '../hooks/useScrollReveal.js';

export default function Landing() {
  const ref = useScrollReveal();
  return (
    <div ref={ref} className="bg-navy-950">
      <SkipLink />
      <Nav />
      <main id="main">
        <Hero />
        <Problem />
        <HowItWorks />
        <Modes />
        <Products />
        <Users />
        <Validation />
        <Pipeline />
      </main>
      <Footer />
    </div>
  );
}
