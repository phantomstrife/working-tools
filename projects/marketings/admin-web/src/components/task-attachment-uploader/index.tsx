'use client';

import { useRef } from 'react';
import {
   Download,
   ExternalLink,
   File as FileIcon,
   FileText,
   Film,
   Image as ImageIcon,
   Link2,
   Loader2,
   Trash2,
   UploadCloud,
} from 'lucide-react';

import { formatFileSize, resolveAttachmentKind } from './constants';
import { useLogic } from './use-logic';
import { useStyle } from './use-style';

import type * as Types from './type';

export const TaskAttachmentUploader: AdminWeb.Component<Types.Properties> = (properties) => {
   const { className } = properties;
   const fileInputRef = useRef<HTMLInputElement | null>(null);
   const { state, param, func } = useLogic(properties, fileInputRef);
   const { root, controls, dropzone, link_form, list } = useStyle;

   const renderFileIcon = (attachment: Types.AttachmentItem) => {
      const kind = resolveAttachmentKind(attachment.mime_type, attachment.isExternalLink);

      switch (kind) {
         case 'link':
            return <Link2 size={16} />;
         case 'image':
            return <ImageIcon size={16} />;
         case 'video':
            return <Film size={16} />;
         case 'document':
            return <FileText size={16} />;
         default:
            return <FileIcon size={16} />;
      }
   };

   return (
      <div className={root.wrapper({ compact: param.compact, className })}>
         {!param.readOnly && (
            <>
               {param.allowExternalLinks && (
                  <div className={controls.tabs}>
                     <button
                        type="button"
                        className={controls.tab({ active: state.mode === 'file' })}
                        onClick={() => func.setState({ mode: 'file', linkError: '' })}
                     >
                        <UploadCloud size={14} />
                        {func.translate('tabs.upload_file')}
                     </button>
                     <button
                        type="button"
                        className={controls.tab({ active: state.mode === 'external_link' })}
                        onClick={() => func.setState({ mode: 'external_link', linkError: '' })}
                     >
                        <Link2 size={14} />
                        {func.translate('tabs.external_link')}
                     </button>
                  </div>
               )}

               {state.mode === 'file' ? (
                  <>
                     <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        className={controls.hidden_input}
                        onChange={func.handleFileInputChange}
                     />
                     <div
                        role="button"
                        tabIndex={0}
                        className={dropzone.wrapper({
                           dragging: state.isDragging,
                           compact: param.compact,
                           disabled: state.isUploading,
                        })}
                        onClick={func.handleTriggerFileDialog}
                        onKeyDown={(event) => {
                           if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault();
                              func.handleTriggerFileDialog();
                           }
                        }}
                        onDrop={func.handleDrop}
                        onDragOver={func.handleDragOver}
                        onDragLeave={func.handleDragLeave}
                     >
                        {state.isUploading ? (
                           <div className={dropzone.uploading_row}>
                              <Loader2
                                 size={18}
                                 className={dropzone.spinner}
                              />
                              <span>{func.translate('dropzone.uploading')}</span>
                           </div>
                        ) : (
                           <>
                              <div className={dropzone.icon_box}>
                                 <UploadCloud size={20} />
                              </div>
                              <span className={dropzone.title}>{func.translate('dropzone.title')}</span>
                              <span className={dropzone.subtitle}>{func.translate('dropzone.subtitle')}</span>
                           </>
                        )}
                     </div>
                  </>
               ) : (
                  <form
                     className={link_form.card}
                     onSubmit={(event) => void func.handleAddExternalLink(event)}
                  >
                     <div className={link_form.grid}>
                        <div className={link_form.field}>
                           <label className={link_form.label}>{func.translate('link_form.name_label')}</label>
                           <input
                              type="text"
                              value={state.linkName}
                              placeholder={func.translate('link_form.name_placeholder')}
                              className={link_form.input}
                              onChange={(event) => func.setState({ linkName: event.target.value })}
                           />
                        </div>
                        <div className={link_form.field}>
                           <label className={link_form.label}>{func.translate('link_form.url_label')}</label>
                           <input
                              type="url"
                              required
                              value={state.linkUrl}
                              placeholder={func.translate('link_form.url_placeholder')}
                              className={link_form.input}
                              onChange={(event) => func.setState({ linkUrl: event.target.value, linkError: '' })}
                           />
                        </div>
                     </div>

                     {state.linkError && <p className={link_form.error}>{state.linkError}</p>}

                     <div className={link_form.footer}>
                        <button
                           type="submit"
                           disabled={state.isUploading}
                           className={link_form.submit_button({ disabled: state.isUploading })}
                        >
                           <Link2 size={14} />
                           {func.translate(`link_form.submit_${state.isUploading}`)}
                        </button>
                     </div>
                  </form>
               )}
            </>
         )}

         <div className={list.wrapper}>
            <div className={list.header}>
               <span>{func.translate('list.heading', { count: state.attachments.length })}</span>
            </div>

            {state.attachments.length === 0 ? (
               <p className={list.empty}>{func.translate('list.empty')}</p>
            ) : (
               <div className={list.items}>
                  {state.attachments.map((attachment) => {
                     const badgeKind = attachment.isExternalLink ? 'link' : attachment.storage_provider;
                     const formattedSize = formatFileSize(attachment.file_size);
                     const isDownloading = state.downloadingId === attachment.id;
                     const isDeleting = state.deletingId === attachment.id;

                     return (
                        <div
                           key={attachment.id}
                           className={list.item}
                        >
                           <div className={list.item_left}>
                              <div className={list.file_icon}>{renderFileIcon(attachment)}</div>
                              <div className={list.meta}>
                                 <div className={list.name_row}>
                                    <span className={list.name}>{attachment.file_name}</span>
                                    <span className={list.provider_badge({ kind: badgeKind })}>
                                       {func.translate(`providers.${badgeKind}`)}
                                    </span>
                                 </div>
                                 <div className={list.sub_row}>
                                    {formattedSize && <span>{formattedSize}</span>}
                                    <span>
                                       {attachment.uploader?.full_name ?? func.translate('list.uploader_fallback')}
                                    </span>
                                 </div>
                              </div>
                           </div>

                           <div className={list.actions}>
                              <button
                                 type="button"
                                 title={func.translate('actions.open')}
                                 disabled={isDownloading || isDeleting}
                                 className={list.action_button({ disabled: isDownloading || isDeleting })}
                                 onClick={() => void func.handleDownload(attachment)}
                              >
                                 {attachment.isExternalLink ? <ExternalLink size={15} /> : <Download size={15} />}
                              </button>

                              {func.canDeleteAttachment(attachment) && (
                                 <button
                                    type="button"
                                    title={func.translate('actions.delete')}
                                    disabled={isDownloading || isDeleting}
                                    className={list.action_button({
                                       danger: true,
                                       disabled: isDownloading || isDeleting,
                                    })}
                                    onClick={() => void func.handleDelete(attachment)}
                                 >
                                    <Trash2 size={15} />
                                 </button>
                              )}
                           </div>
                        </div>
                     );
                  })}
               </div>
            )}
         </div>
      </div>
   );
};
