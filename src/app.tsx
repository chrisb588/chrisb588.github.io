import ContactSection from "@/components/contact-section";
import ProjectsSection from "@/components/projects-section";
import TimelineSection from "@/components/timeline-section";
import WelcomeSection from "@/components/welcome-section";

function App() {
  return (
    <main className="min-h-screen bg-bg text-fg">
      <WelcomeSection />
      <TimelineSection />
      <ProjectsSection />
      <ContactSection />
    </main>
  );
}

export default App;
