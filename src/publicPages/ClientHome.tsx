import { useEffect } from 'react';
import Navigation from '../homepage/components/Navigation';
import CustomCursor from '../homepage/components/CustomCursor';
import HeroSection from '../homepage/sections/HeroSection';
import CapabilitiesSection from '../homepage/sections/CapabilitiesSection';
import ImpactSection from '../homepage/sections/ImpactSection';
import ArchitectureSection from '../homepage/sections/ArchitectureSection';
import TechSection from '../homepage/sections/TechSection';
import SpecsSection from '../homepage/sections/SpecsSection';
import ContactSection from '../homepage/sections/ContactSection';
import FooterSection from '../homepage/sections/FooterSection';

export default function ClientHome() {
  useEffect(() => {
    document.body.classList.add('homepage-active');

    return () => {
      document.body.classList.remove('homepage-active');
    };
  }, []);

  return (
    <div className="bg-black min-h-screen text-white">
      <CustomCursor />
      <Navigation />
      <HeroSection />
      <CapabilitiesSection />
      <ImpactSection />
      <ArchitectureSection />
      <TechSection />
      <SpecsSection />
      <ContactSection />
      <FooterSection />
    </div>
  );
}
