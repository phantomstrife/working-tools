export type TextAlign = AdminWeb.Features.InvitationTemplate.TextAlign;
export type ImageFit = AdminWeb.Features.InvitationTemplate.ImageFit;
export type TextLayer = AdminWeb.Features.InvitationTemplate.TextLayer;
export type ImageLayer = AdminWeb.Features.InvitationTemplate.ImageLayer;
export type QrLayer = AdminWeb.Features.InvitationTemplate.QrLayer;
export type Layer = AdminWeb.Features.InvitationTemplate.Layer;
export type TemplateDocument = AdminWeb.Features.InvitationTemplate.TemplateDocument;
export type TemplateSummary = AdminWeb.Features.InvitationTemplate.TemplateSummary;
export type ExportFormat = AdminWeb.Features.InvitationTemplate.ExportFormat;
export type ExportScope = AdminWeb.Features.InvitationTemplate.ExportScope;
export type AttendantCard = AdminWeb.Features.InvitationTemplate.AttendantCardContext;
export type ProviderType = AdminWeb.Database.Storage_Provider_Type;
export type Event = AdminWeb.Database.Event;
export type Game = AdminWeb.Database.Game;

export type SidebarTab = 'templates' | 'layers';
export type BatchOutputMode = 'folder' | 'zip';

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

export interface GuestVariableChip {
   token: string;
   labelKey: string;
   defaultLayerNameKey: string;
}

export interface FolderFieldChip {
   token: string;
   labelKey: string;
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

export interface BatchExportProgress {
   isRunning: boolean;
   completed: number;
   total: number;
   currentLabel: string;
   etaSeconds: number | null;
   partsDownloaded: number;
}

export interface Properties {
   companyId: string;
   event?: Event | null;
   game?: Game | null;
   games?: Game[];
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
   activeGameId: string;
   attendants: AttendantCard[];
   isLoadingAttendants: boolean;
   previewAttendantId: string;
   isBatchModalOpen: boolean;
   exportScope: ExportScope;
   exportFormat: ExportFormat;
   exportFolderPattern: string;
   exportEmptyFolderFallback: string;
   batchProgress: BatchExportProgress;
}
