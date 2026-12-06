import { redirect } from 'next/navigation';

import { getServerClient } from '@admin-web/adapters/supabase/server';
import { MemberHomeOverview } from '@admin-web/features/member/home-overview';
import { ROUTE } from '@admin-web/routes/constants';
import { getCurrentAccount } from '@admin-web/services/account/current';

export const PageMemberHome: AdminWeb.Router.Page = async () => {
   const current = await getCurrentAccount();

   if (current.error) {
      redirect(ROUTE.AUTHORIZE.LOGIN);
   }

   let teams: AdminWeb.Database.Team[] = [];

   if (current.data.teamIds.length > 0) {
      const supabase = await getServerClient();
      const query = await supabase
         .from('team')
         .select('*')
         .in('id', current.data.teamIds)
         .eq('is_active', true)
         .order('name', { ascending: true });

      if (!query.error && query.data) {
         teams = query.data;
      }
   }

   return (
      <MemberHomeOverview
         currentAccount={current.data}
         teams={teams}
      />
   );
};
