export interface Properties {
   id: string;
   title: string;
   description?: string;
   message: string;
   cancelLabel: string;
   confirmLabel: string;
   loadingLabel?: string;
   isLoading?: boolean;
   onConfirm: () => void | Promise<void>;
}
