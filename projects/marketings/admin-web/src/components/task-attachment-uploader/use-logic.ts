import { toast } from 'sonner';

import { useDeepState } from '@admin-web/hooks/deep-state';
import { useTranslate } from '@admin-web/locale';
import { useServicesTaskAttachmentDelete } from '@admin-web/services/task-attachment/delete';
import { useServicesTaskAttachmentRegister } from '@admin-web/services/task-attachment/register';
import { useServicesTaskAttachmentSignDownload } from '@admin-web/services/task-attachment/sign-download';
import { useServicesTaskAttachmentUploadBrowser } from '@admin-web/services/task-attachment/upload-browser';

import { externalLinkSchema, MAX_UPLOAD_SIZE_BYTES } from './constants';

import type * as Types from './type';

export function useLogic(
   properties: Types.Properties,
   fileInputRef: React.RefObject<HTMLInputElement | null>,
) {
   const {
      taskId,
      initialAttachments = [],
      currentAccountId,
      currentRole,
      readOnly = false,
      allowExternalLinks = true,
      compact = false,
      onAttachmentsChange,
   } = properties;

   const { translate } = useTranslate({
      prefix: 'components.task_attachment_uploader',
   });

   const { translate: translateRoot } = useTranslate({
      prefix: '',
   });

   const [state, setState] = useDeepState<Types.State>({
      attachments: initialAttachments,
      mode: 'file',
      isDragging: false,
      isUploading: false,
      downloadingId: null,
      deletingId: null,
      linkName: '',
      linkUrl: '',
      linkError: '',
   });

   const resolveErrorMessage = (rawMessage: string) => {
      if (rawMessage.startsWith('services.') || rawMessage.startsWith('components.')) {
         return translateRoot(rawMessage);
      }

      return rawMessage;
   };

   const commitAttachments = (next: Types.AttachmentItem[]) => {
      setState({ attachments: next });
      onAttachmentsChange?.(next);
   };

   const handleFiles = async (fileList: FileList | File[]) => {
      if (readOnly || state.isUploading) {
         return;
      }

      const files = Array.from(fileList);
      if (files.length === 0) {
         return;
      }

      setState({ isUploading: true });
      let currentList = [...state.attachments];
      let successCount = 0;

      for (const file of files) {
         if (file.size <= 0) {
            toast.error(translateRoot('services.task_attachment.empty_file'));
            continue;
         }

         if (file.size > MAX_UPLOAD_SIZE_BYTES) {
            toast.error(translateRoot('services.task_attachment.file_too_large'));
            continue;
         }

         const uploaded = await useServicesTaskAttachmentUploadBrowser({
            taskId,
            file,
         });

         if (uploaded.error) {
            toast.error(resolveErrorMessage(uploaded.message));
            continue;
         }

         currentList = [uploaded.data.attachment, ...currentList];
         successCount += 1;
      }

      setState({ isUploading: false });

      if (successCount > 0) {
         commitAttachments(currentList);
         toast.success(translate('toasts.upload_success', { count: successCount }));
      }
   };

   const handleFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files && files.length > 0) {
         void handleFiles(files);
      }
      event.target.value = '';
   };

   const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setState({ isDragging: false });

      if (readOnly || state.isUploading) {
         return;
      }

      if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
         void handleFiles(event.dataTransfer.files);
      }
   };

   const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (!readOnly && !state.isDragging) {
         setState({ isDragging: true });
      }
   };

   const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      if (state.isDragging) {
         setState({ isDragging: false });
      }
   };

   const handleTriggerFileDialog = () => {
      if (readOnly || state.isUploading) {
         return;
      }
      fileInputRef.current?.click();
   };

   const handleAddExternalLink = async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();

      if (readOnly || state.isUploading) {
         return;
      }

      const parsed = externalLinkSchema.safeParse({
         fileName: state.linkName,
         externalUrl: state.linkUrl,
      });

      if (!parsed.success) {
         setState({ linkError: translate('link_form.invalid_url') });
         return;
      }

      setState({ isUploading: true, linkError: '' });

      const registered = await useServicesTaskAttachmentRegister({
         mode: 'external_link',
         taskId,
         fileName: parsed.data.fileName || parsed.data.externalUrl,
         externalUrl: parsed.data.externalUrl,
      });

      setState({ isUploading: false });

      if (registered.error) {
         const message = resolveErrorMessage(registered.message);
         setState({ linkError: message });
         toast.error(message);
         return;
      }

      commitAttachments([registered.data.attachment, ...state.attachments]);
      setState({ linkName: '', linkUrl: '', linkError: '' });
      toast.success(translate('toasts.link_added'));
   };

   const handleDownload = async (attachment: Types.AttachmentItem) => {
      if (attachment.isExternalLink && attachment.external_url) {
         window.open(attachment.external_url, '_blank', 'noopener,noreferrer');
         return;
      }

      setState({ downloadingId: attachment.id });
      const signed = await useServicesTaskAttachmentSignDownload({ attachmentId: attachment.id });
      setState({ downloadingId: null });

      if (signed.error) {
         toast.error(resolveErrorMessage(signed.message));
         return;
      }

      window.open(signed.data.url, '_blank', 'noopener,noreferrer');
   };

   const handleDelete = async (attachment: Types.AttachmentItem) => {
      if (readOnly) {
         return;
      }

      setState({ deletingId: attachment.id });
      const deleted = await useServicesTaskAttachmentDelete({ attachmentId: attachment.id });
      setState({ deletingId: null });

      if (deleted.error) {
         toast.error(resolveErrorMessage(deleted.message));
         return;
      }

      const next = state.attachments.filter((item) => item.id !== attachment.id);
      commitAttachments(next);
      toast.success(translate('toasts.deleted'));
   };

   const canDeleteAttachment = (attachment: Types.AttachmentItem): boolean => {
      if (readOnly) {
         return false;
      }

      if (!currentRole || currentRole === 'super_admin' || currentRole === 'leader') {
         return true;
      }

      return Boolean(currentAccountId && attachment.uploaded_by === currentAccountId);
   };

   return {
      state,
      param: {
         readOnly,
         allowExternalLinks,
         compact,
      },
      func: {
         translate,
         setState,
         handleFileInputChange,
         handleDrop,
         handleDragOver,
         handleDragLeave,
         handleTriggerFileDialog,
         handleAddExternalLink,
         handleDownload,
         handleDelete,
         canDeleteAttachment,
      },
   };
}
