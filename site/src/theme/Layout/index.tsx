import type { ReactNode } from 'react';
import Layout from '@theme-original/Layout';
import type LayoutType from '@theme/Layout';
import type { WrapperProps } from '@docusaurus/types';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { PageMetadata } from '@docusaurus/theme-common';

type Props = WrapperProps<typeof LayoutType>;

export default function LayoutWrapper(props: Props): ReactNode {
  const { i18n, siteConfig } = useDocusaurusContext();
  const rootBaseUrl =
    i18n.currentLocale === i18n.defaultLocale
      ? siteConfig.baseUrl
      : siteConfig.baseUrl.replace(new RegExp(`${i18n.currentLocale}/$`), '');
  const socialCardEs = `${siteConfig.url}${rootBaseUrl}img/social-card-es.png`;
  return (
    <Layout {...props}>
      {i18n.currentLocale === 'es' && <PageMetadata image={socialCardEs} />}
      {props.children}
    </Layout>
  );
}
