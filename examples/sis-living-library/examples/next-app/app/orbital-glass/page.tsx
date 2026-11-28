'use client';

import { GlassSurface, StarlightButton } from '@starlight/living-design';
import { useState } from 'react';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/instrument-sans/latin-400.css';
import '@fontsource/instrument-sans/latin-500.css';
import '@fontsource/instrument-sans/latin-600.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import styles from './orbital-glass.module.css';

export default function OrbitalGlassPage() {
  const [replay, setReplay] = useState(0);
  const [opaque, setOpaque] = useState(false);

  return (
    <main className={styles.page} data-theme="midnight" data-transparency={opaque ? 'opaque' : 'auto'}>
      <div className={styles.layout}>
        <header className={styles.intro}>
          <p className={styles.kicker}>Starlight Design Intelligence</p>
          <h1>Orbital <em>Glass</em></h1>
          <p className={styles.lede}>
            A material study in how glass catches light, holds depth, and frames an interface.
          </p>
        </header>

        <div
          className={styles.stage}
          role="img"
          aria-label="A tilted orbit crosses an upright lens, with a small companion point at its upper right."
        >
          <div className={styles.axis} />
          <div className={styles.orbit} />
          <div className={styles.lens} data-part="lens" />
          <div
            key={replay}
            className={styles.light}
            data-replay={replay > 0 ? 'active' : undefined}
          />
          <div className={styles.companion} />
        </div>

        <GlassSurface className={styles.card}>
          <div>
            <h2>Edge light</h2>
            <p>Warm light traces the upper rim. A cool edge defines the lower curve.</p>
          </div>
          <div className={styles.controls}>
            <StarlightButton
              className={styles.replay}
              variant="secondary"
              onClick={() => setReplay(count => count + 1)}
            >
              Replay light
            </StarlightButton>
            <StarlightButton
              variant="secondary"
              aria-pressed={opaque}
              onClick={() => {
                setOpaque(value => !value);
                setReplay(0);
              }}
            >
              Solid relief
            </StarlightButton>
          </div>
        </GlassSurface>
      </div>
    </main>
  );
}
