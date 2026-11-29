import type { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

type Feature = {
  title: ReactNode;
  text: ReactNode;
  gif: string;
  alt: string;
  to: string;
  more: ReactNode;
};

function getFeatures(): Feature[] {
  return [
    {
      title: <Translate id="homepage.features.fetchPull.title">Fetch and pull everything at once</Translate>,
      text: (
        <Translate
          id="homepage.features.fetchPull.text"
          values={{
            keyF: <kbd>F</kbd>,
            pullAll: <strong>Pull all (ff)</strong>,
          }}
        >
          {
            '{keyF} fetches every repository. {pullAll} fast-forwards the clean ones and skips the rest with a reason, never forcing, merging or rebasing. A result panel fixes what was skipped in one click.'
          }
        </Translate>
      ),
      gif: 'd2-fetch-pull.gif',
      alt: translate({
        id: 'homepage.features.fetchPull.alt',
        message:
          'Fetch all, then Pull (ff) on the repositories that are behind; Stash and pull fixes the one that was skipped',
      }),
      to: '/docs/guide/batch-operations/',
      more: <Translate id="homepage.features.fetchPull.more">Fetch and pull</Translate>,
    },
    {
      title: <Translate id="homepage.features.branches.title">One branch across repositories</Translate>,
      text: (
        <Translate
          id="homepage.features.branches.text"
          values={{
            keyN: <kbd>n</kbd>,
            keyB: <kbd>b</kbd>,
          }}
        >
          {
            'Select the repositories of a feature, press {keyN} and type the branch name once. {keyB} switches them all back, offering to stash the ones with uncommitted changes.'
          }
        </Translate>
      ),
      gif: 'd3-branches.gif',
      alt: translate({
        id: 'homepage.features.branches.alt',
        message: 'n creates a branch in three selected repositories; b switches them back to main, stashing the dirty one',
      }),
      to: '/docs/guide/branches/',
      more: <Translate id="homepage.features.branches.more">Branches across repositories</Translate>,
    },
    {
      title: <Translate id="homepage.features.createMr.title">Merge requests in one keystroke</Translate>,
      text: (
        <Translate
          id="homepage.features.createMr.text"
          values={{
            keyM: <kbd>m</kbd>,
            ctrlEnter: (
              <>
                <kbd>Ctrl</kbd>+<kbd>Enter</kbd>
              </>
            ),
          }}
        >
          {
            "{keyM} opens the Create MR drawer filled in from your team's profile: target, title, reviewers, labels, squash. {ctrlEnter} pushes the branch and creates it, on GitLab or GitHub."
          }
        </Translate>
      ),
      gif: 'd4-create-mr.gif',
      alt: translate({
        id: 'homepage.features.createMr.alt',
        message: 'm opens the Create MR drawer filled in from the profile; Ctrl+Enter pushes 2 commits and creates !142',
      }),
      to: '/docs/merge-requests/creating/',
      more: <Translate id="homepage.features.createMr.more">Creating merge requests</Translate>,
    },
    {
      title: <Translate id="homepage.features.linkedMrs.title">Linked merge requests for a whole feature</Translate>,
      text: (
        <Translate
          id="homepage.features.linkedMrs.text"
          values={{
            keyM: <kbd>m</kbd>,
          }}
        >
          {
            'Filter by the ticket, select all, press {keyM}: one merge request or pull request per repository, each description linking the others.'
          }
        </Translate>
      ),
      gif: 'd5-linked-mrs.gif',
      alt: translate({
        id: 'homepage.features.linkedMrs.alt',
        message:
          'Three repositories of ABC-123 selected; m creates !142, !143 and #311, each description linking the others',
      }),
      to: '/docs/merge-requests/several-repositories/',
      more: <Translate id="homepage.features.linkedMrs.more">Several repositories</Translate>,
    },
    {
      title: <Translate id="homepage.features.gitGraph.title">Git Graph beside the dashboard</Translate>,
      text: (
        <Translate
          id="homepage.features.gitGraph.text"
          values={{
            keyE: <kbd>e</kbd>,
            keyS: <kbd>s</kbd>,
          }}
        >
          {
            "Click a repository name and its graph opens in Git Graph, or in VS Code's Source Control Graph when Git Graph isn't installed. {keyE} reveals it in the Explorer, {keyS} shows its changes."
          }
        </Translate>
      ),
      gif: 'd7-split-graph.gif',
      alt: translate({
        id: 'homepage.features.gitGraph.alt',
        message: 'The dashboard on the left and Git Graph on the right, switching repository with each click on a name',
      }),
      to: '/docs/integrations/git-graph/',
      more: <Translate id="homepage.features.gitGraph.more">Git Graph integration</Translate>,
    },
  ];
}

function Demo({ gif, alt, eager = false }: { gif: string; alt: string; eager?: boolean }) {
  return (
    <figure className={styles.window}>
      <div className={styles.windowBar} aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <img
        src={useBaseUrl(`/media/${gif}`)}
        alt={alt}
        width={1279}
        height={799}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </figure>
  );
}

export default function Home(): ReactNode {
  const features = getFeatures();
  return (
    <Layout
      title={translate({
        id: 'homepage.meta.title',
        message: 'Multi-repo Git dashboard for VS Code',
      })}
      description={translate({
        id: 'homepage.meta.description',
        message:
          "RepoHangar shows every Git repository in your VS Code workspace on one dashboard, acts on all of them at once, and creates GitLab merge requests and GitHub pull requests with your team's defaults.",
      })}
    >
      <header className={styles.hero}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div>
              <p className={styles.badge}>
                <Translate id="homepage.hero.badge">Preview · VS Code extension</Translate>
              </p>
              <Heading as="h1" className={styles.title}>
                <Translate id="homepage.hero.title">Every repository in your workspace, on one dashboard.</Translate>
              </Heading>
              <p className={styles.lead}>
                <Translate id="homepage.hero.lead">
                  {
                    "RepoHangar shows the branch, sync state, changes and merge request of every Git repository at a glance, acts on all of them at once, and opens GitLab merge requests or GitHub pull requests with your team's defaults in one keystroke."
                  }
                </Translate>
              </p>
              <div className={styles.actions}>
                <Link className="button button--primary button--lg" to="/docs/getting-started/">
                  <Translate id="homepage.hero.getStarted">Get started</Translate>
                </Link>
                <Link className="button button--secondary button--lg" href="https://github.com/en-binario/repohangar">
                  <Translate id="homepage.hero.viewOnGitHub">View on GitHub</Translate>
                </Link>
              </div>
              <p className={styles.shortcut}>
                <Translate
                  id="homepage.hero.shortcut"
                  values={{
                    winKey: (
                      <>
                        <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>H</kbd>
                      </>
                    ),
                    macKey: (
                      <>
                        <kbd>Ctrl</kbd>+<kbd>Cmd</kbd>+<kbd>H</kbd>
                      </>
                    ),
                  }}
                >
                  {'{winKey} opens it ({macKey} on macOS).'}
                </Translate>
              </p>
            </div>
            <Demo
              gif="d1-dashboard.gif"
              alt={translate({
                id: 'homepage.hero.demoAlt',
                message:
                  'Click the status bar icon or press Ctrl+Alt+H to open the dashboard; the / filter, the Behind chip, sorting by Sync and the key help',
              })}
              eager
            />
          </div>
        </div>
      </header>

      <main>
        <section
          className={styles.highlights}
          aria-label={translate({
            id: 'homepage.highlights.ariaLabel',
            message: 'Highlights',
          })}
        >
          <div className="container">
            <ul className={styles.highlightList}>
              <li>
                <strong>
                  <Translate id="homepage.highlights.live.title">Live</Translate>
                </strong>
                <span>
                  <Translate id="homepage.highlights.live.text">
                    Rows update as soon as Git changes. RepoHangar never polls.
                  </Translate>
                </span>
              </li>
              <li>
                <strong>
                  <Translate id="homepage.highlights.keyboard.title">Keyboard first</Translate>
                </strong>
                <span>
                  <Translate id="homepage.highlights.keyboard.text">
                    Move, filter, select and act without the mouse. Press ? for every key.
                  </Translate>
                </span>
              </li>
              <li>
                <strong>
                  <Translate id="homepage.highlights.providers.title">GitLab and GitHub</Translate>
                </strong>
                <span>
                  <Translate id="homepage.highlights.providers.text">
                    Including self-hosted GitLab and GitHub Enterprise.
                  </Translate>
                </span>
              </li>
              <li>
                <strong>
                  <Translate id="homepage.highlights.localTokens.title">Tokens stay local</Translate>
                </strong>
                <span>
                  <Translate id="homepage.highlights.localTokens.text">
                    {"In VS Code's secret storage, sent only to their own host."}
                  </Translate>
                </span>
              </li>
            </ul>
          </div>
        </section>

        {features.map((f, i) => (
          <section key={f.gif} className={styles.feature}>
            <div className={`container ${styles.featureGrid} ${i % 2 ? styles.reverse : ''}`}>
              <div className={styles.featureText}>
                <Heading as="h2">{f.title}</Heading>
                <p>{f.text}</p>
                <Link to={f.to}>{f.more} →</Link>
              </div>
              <Demo gif={f.gif} alt={f.alt} />
            </div>
          </section>
        ))}

        <section className={styles.cta}>
          <div className="container">
            <Heading as="h2">
              <Translate id="homepage.cta.title">Try it on your workspace</Translate>
            </Heading>
            <p>
              <Translate id="homepage.cta.text">
                Free and open source under the MIT License. Requires VS Code 1.93 or later and Git.
              </Translate>
            </p>
            <Link className="button button--primary button--lg" to="/docs/getting-started/">
              <Translate id="homepage.cta.button">Install RepoHangar</Translate>
            </Link>
          </div>
        </section>
      </main>
    </Layout>
  );
}
