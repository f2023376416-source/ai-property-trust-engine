"use client";

import { FormEvent, useState } from 'react';

type Scene = {
  id: number;
  duration: number;
  description: string;
  camera: string;
  emotion: string;
  dialogue: string;
};

type Character = {
  name: string;
  description: string;
};

type Story = {
  title: string;
  style: string;
  duration: number;
  characters: Character[];
  scenes: Scene[];
};

export default function HomePage() {
  const [prompt, setPrompt] = useState('A boy discovers a magical robot in Lahore.');
  const [story, setStory] = useState<Story | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [assets, setAssets] = useState<{ generatedImages: string[]; subtitles: string | null; narration: string | null } | null>(null);
  const [error, setError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRendering, setIsRendering] = useState(false);
  const [isGeneratingAssets, setIsGeneratingAssets] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleGenerate = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setVideoUrl(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Unable to generate the story.');
      }

      setStory(data.story);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unexpected error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRender = async () => {
    if (!story) {
      setError('Generate a story before rendering.');
      return;
    }

    setError('');
    setIsRendering(true);

    try {
      const response = await fetch('/api/render-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ story }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data?.error || 'Video rendering failed.');
      }

      const blob = await response.blob();
      const nextUrl = URL.createObjectURL(blob);
      setVideoUrl(nextUrl);
    } catch (renderError) {
      setError(renderError instanceof Error ? renderError.message : 'Video render failed.');
    } finally {
      setIsRendering(false);
    }
  };

  const handleGenerateAssets = async () => {
    if (!story) {
      setError('Generate a story before creating scene assets.');
      return;
    }

    setError('');
    setIsGeneratingAssets(true);

    try {
      const response = await fetch('/api/generate-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Asset generation failed.');
      }

      setAssets({ generatedImages: data.generatedImages, subtitles: data.subtitles, narration: data.narration });
    } catch (assetError) {
      setError(assetError instanceof Error ? assetError.message : 'Asset generation failed.');
    } finally {
      setIsGeneratingAssets(false);
    }
  };

  const handleSaveProject = async () => {
    if (!story) return;
    setError('');
    setIsSaving(true);
    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, story, assets }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error || 'Unable to save project.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save project.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <main style={{ fontFamily: 'sans-serif', padding: '2rem', maxWidth: 980, margin: '0 auto' }}>
      <section style={{ background: '#111827', border: '1px solid rgba(148, 163, 184, 0.3)', borderRadius: 16, padding: '2rem' }}>
        <h1 style={{ marginTop: 0 }}>AI Story Animation Studio</h1>
        <p>Describe the idea and generate a structured story plan, then render a short MP4 from it.</p>

        <form onSubmit={handleGenerate} style={{ display: 'grid', gap: '1rem', marginTop: '2rem' }}>
          <textarea
            rows={5}
            value={prompt}
            onChange={(event) => setPrompt(event.target.value)}
            placeholder="A boy discovers a magical robot in Lahore."
            style={{ width: '100%', padding: '1rem', fontSize: '1rem', borderRadius: 10, border: '1px solid #334155', background: '#0f172a', color: '#e2e8f0' }}
          />
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button type="submit" disabled={isGenerating} style={{ padding: '0.8rem 1.2rem', fontSize: '1rem', cursor: 'pointer', borderRadius: 10 }}>
              {isGenerating ? 'Generating...' : 'Generate story'}
            </button>
            <button type="button" onClick={handleGenerateAssets} disabled={!story || isGeneratingAssets} style={{ padding: '0.8rem 1.2rem', fontSize: '1rem', cursor: 'pointer', borderRadius: 10 }}>
              {isGeneratingAssets ? 'Creating assets...' : 'Generate assets'}
            </button>
            <button type="button" onClick={handleRender} disabled={!story || isRendering} style={{ padding: '0.8rem 1.2rem', fontSize: '1rem', cursor: 'pointer', borderRadius: 10 }}>
              {isRendering ? 'Rendering MP4...' : 'Render MP4'}
            </button>
            <button type="button" onClick={handleSaveProject} disabled={!story || isSaving} style={{ padding: '0.8rem 1.2rem', fontSize: '1rem', cursor: 'pointer', borderRadius: 10 }}>
              {isSaving ? 'Saving...' : 'Save project'}
            </button>
          </div>
        </form>
      </section>

      {error ? <p style={{ color: '#fca5a5', marginTop: '1.5rem' }}>{error}</p> : null}

      {story ? (
        <section style={{ marginTop: '2rem', background: '#111827', borderRadius: 16, padding: '2rem', border: '1px solid rgba(148, 163, 184, 0.3)' }}>
          <h2>{story.title}</h2>
          <p><strong>Style:</strong> {story.style}</p>
          <p><strong>Duration:</strong> {story.duration}s</p>

          <h3>Characters</h3>
          <ul>
            {story.characters.map((character) => (
              <li key={character.name}>
                <strong>{character.name}</strong> — {character.description}
              </li>
            ))}
          </ul>

          <h3>Scenes</h3>
          <ol>
            {story.scenes.map((scene) => (
              <li key={scene.id} style={{ marginBottom: '1rem' }}>
                <strong>Scene {scene.id}</strong> ({scene.duration}s)
                <p>{scene.description}</p>
                <p><em>{scene.camera}</em> · <em>{scene.emotion}</em></p>
                <p>Dialogue: “{scene.dialogue}”</p>
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {assets ? (
        <section style={{ marginTop: '2rem', background: '#111827', borderRadius: 16, padding: '2rem', border: '1px solid rgba(148, 163, 184, 0.3)' }}>
          <h3>Generated assets</h3>
          <p>
            <strong>Subtitles:</strong>{' '}
            {assets.subtitles ? <a href={assets.subtitles} target="_blank" rel="noreferrer" style={{ color: '#7dd3fc' }}>Open VTT</a> : 'Unavailable'}
          </p>
          {assets.narration ? <audio controls src={assets.narration} style={{ width: '100%', marginBottom: '1rem' }} /> : <p>Narration is unavailable on this machine.</p>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
            {assets.generatedImages.map((imagePath) => (
              <img key={imagePath} src={imagePath} alt="story scene" style={{ width: '100%', borderRadius: 12 }} />
            ))}
          </div>
        </section>
      ) : null}

      {videoUrl ? (
        <section style={{ marginTop: '2rem' }}>
          <h3>Preview</h3>
          <video controls src={videoUrl} style={{ width: '100%', maxWidth: 800, background: '#111' }} />
          <p><a href={videoUrl} download="story-animation.mp4" style={{ color: '#7dd3fc' }}>Download MP4</a></p>
        </section>
      ) : null}
    </main>
  );
}
