import { isValidPath } from './helpers';

const BASE = {
   AUTHORIZE: '',
   ADMIN: '/admin',
   LEADER: '/leader',
   MEMBER: '/member',
};

export const ROUTE = {
   HOME: '/',
   AUTHORIZE: {
      LOGIN: `${BASE.AUTHORIZE}/login`,
      FORGET_PASSWORD: `${BASE.AUTHORIZE}/forget-password`,
   },
   ADMIN: {
      HOME: `${BASE.ADMIN}`,
      ACCOUNTS: `${BASE.ADMIN}/accounts`,
      ROLES: `${BASE.ADMIN}/roles`,
      TEAMS: `${BASE.ADMIN}/teams`,
      TEAM_WORKFLOW: (teamId: string) => `${BASE.ADMIN}/teams/${teamId}/workflow`,
      MASTER_OPTIONS: `${BASE.ADMIN}/master-options`,
      KANBAN: `${BASE.ADMIN}/kanban`,
   },
   LEADER: {
      HOME: `${BASE.LEADER}`,
      SUBMISSIONS: `${BASE.LEADER}/submissions`,
      STICKY_NOTES: `${BASE.LEADER}/sticky-notes`,
      KANBAN: `${BASE.LEADER}/kanban`,
      CALENDAR: `${BASE.LEADER}/calendar`,
      WORKFLOW: `${BASE.LEADER}/workflow`,
   },
   MEMBER: {
      HOME: `${BASE.MEMBER}`,
      SUBMISSIONS: `${BASE.MEMBER}/submissions`,
      KANBAN: `${BASE.MEMBER}/kanban`,
      CALENDAR: `${BASE.MEMBER}/calendar`,
   },
   PUBLIC: {
      //
   },
};

export const getDefaultRouteForRole = (role: AdminWeb.Database.Account_Role): string => {
   switch (role) {
      case 'super_admin':
         return ROUTE.ADMIN.HOME;
      case 'leader':
         return ROUTE.LEADER.WORKFLOW;
      case 'member':
      default:
         return ROUTE.MEMBER.HOME;
   }
};

export const IS_ROUTE = {
   AUTHORIZE: (path: string): boolean => isValidPath(path, ROUTE.AUTHORIZE),
   ADMIN: (path: string): boolean => isValidPath(path, ROUTE.ADMIN) || path.startsWith(`${BASE.ADMIN}/`),
   LEADER: (path: string): boolean => isValidPath(path, ROUTE.LEADER) || path.startsWith(`${BASE.LEADER}/`),
   MEMBER: (path: string): boolean => isValidPath(path, ROUTE.MEMBER) || path.startsWith(`${BASE.MEMBER}/`),
   PUBLIC: (path: string): boolean => isValidPath(path, ROUTE.PUBLIC),
};
