import type * as NextJs from 'next/server';
import type * as Supabase from '@admin-web/types/supabase';

declare global {
   declare namespace AdminWeb {
      type Primitive = string | number | boolean | string[] | number[] | boolean[];
      type Object = Record<string, unknown>;

      type Component<T = { children: ReactNode }> = React.FC<T>;
      type ReactNode = React.ReactNode;
      type JSXElement = React.JSX.Element;
   }

   declare namespace AdminWeb.Router {
      type Metadata = NextJs.Metadata;

      type Proxy_Request = NextJs.NextRequest;
      type Proxy_Response = NextJs.NextResponse;

      type Layout = (properties: { children: ReactNode }) => Promise<ReactNode> | ReactNode;
      type Page<T = object> = (properties: { params: Promise<T> }) => Promise<ReactNode> | ReactNode;
   }

   declare namespace AdminWeb.Database {
      type Instance = Supabase.Database;

      type Account_Role = Instance['public']['Enums']['account_role'];
      type Email_Status = Instance['public']['Enums']['email_status_type'];
      type Check_In_Method = Instance['public']['Enums']['check_in_method_type'];
      type Event_Status = Instance['public']['Enums']['event_status'];
      type Game_Status = Instance['public']['Enums']['game_status'];
      type Game_Type = Instance['public']['Enums']['game_type'];
      type Storage_Provider_Type = 'supabase' | 's3';

      type Company = Instance['public']['Tables']['companies']['Row'];
      type Account = Instance['public']['Tables']['accounts']['Row'];
      type Event = Instance['public']['Tables']['events']['Row'];
      type EventInsert = Instance['public']['Tables']['events']['Insert'];
      type EventUpdate = Instance['public']['Tables']['events']['Update'];
      type EventWithGames = Event & { games: Game[] };
      type Game = Instance['public']['Tables']['games']['Row'];
      type GameInsert = Instance['public']['Tables']['games']['Insert'];
      type GameUpdate = Instance['public']['Tables']['games']['Update'];
      type GameAccount = Instance['public']['Tables']['game_accounts']['Row'];
      type GameLuckyDrawAttendant = Instance['public']['Tables']['lucky_draw_attendants']['Row'];
      type GameLuckyDrawAttendantInsert = Instance['public']['Tables']['lucky_draw_attendants']['Insert'];
      type GameLuckyDrawAttendantUpdate = Instance['public']['Tables']['lucky_draw_attendants']['Update'];
      type GameLuckyDrawPrize = Instance['public']['Tables']['lucky_draw_prizes']['Row'];
      type GameLuckyDrawPrizeInsert = Instance['public']['Tables']['lucky_draw_prizes']['Insert'];
      type GameLuckyDrawPrizeUpdate = Instance['public']['Tables']['lucky_draw_prizes']['Update'];
      type GameLuckyDrawWinner = Instance['public']['Tables']['lucky_draw_winners']['Row'];
   }

   declare namespace AdminWeb.Features.Game {
      interface AssignedGame {
         id: string;
         name: string;
         status: Database.Game_Status;
         game_type: Database.Game_Type;
         config: Database.Game['config'];
      }

      interface AssignedEvent {
         id: string;
         name: string;
         location_name: string | null;
         start_time: string;
         games: AssignedGame[];
      }
   }

   declare namespace AdminWeb.Features.GameLuckyDraw {
      type DrawMode = 'auto' | 'manual' | 'instant';
      type QrCheckInMode = 'AUTO_CONFIRM' | 'MANUAL_CONFIRM';
      type ThemeName = 'theme-02' | 'theme-03';
      type LegacyThemeName = ThemeName | 'theme-04';
      type FitMode = 'contain' | 'stretch';
      type ResolutionPresetId =
         | 'theme_default'
         | 'fhd_16_9'
         | 'wxga_1280_768'
         | 'wuxga_16_10'
         | 'led_72_26'
         | 'ultrawide_21_9'
         | 'superwide_32_9'
         | 'standard_4_3'
         | 'portrait_9_16'
         | 'portrait_1_2'
         | 'square_1_1'
         | 'custom';

      interface ResolutionConfig {
         preset: ResolutionPresetId;
         width: number;
         height: number;
         fitMode: FitMode;
      }

      interface DisplayConfig {
         theme: ThemeName;
         resolution: ResolutionConfig;
         backgroundImageUrl: string | null;
      }

      interface DisplayOverride {
         preset: ResolutionPresetId;
         width: number;
         height: number;
         fitMode: FitMode;
      }

      interface Prize {
         id: string;
         name: string;
         description: string | null;
         imageUrl: string;
         tierOrder: number;
         totalQuantity: number;
         remainingQuantity: number;
      }

      interface Participant {
         id: string;
         ticketCode: string;
         salutation: string | null;
         name: string;
         phone: string | null;
         representativeSalutation: string | null;
         representative: string | null;
         representativePhone: string | null;
         companyName: string | null;
         groupName: string | null;
         department: string | null;
         hasWon: boolean;
         isAbsentForfeited: boolean;
         isDrawEligible: boolean;
      }

      interface WinnerEntry {
         id: string;
         prizeId: string;
         attendantId: string;
         ticketCode: string;
         salutation: string | null;
         name: string;
         phone: string | null;
         representativeSalutation: string | null;
         representative: string | null;
         representativePhone: string | null;
         companyName: string | null;
         groupName: string | null;
         department: string | null;
         wonAt: string | null;
      }

      interface Notice {
         kind: 'error' | 'warning' | 'info';
         text: string;
      }
   }

   declare namespace AdminWeb.Features.GameLuckyDraw.CheckIn {
      type Status = 'PENDING_CONFIRMATION' | 'CHECKED_IN' | 'ALREADY_CHECKED_IN';

      type Attendant = Pick<
         Database.GameLuckyDrawAttendant,
         | 'id'
         | 'salutation'
         | 'full_name'
         | 'ticket_code'
         | 'email'
         | 'phone'
         | 'company_name'
         | 'group_name'
         | 'department'
         | 'sale_in_charge'
         | 'accommodation'
         | 'representative_salutation'
         | 'representative'
         | 'representative_phone'
         | 'is_checked_in'
         | 'checked_in_at'
         | 'check_in_method'
      >;

      type Result =
         | { kind: 'PREVIEW' | 'SUCCESS' | 'ALREADY'; attendant: Attendant; qrCodePayload?: string; at: number }
         | { kind: 'ERROR'; message: string; at: number };
   }

   declare namespace AdminWeb.Features.GameLuckyDraw.Attendant {
      type Salutation = 'Anh' | 'Chị' | 'Ông' | 'Bà' | 'Cô' | 'Chú' | 'Ngài';

      type Filter =
         | ''
         | 'CHECKED_IN'
         | 'NOT_CHECKED_IN'
         | 'WINNER'
         | 'NOT_WINNER'
         | 'ABSENT_FORFEITED'
         | 'EMAIL_SENT'
         | 'EMAIL_PENDING'
         | 'DRAW_ELIGIBLE'
         | 'DRAW_INELIGIBLE';
   }

   declare namespace AdminWeb.Features.GameLuckyDraw.Prize {
      type Filter = '' | 'IN_STOCK' | 'DEPLETED';
      type StockStatus = 'IN_STOCK' | 'LOW_STOCK' | 'DEPLETED';
   }

   declare namespace AdminWeb.Features.InvitationTemplate {
      type TextAlign = 'left' | 'center' | 'right';
      type ImageFit = 'contain' | 'cover';

      interface TextLayer {
         id: string;
         kind: 'text';
         name: string;
         text: string;
         x: number;
         y: number;
         width: number;
         fontFamily: string;
         fontSize: number;
         fontWeight: number;
         italic: boolean;
         uppercase: boolean;
         textAlign: TextAlign;
         color: string;
         lineHeight: number;
         letterSpacing: number;
         backgroundColor: string;
         backgroundOpacity: number;
         padding: number;
         borderRadius: number;
         shadow: boolean;
         opacity: number;
         visible: boolean;
         locked: boolean;
      }

      interface ImageLayer {
         id: string;
         kind: 'image';
         name: string;
         storageKey: string;
         naturalWidth: number;
         naturalHeight: number;
         x: number;
         y: number;
         width: number;
         height: number;
         objectFit: ImageFit;
         borderRadius: number;
         opacity: number;
         visible: boolean;
         locked: boolean;
      }

      interface QrLayer {
         id: string;
         kind: 'qr';
         name: string;
         x: number;
         y: number;
         width: number;
         height: number;
         foregroundColor: string;
         backgroundColor: string;
         backgroundOpacity: number;
         padding: number;
         borderRadius: number;
         showTicketCode: boolean;
         ticketFontSize: number;
         opacity: number;
         visible: boolean;
         locked: boolean;
      }

      type Layer = TextLayer | ImageLayer | QrLayer;

      type ExportFormat = 'jpeg' | 'png';
      type ExportScope = 'ALL' | 'NOT_CHECKED_IN' | 'EMAIL_PENDING' | 'SINGLE_PREVIEW';

      interface AttendantCardContext {
         id: string;
         ticket_code: string;
         qr_code_payload: string;
         salutation: string | null;
         full_name: string;
         company_name: string | null;
         group_name: string | null;
         department: string | null;
         phone: string | null;
         email: string | null;
         sale_in_charge: string | null;
         accommodation: boolean | null;
         representative_salutation: string | null;
         representative: string | null;
         is_checked_in: boolean | null;
         email_status: Database.Email_Status | null;
         custom_metadata: Database.GameLuckyDrawAttendant['custom_metadata'];
      }

      interface TemplateDocument {
         id: string;
         companyId: string;
         name: string;
         width: number;
         height: number;
         backgroundColor: string;
         backgroundImageKey: string | null;
         backgroundFit: ImageFit;
         layers: Layer[];
         thumbnailKey: string | null;
         createdAt: string;
         updatedAt: string;
      }

      interface TemplateSummary {
         id: string;
         name: string;
         width: number;
         height: number;
         thumbnailKey: string | null;
         layerCount: number;
         createdAt: string;
         updatedAt: string;
      }
   }

   declare namespace AdminWeb.Features.GameLuckyDraw.Staff {
      type Filter = '' | 'FIELD_STAFF' | 'GUARD';
   }

   declare namespace AdminWeb.Features.GameFortuneSticks {
      type ShakeMode = 'auto' | 'manual';
      type DrawPhase = 'IDLE' | 'SHAKING' | 'FLYING_OUT' | 'REVEALED';
      type BoxShapeId =
         | 'traditional_cylinder'
         | 'hexagonal_pavilion'
         | 'imperial_urn'
         | 'custom_model_3d'
         | 'custom_image';
      type StickImageFit = 'cover' | 'emblem';
      type TicketDensity = 'hero' | 'comfortable' | 'compact';

      interface BoxGeometry {
         mouthWidthPercent: number;
         mouthTopPercent: number;
         stickSinkPercent: number;
         aspectRatio: string;
      }

      interface VisualConfig {
         backgroundImageUrl: string | null;
         stickImageUrl: string | null;
         stickImageFit: StickImageFit;
         applyStickImageToTicket: boolean;
         boxShape: BoxShapeId;
         boxModel3dUrl: string | null;
         boxFrontImageUrl: string | null;
         boxBackImageUrl: string | null;
         boxEmblemImageUrl: string | null;
         boxTitleText: string;
         boxGeometryOverride: Partial<BoxGeometry> | null;
      }

      interface Prize {
         id: string;
         name: string;
         description: string | null;
         imageUrl: string | null;
         tierOrder: number;
         totalQuantity: number;
         remainingQuantity: number;
      }

      interface Participant {
         id: string;
         ticketCode: string;
         salutation: string | null;
         name: string;
         phone: string | null;
         representativeSalutation: string | null;
         representative: string | null;
         representativePhone: string | null;
         companyName: string | null;
         department: string | null;
         hasWon: boolean;
         isDrawEligible: boolean;
      }

      interface WinnerRecord {
         id: string;
         prizeId: string | null;
         prizeName: string | null;
         attendantId: string;
         ticketCode: string;
         salutation: string | null;
         name: string;
         phone: string | null;
         representativeSalutation: string | null;
         representative: string | null;
         representativePhone: string | null;
         companyName: string | null;
         department: string | null;
         wonAt: string;
      }
   }

   declare namespace AdminWeb.Store.Session {
      type Status = 'LOADING' | 'AUTHENTICATED' | 'UNAUTHENTICATED';

      interface Account {
         id: string;
         email: string;
         full_name: string;
         role: Database.Account_Role;
         company_id: string | null;
      }
   }

   declare namespace AdminWeb.Store.Modal {
      interface Functions {
         open: (event?: React.MouseEvent | MouseEvent) => void;
         close: () => void;
      }
   }

   declare namespace AdminWeb.Utilities.Trycatch {
      type Result<T> = Resolved<T> | NotResolved;
      type ResultAsync<T> = Promise<Resolved<T> | NotResolved>;

      interface Debug extends Error {
         rawError?: unknown;
      }

      interface NotResolved {
         debug: Debug;
         message: string;
         error: true;
      }

      interface Resolved<T> {
         data: T;
         error: false;
      }
   }
}

export {};
