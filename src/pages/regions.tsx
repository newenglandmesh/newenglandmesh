import type {ReactNode} from 'react';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';

import styles from './regions.module.css';

const proposedRegionCodes = ['erie', 'mrv', 'ct-ffc'];

export default function Regions(): ReactNode {
  return (
    <Layout
      title="MeshCore Region Boundaries"
      description="Generated MeshCore coordination boundaries with notes on New England Mesh scope and suggested external regions.">
      <main className={styles.page}>
        <header className={styles.header}>
          <div className="container">
            <Heading as="h1" className={styles.title}>
              MeshCore Region Boundaries
            </Heading>
            <p className={styles.lead}>
              This map is a planning aid for MeshCore region coordination. It
              shows generated GeoJSON boundaries over OpenStreetMap so operators
              can inspect official New England regions, external regions
              coordinated with local operators, and suggested external regions.
            </p>
            <div className={styles.actions}>
              <a
                className="button button--primary button--lg"
                href="/regions/map"
                rel="noopener noreferrer"
                target="_blank">
                Open the region map
              </a>
            </div>
          </div>
        </header>

        <section className={styles.section}>
          <div className="container">
            <div className={styles.grid}>
              <article className={styles.panel}>
                <Heading as="h2">What the map shows</Heading>
                <p>
                  Boundaries are generated mostly from U.S. Census state,
                  county, and town cartographic files, with special source data where
                  noted. They are intended for coordination, not legal,
                  regulatory, or emergency service boundaries.
                </p>
              </article>
              <article className={styles.panel}>
                <Heading as="h2">Official New England regions</Heading>
                <p>
                  New England Mesh is responsible for defining the regions within
                  New England: Connecticut, Rhode Island, Massachusetts, Vermont,
                  New Hampshire, Maine, and their coordinated subregions. These
                  regions may change as the group evolves. The statewide <code>ma</code>
                  region covers all Massachusetts; <code>bos</code> remains the
                  primary Boston / Eastern Massachusetts region and does not
                  extend into New Hampshire.
                </p>
              </article>
              <article className={styles.panel}>
                <Heading as="h2">Political boundaries</Heading>
                <p>
                  Some map regions follow established political or public
                  administrative boundaries rather than New England Mesh-defined
                  boundaries. Current region codes: <code>east</code>, <code>northeast</code>,
                  and <code>adk</code>. The broad multi-state <code>east</code> region is
                  optional because it is unusual compared with the other, more
                  geographically focused region codes.
                </p>
              </article>
              <article className={styles.panel}>
                <Heading as="h2">Coordinated external regions</Heading>
                <p>
                  Some regions outside New England were developed in coordination
                  with local operators. The currently coordinated
                  external regions are <code>nyc</code>, <code>alb</code>,
                  <code>mv</code>, and <code>hv</code>.
                </p>
              </article>
              <article className={styles.panel}>
                <Heading as="h2">Suggested external regions</Heading>
                <p>
                  These regions are drawn from nearby coordinated regions and
                  public geographic boundaries. They are suggestions for people
                  living there, not boundaries defined by New England Mesh.
                </p>
              </article>
            </div>

            <article className={`${styles.panel} ${styles.notice}`}>
              <Heading as="h2">Emergency-only umbrella regions</Heading>
              <p>
                The broad <code>east</code> and <code>northeast</code> regions are
                intended for emergency communications across regional boundaries,
                not routine chat or default nationwide forwarding. Emergency use
                means an imminent threat to life or property. Use your local
                region for ordinary traffic.
              </p>
              <p>
                Coordinate with repeater operators before relying on either
                umbrella region: a boundary on this map does not guarantee
                forwarding or coverage. Preparedness tests should be coordinated
                in advance. Repeated misuse may lead operators to disable
                forwarding for these regions.
              </p>
              <p>
                Wildcard forwarding (<code>*</code>) is currently required on all
                repeaters for remote management of distant repeaters. Keep it
                enabled; it cannot currently be removed as part of region
                adoption or emergency-channel policy. The emergency-only guidance
                applies to <code>east</code> and <code>northeast</code>, not to
                disabling the wildcard region. Reminder bots and restrictions on
                those umbrella regions are proposals, not protections implemented
                by this website.
              </p>
            </article>

            <article className={`${styles.panel} ${styles.notice}`}>
              <Heading as="h2">Before using a region code</Heading>
              <p>
                Coordinate with the people operating in that area. Region codes
                such as <code>bos</code>, <code>ct-rv</code>, <code>hud</code>,
                <code>adk</code>, and <code>erie</code> are map labels for
                planning and discussion. The interactive map identifies each
                region as official, political-boundary, proposed, coordinated
                external, or suggested external.
              </p>
            </article>

            <section className={styles.key} aria-label="Region status key">
              <Heading as="h2">Coordinator Review Key</Heading>
              <div className={styles.keyGrid}>
                <article className={styles.keyItem}>
                  <Heading as="h3">Official New England</Heading>
                  <p>Official New England Mesh coordination regions; they may evolve with the group.</p>
                  <div className={styles.codeList}>
                    <code>me</code><code>nh</code><code>vt</code><code>ma</code><code>bos</code>
                    <code>bur</code><code>fbg</code><code>northbridge</code><code>pv</code><code>brk</code><code>ct</code><code>ct-rv</code>
                    <code>ri</code>
                  </div>
                </article>
                <article className={styles.keyItem}>
                  <Heading as="h3">Political Boundaries</Heading>
                  <p>Regions based on established political or public administrative boundaries.</p>
                  <div className={styles.codeList}>
                    <code>east</code><code>northeast</code><code>adk</code>
                  </div>
                </article>
                {proposedRegionCodes.length > 0 && (
                  <article className={`${styles.keyItem} ${styles.proposedKeyItem}`}>
                    <Heading as="h3">Proposed</Heading>
                    <p>Regions proposed for coordinator review and not yet adopted as official.</p>
                    <div className={styles.codeList}>
                      {proposedRegionCodes.map((code) => <code key={code}>{code}</code>)}
                    </div>
                  </article>
                )}
                <article className={styles.keyItem}>
                  <Heading as="h3">Coordinated External</Heading>
                  <p>External regions coordinated with people operating in those areas.</p>
                  <div className={styles.codeList}>
                    <code>hud</code><code>nyc</code><code>li</code>
                    <code>alb</code><code>mv</code><code>hv</code>
                  </div>
                </article>
                <article className={`${styles.keyItem} ${styles.extrapolatedKeyItem}`}>
                  <Heading as="h3">Suggested External</Heading>
                  <p>Suggested coordination areas outside New England, not regions defined by New England Mesh.</p>
                  <div className={styles.codeList}>
                    <code>msv</code>
                  </div>
                </article>
              </div>
            </section>

            <section className={styles.repeaterCli} aria-label="MeshCore repeater CLI commands">
              <Heading as="h2">MeshCore Repeater CLI</Heading>
              <article className={styles.cliPanel}>
                <p>Add and allow the region codes served by the repeater:</p>
                <pre><code>{`region put <region-code>
region allowf <region-code>
region allowf *
region save`}</code></pre>
                <p>
                  Wildcard forwarding is required on all repeaters for remote
                  management of distant repeaters. Keep <code>region allowf *</code>
                  enabled and save the configuration. See the{' '}
                  <a href="https://docs.meshcore.io/cli_commands/">MeshCore CLI reference</a>
                  {' '}for the full command set.
                </p>
              </article>
            </section>
          </div>
        </section>
      </main>
    </Layout>
  );
}
