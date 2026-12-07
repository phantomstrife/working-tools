import { NotFound } from '@admin-web/components/not-found';
import { KanbanBoard } from '@admin-web/features/kanban/board';
import { useServicesTaskBoardRead } from '@admin-web/services/task/board-read';

export const PageMemberKanban: AdminWeb.Router.Page = async (properties) => {
   const resolvedSearch = properties.searchParams ? await properties.searchParams : {};
   const rawTeamId = resolvedSearch.teamId;
   const teamId = typeof rawTeamId === 'string' ? rawTeamId : undefined;

   const serviceTaskBoardRead = await useServicesTaskBoardRead({
      mode: 'member',
      teamId,
   });

   if (serviceTaskBoardRead.error) {
      return <NotFound message={serviceTaskBoardRead.message} />;
   }

   return (
      <KanbanBoard
         mode="member"
         currentAccount={serviceTaskBoardRead.data.currentAccount}
         teams={serviceTaskBoardRead.data.teams}
         selectedTeam={serviceTaskBoardRead.data.selectedTeam}
         columns={serviceTaskBoardRead.data.columns}
         transitions={serviceTaskBoardRead.data.transitions}
         tasks={serviceTaskBoardRead.data.tasks}
         roster={serviceTaskBoardRead.data.roster}
         stickyNotes={serviceTaskBoardRead.data.stickyNotes}
      />
   );
};
