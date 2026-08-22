"use client";

import { useEffect, useState } from 'react';

type Scene = { id: number; duration: number; description: string; camera: string; emotion: string; dialogue: string };
type Story = { title: string; style: string; duration: number; characters: { name: string; description: string }[]; scenes: Scene[] };

export default function ProjectDetailPage({ params }: { params: { id: string } }) {
  const [story, setStory] = useState<Story | null>(null);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isRendering, setIsRendering] = useState(false);

  useEffect(() => {
    fetch(`/api/projects/${params.id}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error || 'Project not found.');
        setStory(data.project.story);
      })
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : 'Unable to load project.'));
  }, [params.id]);

  const updateScene = (index: number, field: keyof Scene, value: string) => {
    if (!story) return;
    const scenes = story.scenes.map((scene, sceneIndex) => sceneIndex === index ? { ...scene, [field]: field === 'duration' ? Number(value) : value } : scene);
    setStory({ ...story, scenes, duration: scenes.reduce((sum, scene) => sum + Number(scene.duration), 0) });
  };

  const saveProject = async () => {
    if (!story) return;
    setIsSaving(true); setError(''); setStatus('');
    try {
      const response = await fetch(`/api/projects/${params.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ story }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Unable to save project.');
      setStory(data.project.story); setStatus('Project saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save project.');
    } finally { setIsSaving(false); }
  };

  const renderVideo = async () => {
    if (!story) return;
    setIsRendering(true); setError(''); setStatus('');
    try {
      const response = await fetch('/api/render-video', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ story }) });
      if (!response.ok) { const data = await response.json(); throw new Error(data?.error || 'Rendering failed.'); }
      setVideoUrl(URL.createObjectURL(await response.blob())); setStatus('Render complete.');
    } catch (renderError) {
      setError(renderError instanceof Error ? renderError.message : 'Rendering failed.');
    } finally { setIsRendering(false); }
  };

  if (!story && !error) return <main style={{ padding: '2rem' }}><p>Loading project...</p></main>;
  if (!story) return <main style={{ padding: '2rem' }}><p style={{ color: '#fca5a5' }}>{error}</p></main>;

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: 980, margin: '0 auto' }}>
      <p><a href="/projects" style={{ color: '#7dd3fc' }}>Back to projects</a></p>
      <section style={{ background: '#111827', border: '1px solid rgba(148, 163, 184, 0.3)', borderRadius: 16, padding: '2rem' }}>
        <h1>Project editor</h1>
        <label>Title<input value={story.title} onChange={(event) => setStory({ ...story, title: event.target.value })} style={{ display: 'block', width: '100%', padding: '0.7rem', margin: '0.4rem 0 1rem' }} /></label>
        <label>Style<input value={story.style} onChange={(event) => setStory({ ...story, style: event.target.value })} style={{ display: 'block', width: '100%', padding: '0.7rem', margin: '0.4rem 0 1rem' }} /></label>
        <p><strong>Total duration:</strong> {story.duration}s</p>
        <h2>Scenes</h2>
        <div style={{ display: 'grid', gap: '1rem' }}>
          {story.scenes.map((scene, index) => (
            <article key={scene.id} style={{ border: '1px solid #334155', borderRadius: 10, padding: '1rem' }}>
              <h3>Scene {scene.id}</h3>
              <label>Duration<input type="number" min="1" value={scene.duration} onChange={(event) => updateScene(index, 'duration', event.target.value)} style={{ display: 'block', width: 120, padding: '0.5rem', margin: '0.4rem 0' }} /></label>
              <label>Description<textarea value={scene.description} onChange={(event) => updateScene(index, 'description', event.target.value)} style={{ display: 'block', width: '100%', minHeight: 70, padding: '0.5rem', margin: '0.4rem 0' }} /></label>
              <label>Dialogue<input value={scene.dialogue} onChange={(event) => updateScene(index, 'dialogue', event.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', margin: '0.4rem 0' }} /></label>
              <label>Emotion<input value={scene.emotion} onChange={(event) => updateScene(index, 'emotion', event.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', margin: '0.4rem 0' }} /></label>
              <label>Camera<input value={scene.camera} onChange={(event) => updateScene(index, 'camera', event.target.value)} style={{ display: 'block', width: '100%', padding: '0.5rem', margin: '0.4rem 0' }} /></label>
            </article>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '0.8rem', flexWrap: 'wrap', marginTop: '1.5rem' }}>
          <button type="button" onClick={saveProject} disabled={isSaving}>{isSaving ? 'Saving...' : 'Save changes'}</button>
          <button type="button" onClick={renderVideo} disabled={isRendering}>{isRendering ? 'Rendering...' : 'Render video'}</button>
        </div>
        {status ? <p style={{ color: '#86efac' }}>{status}</p> : null}
        {error ? <p style={{ color: '#fca5a5' }}>{error}</p> : null}
      </section>
      {videoUrl ? <section style={{ marginTop: '2rem' }}><h2>Preview</h2><video controls src={videoUrl} style={{ width: '100%', background: '#000' }} /><p><a href={videoUrl} download={`${story.title.replace(/\s+/g, '-').toLowerCase()}.mp4`} style={{ color: '#7dd3fc' }}>Download MP4</a></p></section> : null}
    </main>
  );
}
