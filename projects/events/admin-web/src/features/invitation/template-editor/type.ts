export type TextAlign = AdminWeb.Features.InvitationTemplate.TextAlign;
export type ImageFit = AdminWeb.Features.InvitationTemplate.ImageFit;
export type TextLayer = AdminWeb.Features.InvitationTemplate.TextLayer;
export type ImageLayer = AdminWeb.Features.InvitationTemplate.ImageLayer;
export type Layer = AdminWeb.Features.InvitationTemplate.Layer;
export type TemplateDocument = AdminWeb.Features.InvitationTemplate.TemplateDocument;
export type TemplateSummary = AdminWeb.Features.InvitationTemplate.TemplateSummary;
export type ProviderType = AdminWeb.Database.Storage_Provider_Type;
export type Event = AdminWeb.Database.Event;

export type SidebarTab = 'templates' | 'layers';

export interface CanvasPreset {
   id: string;
   labelKey: string;
   width: number;
   height: number;
}

export interface FontOption {
   label: string;
   value: string;
}

export interface DraftTemplate {
   id: string;
   name: string;
   width: number;
   height: number;
   backgroundColor: string;
   backgroundImageKey: string | null;
   backgroundFit: ImageFit;
   layers: Layer[];
   thumbnailKey: string | null;
}

export interface Properties {
   companyId: string;
   event?: Event | null;
   onClose?: () => void;
}

export interface State {
   sidebarTab: SidebarTab;
   provider: ProviderType;
   templates: TemplateSummary[];
   isLoadingList: boolean;
   loadingTemplateId: string;
   deletingTemplateId: string;
   isUploadingAsset: boolean;
   isSaving: boolean;
   isExporting: boolean;
   isDragOverStage: boolean;
   zoom: number;
   fitScale: number;
   selectedLayerId: string;
   snapCenterX: boolean;
   snapCenterY: boolean;
   draft: DraftTemplate;
}
