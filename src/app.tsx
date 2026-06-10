import ContactSection from "@/components/contact-section";
import ProjectsSection from "@/components/projects-section";
import TimelineSection from "@/components/timeline-section";
import WelcomeSection from "@/components/welcome-section";

function App() {
  return (
    <main className="min-h-screen bg-white text-gray-900">
      <WelcomeSection />
      <TimelineSection />
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}

export default App;
