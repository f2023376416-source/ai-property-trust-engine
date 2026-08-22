"use client";

import { useEffect, useState } from 'react';

type Project = { id: string; title: string; prompt: string; story: { scenes?: unknown[] }; createdAt: string };

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    fetch('/api/projects').then((response) => response.json()).then((data) => setProjects(data.projects ?? []));
  }, []);

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: 960, margin: '0 auto' }}>
      <h1>My Projects</h1>
      {projects.length === 0 ? <p>No saved projects yet. Generate your first short story from the home page.</p> : (
        <div style={{ display: 'grid', gap: '1rem' }}>
          {projects.map((project) => (
            <article key={project.id} style={{ background: '#111827', border: '1px solid rgba(148, 163, 184, 0.3)', borderRadius: 16, padding: '1.5rem' }}>
              <h2><a href={`/projects/${project.id}`} style={{ color: '#f8fafc' }}>{project.title}</a></h2>
              <p>{project.prompt}</p>
              <small>{project.story.scenes?.length ?? 0} scenes · {new Date(project.createdAt).toLocaleString()}</small>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
