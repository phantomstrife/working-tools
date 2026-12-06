import { NotFound } from '@admin-web/components/not-found';
import { ProductionCalendar } from '@admin-web/features/calendar/schedule';
import { useServicesTaskCalendarRead } from '@admin-web/services/task/calendar-read';

export const PageMemberCalendar: AdminWeb.Router.Page = async (properties) => {
   const resolvedSearch = properties.searchParams ? await properties.searchParams : {};
   const rawTeamId = resolvedSearch.teamId;
   const rawMonth = resolvedSearch.month;

   const teamId = typeof rawTeamId === 'string' ? rawTeamId : undefined;
   const month = typeof rawMonth === 'string' ? rawMonth : undefined;

   const serviceCalendarRead = await useServicesTaskCalendarRead({
      mode: 'member',
      teamId,
      month,
   });

   if (serviceCalendarRead.error) {
      return <NotFound message={serviceCalendarRead.message} />;
   }

   return (
      <ProductionCalendar
         mode="member"
         currentAccount={serviceCalendarRead.data.currentAccount}
         teams={serviceCalendarRead.data.teams}
         selectedTeam={serviceCalendarRead.data.selectedTeam}
         month={serviceCalendarRead.data.month}
         columns={serviceCalendarRead.data.columns}
         brands={serviceCalendarRead.data.brands}
         roster={serviceCalendarRead.data.roster}
         tasks={serviceCalendarRead.data.tasks}
      />
   );
};
