import type { ReactNode } from 'react';
import DefaultNavbarItem from '@theme-original/NavbarItem/DefaultNavbarItem';
import type DefaultNavbarItemType from '@theme/NavbarItem/DefaultNavbarItem';
import type { WrapperProps } from '@docusaurus/types';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

type Props = WrapperProps<typeof DefaultNavbarItemType>;

export default function DefaultNavbarItemWrapper(props: Props): ReactNode {
  const { i18n } = useDocusaurusContext();
  const href =
    i18n.currentLocale === 'es' && props.href === 'https://enbinario.com'
      ? 'https://enbinario.com/es/'
      : props.href;
  return <DefaultNavbarItem {...props} href={href} />;
}
