import { NotFound } from '@admin-web/components/not-found';
import { SubmissionManager } from '@admin-web/features/submission/manager';
import { useServicesSubmissionList } from '@admin-web/services/submission/list';

export const PageMemberSubmissions: AdminWeb.Router.Page = async (properties) => {
   const resolvedSearch = properties.searchParams ? await properties.searchParams : {};
   const rawTeamId = resolvedSearch.teamId;
   const teamId = typeof rawTeamId === 'string' ? rawTeamId : undefined;

   const serviceSubmissionList = await useServicesSubmissionList({
      mode: 'member',
   });

   if (serviceSubmissionList.error) {
      return <NotFound message={serviceSubmissionList.message} />;
   }

   return (
      <SubmissionManager
         mode="member"
         currentAccount={serviceSubmissionList.data.currentAccount}
         teams={serviceSubmissionList.data.teams}
         options={serviceSubmissionList.data.options}
         submissions={serviceSubmissionList.data.submissions}
         teamMembers={serviceSubmissionList.data.teamMembers}
         initialTeamId={teamId}
      />
   );
};
