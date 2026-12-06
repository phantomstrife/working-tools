import { NotFound } from '@admin-web/components/not-found';
import { StickyNoteBoard } from '@admin-web/features/sticky-note/board';
import { useServicesStickyNoteList } from '@admin-web/services/sticky-note/list';

export const PageLeaderStickyNotes: AdminWeb.Router.Page = async (properties) => {
   const resolvedSearch = properties.searchParams ? await properties.searchParams : {};
   const rawTeamId = resolvedSearch.teamId;
   const rawSubmissionId = resolvedSearch.submissionId;

   const initialTeamId = typeof rawTeamId === 'string' ? rawTeamId : undefined;
   const initialSubmissionId = typeof rawSubmissionId === 'string' ? rawSubmissionId : undefined;

   const serviceStickyNoteList = await useServicesStickyNoteList();

   if (serviceStickyNoteList.error) {
      return <NotFound message={serviceStickyNoteList.message} />;
   }

   return (
      <StickyNoteBoard
         currentAccount={serviceStickyNoteList.data.currentAccount}
         teams={serviceStickyNoteList.data.teams}
         submissions={serviceStickyNoteList.data.submissions}
         options={serviceStickyNoteList.data.options}
         stickyNotes={serviceStickyNoteList.data.stickyNotes}
         teamRoster={serviceStickyNoteList.data.teamRoster}
         teamInitialColumns={serviceStickyNoteList.data.teamInitialColumns}
         initialTeamId={initialTeamId}
         initialSubmissionId={initialSubmissionId}
      />
   );
};
