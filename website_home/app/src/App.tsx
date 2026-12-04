import Navigation from './components/Navigation';
import CustomCursor from './components/CustomCursor';
import HeroSection from './sections/HeroSection';
import CapabilitiesSection from './sections/CapabilitiesSection';
import ImpactSection from './sections/ImpactSection';
import ArchitectureSection from './sections/ArchitectureSection';
import TechSection from './sections/TechSection';
import SpecsSection from './sections/SpecsSection';
import ContactSection from './sections/ContactSection';
import FooterSection from './sections/FooterSection';

function App() {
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

export default App;
