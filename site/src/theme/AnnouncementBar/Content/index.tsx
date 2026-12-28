import type { ReactNode } from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import Translate from '@docusaurus/Translate';
import type { Props } from '@theme/AnnouncementBar/Content';
import styles from './styles.module.css';

export default function AnnouncementBarContent(props: Props): ReactNode {
  return (
    <div {...props} className={clsx(styles.content, props.className)}>
      <Translate
        id="theme.announcementBar.previewVsix"
        values={{
          vsixLink: (
            <Link to="/docs/getting-started/">
              <Translate id="theme.announcementBar.previewVsix.link">VSIX file</Translate>
            </Link>
          ),
        }}
      >
        {'RepoHangar is in preview: install it from a {vsixLink} until it reaches the VS Code Marketplace.'}
      </Translate>
    </div>
  );
}
