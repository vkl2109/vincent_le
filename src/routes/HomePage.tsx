import { Link } from '@tanstack/react-router';
import { featuredProjects, projects } from '../data/content';
import { Hero } from '../components/Hero';
import { Section } from '../components/Section';
import { ProjectList } from '../components/ProjectList';
import { Resume } from '../components/Resume';

export function HomePage() {
  return (
    <>
      <Hero />
      <Resume />
      <Section
        id="work"
        title="Selected work"
        aside={<Link to="/portfolio">All {projects.length} projects</Link>}
      >
        <ProjectList projects={featuredProjects} />
      </Section>
    </>
  );
}
