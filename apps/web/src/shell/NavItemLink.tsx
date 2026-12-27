import Box from '@mui/material/Box';
import { type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useLocation } from 'react-router';

import { type NavItem } from './navItems';
import { ACCOUNT_PARAM, monthSearch } from './useMonth';

interface NavItemLinkProps {
  readonly item: NavItem;
  readonly children: (state: {
    readonly isActive: boolean;
    readonly label: string;
    readonly icon: ReactNode;
    /** How many things there are to do there, on the label's yellow; nothing for none. */
    readonly badge: ReactNode;
  }) => ReactNode;
  readonly onNavigate?: () => void;
}

/**
 * A nav link that keeps the month: leaving Überblick in September lands on September's
 * transactions. Only `?m` travels — a filter belongs to the page that set it, and a link to
 * the page already shown keeps its account.
 */
export function NavItemLink({ item, children, onNavigate }: NavItemLinkProps) {
  const { t } = useTranslation();
  const { pathname, search } = useLocation();
  const label = t(item.labelKey);
  const count = item.badge ?? 0;
  const kept = new URLSearchParams(monthSearch(search));
  const account = new URLSearchParams(search).get(ACCOUNT_PARAM);
  if (pathname === item.to && account !== null) {
    kept.set(ACCOUNT_PARAM, account);
  }
  // Read out as part of the link's name, not after it.
  const badge = count > 0 && (
    <Box
      component="span"
      aria-hidden
      sx={{
        minWidth: 20,
        height: 20,
        boxSizing: 'border-box',
        px: 0.75,
        borderRadius: '10px',
        display: 'inline-grid',
        placeItems: 'center',
        fontSize: '0.8125rem',
        fontWeight: 700,
        lineHeight: 1,
        color: 'accent.ink',
        backgroundColor: 'accent.main',
      }}
    >
      {count}
    </Box>
  );

  return (
    <NavLink
      to={{ pathname: item.to, search: kept.toString() }}
      end
      onClick={onNavigate}
      aria-label={count > 0 ? `${label} (${String(count)})` : undefined}
      style={{ textDecoration: 'none', color: 'inherit', display: 'block', height: '100%' }}
    >
      {({ isActive }) => children({ isActive, label, icon: <item.Icon fontSize="small" />, badge })}
    </NavLink>
  );
}
