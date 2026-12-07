import { redirect } from 'next/navigation';

import { ROUTE } from '@admin-web/routes/constants';

export const PageLeaderHome: AdminWeb.Router.Page = () => {
   redirect(ROUTE.LEADER.WORKFLOW);
};
