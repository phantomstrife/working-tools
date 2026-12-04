export type ModalFunctions = AdminWeb.Store.Modal.Functions;

export interface State {
   modals: Record<string, ModalFunctions>;
}

export interface Actions {
   registerModal: (id: string, modal: ModalFunctions) => void;
   unregisterModal: (id: string) => void;
   openModal: (id: string, event?: React.MouseEvent | MouseEvent) => void;
   closeModal: (id: string) => void;
}

export interface Store {
   state: State;
   actions: Actions;
}

export type Register_Modal = (state: State, id: string, modal: ModalFunctions) => State;
export type Unregister_Modal = (state: State, id: string) => State;
