import type { AvatarId } from '../../shared/types';
import cafeInteriorImg from '../assets/images/cafe_interior_bg_1796399610972.jpg';
import woodTableImg from '../assets/images/wood_table_felt_1796399612146.jpg';
import avatarMasterImg from '../assets/images/avatar_cairo_master_1796399612722.jpg';
import avatarQueenImg from '../assets/images/avatar_nile_queen_1796399613213.jpg';
import avatarShabImg from '../assets/images/avatar_shab_player_1796399611893.jpg';
import avatarEffendiImg from '../assets/images/avatar_vintage_effendi_1796399613686.jpg';

export interface AvatarOption {
  id: AvatarId;
  imageUrl: string | null;
  labelAr: string;
  labelEn: string;
  bgGradient: string;
}

export const AVATAR_OPTIONS: AvatarOption[] = [
  {
    id: 'master',
    imageUrl: avatarMasterImg,
    labelAr: 'المعلم',
    labelEn: 'Maestro',
    bgGradient: 'from-amber-900 to-emerald-950',
  },
  {
    id: 'queen',
    imageUrl: avatarQueenImg,
    labelAr: 'ملكة النيل',
    labelEn: 'Nile Queen',
    bgGradient: 'from-emerald-900 to-stone-900',
  },
  {
    id: 'shab',
    imageUrl: avatarShabImg,
    labelAr: 'ابن البلد',
    labelEn: 'Cairo Ace',
    bgGradient: 'from-emerald-950 to-amber-950',
  },
  {
    id: 'effendi',
    imageUrl: avatarEffendiImg,
    labelAr: 'الأفندي',
    labelEn: 'Effendi',
    bgGradient: 'from-rose-950 to-emerald-950',
  },
  {
    id: 'tea',
    imageUrl: null,
    labelAr: 'كوباية شاي',
    labelEn: 'Mint Tea',
    bgGradient: 'from-amber-800 to-stone-900',
  },
  {
    id: 'lantern',
    imageUrl: null,
    labelAr: 'الفانوس',
    labelEn: 'Lantern',
    bgGradient: 'from-emerald-800 to-amber-950',
  },
];

export const CAFE_IMAGES = {
  backdrop: cafeInteriorImg,
  tableFelt: woodTableImg,
};

export function getAvatarOption(id: AvatarId): AvatarOption {
  return AVATAR_OPTIONS.find((a) => a.id === id) || AVATAR_OPTIONS[0];
}
