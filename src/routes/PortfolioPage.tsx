import { useEffect } from 'react';
import { projects } from '../data/content';
import { Section } from '../components/Section';
import { ProjectList } from '../components/ProjectList';

export function PortfolioPage() {
  useEffect(() => {
    document.title = 'Work, Vincent Le';
  }, []);

  return (
    <Section title="Work">
      <ProjectList projects={projects} />
    </Section>
  );
}
