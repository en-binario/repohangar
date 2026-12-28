import type { ReactNode } from 'react';
import LinkItem from '@theme-original/Footer/LinkItem';
import type LinkItemType from '@theme/Footer/LinkItem';
import type { WrapperProps } from '@docusaurus/types';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

type Props = WrapperProps<typeof LinkItemType>;

export default function FooterLinkItemWrapper(props: Props): ReactNode {
  const { i18n } = useDocusaurusContext();
  const item =
    i18n.currentLocale === 'es' && props.item.href === 'https://enbinario.com'
      ? { ...props.item, href: 'https://enbinario.com/es/' }
      : props.item;
  return <LinkItem {...props} item={item} />;
}
