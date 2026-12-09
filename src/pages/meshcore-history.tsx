import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './meshcore-history.module.css';

export default function MeshCoreHistory(): ReactNode {
  const videoUrl = useBaseUrl('/media/meshcore-history/new-england-mesh-2026.mp4');
  const posterUrl = useBaseUrl('/media/meshcore-history/opening-2026.png');
  const socialImage = useBaseUrl('/media/meshcore-history/opening-2026.png', {absolute: true});

  return (
    <Layout
      title="MeshCore history: A Network Takes Shape"
      description="Watch recorded MeshCore repeater observations accumulate across New England, and understand the difference between historical observations and a captured map snapshot.">
      <Head>
        <meta property="og:image" content={socialImage} />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      <main className={`container ${styles.page}`}>
        <header className={styles.header}>
          <Heading as="h1">A Network Takes Shape</Heading>
          <p id="video-description" className={styles.intro}>
            MeshCore repeater observations across New England, from March through December 2026.
          </p>
        </header>

        <figure className={styles.film}>
          <video
            className={styles.video}
            controls
            playsInline
            preload="metadata"
            width={1920}
            height={1080}
            poster={posterUrl}
            aria-label="A Network Takes Shape, a silent timelapse of recorded New England MeshCore repeater observations"
            aria-describedby="video-description video-summary">
            <source src={videoUrl} type="video/mp4" />
            <p>Your browser cannot play this video. <a href={videoUrl} download>Download the MP4 instead.</a></p>
          </video>
          <figcaption className={styles.metadata}>
            <span>03-29-2026 through 12-08-2026 · 59.3 seconds · Silent video</span>
            <a href={videoUrl} download="new-england-mesh-a-network-takes-shape-2026.mp4">Download MP4</a>
          </figcaption>
        </figure>

        <div className={styles.reading}>
          <Heading as="h2">How to read the video</Heading>
          <p id="video-summary">
            The video tells two different stories: the repeater identities recorded over time,
            followed by a dated snapshot of what the map contained. Neither is a count of
            unique physical installations or a guarantee of radio connectivity.
          </p>

          <section className={styles.phase}>
            <Heading as="h3">The buildup: all observed over time</Heading>
            <p>
              This is a cumulative observation history, <strong>not a live or recently active count</strong>.
              Once a repeater identity has been recorded, it stays in this historical view,
              even if it later stops appearing on the live map.
            </p>
            <p>
              The sequence begins on <time dateTime="2026-03-29">03-29-2026</time> with{' '}
              <strong>403 identities already observed</strong>. The opening is not 403 new
              installations that day. The recorded New England total reaches{' '}
              <strong>2,410 identities</strong> by <time dateTime="2026-12-07">12-07-2026</time>.
            </p>
          </section>

          <section className={styles.phase}>
            <Heading as="h3">The ending: a captured map snapshot</Heading>
            <p>
              The final view switches to the map snapshot saved on{' '}
              <time dateTime="2026-12-08T07:46:49.873631-05:00">12-08-2026 at 07:46 AM Eastern Time</time>.
              It contains <strong>1,492 repeater identities across the full map feed</strong>,
              of which <strong>930 are in New England</strong>.
            </p>
            <p>
              That is a different population and geographic scope from the historical total.
              The change is not a tally of repeaters going offline. Being present in the
              captured map also does not prove a repeater was continuously online or reachable.
            </p>
            <p><a href="https://map.newenglandme.sh/">Open the live MeshCore map</a> for the map as it is now.</p>
          </section>

          <details className={styles.notes}>
            <summary>About the records and how the video was made</summary>
            <div>
              <p>
                The history was reconstructed from retained CoreScope records and archived map
                states, with full public keys used to merge duplicate observations. The
                historical selection covers Connecticut, Maine, Massachusetts, New Hampshire,
                Rhode Island, and Vermont.
              </p>
              <ul>
                <li>Counts represent repeater identities. A device with a new public key can appear as a different identity.</li>
                <li>Dates reflect the earliest surviving evidence, not confirmed installation dates.</li>
                <li>Historical markers use the latest retained New England coordinates, not a reconstruction of each node's past movements.</li>
                <li>Gaps in the retained records are not proof of an empty or offline network. This is not a complete daily online census or a radio coverage map.</li>
              </ul>
              <p>
                Python and Pillow rendered the maps and animation frames. FFmpeg encoded the
                image sequence into the final video. The closing view uses the actual captured
                map membership rather than an estimated active-node total.
              </p>
            </div>
          </details>

          <p className={styles.thanks}>
            Thanks to everyone running repeaters and helping people get on the mesh, all across
            New England. It's pretty cool seeing everyone's work on one map.
          </p>
        </div>
      </main>
    </Layout>
  );
}
