export type CurrentAccount = AdminWeb.Auth.CurrentAccount;
export type Team = AdminWeb.Database.Team;

export interface Properties {
   currentAccount: CurrentAccount;
   teams: Team[];
}
