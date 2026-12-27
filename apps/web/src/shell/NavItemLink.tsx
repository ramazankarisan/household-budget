import Badge from '@mui/material/Badge';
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
    /** How many things there are to do there; 0 for none. */
    readonly count: number;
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
  const badge = item.badge ?? 0;
  const kept = new URLSearchParams(monthSearch(search));
  const account = new URLSearchParams(search).get(ACCOUNT_PARAM);
  if (pathname === item.to && account !== null) {
    kept.set(ACCOUNT_PARAM, account);
  }
  const icon = (
    <Badge
      badgeContent={badge}
      color="warning"
      max={999}
      invisible={badge === 0}
      slotProps={{ badge: { 'aria-hidden': true } }}
    >
      <item.Icon fontSize="small" />
    </Badge>
  );

  return (
    <NavLink
      to={{ pathname: item.to, search: kept.toString() }}
      end
      onClick={onNavigate}
      aria-label={badge > 0 ? `${label} (${String(badge)})` : undefined}
      style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
    >
      {({ isActive }) => (
        <Box component="span">{children({ isActive, label, icon, count: badge })}</Box>
      )}
    </NavLink>
  );
}
