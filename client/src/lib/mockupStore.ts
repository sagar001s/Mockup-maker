import { create } from 'zustand';
import type { MockupState, ImprintMethod, LogoPosition, ProductMask } from '@shared/schema';
import { defaultMockupState, defaultLogoPosition } from '@shared/schema';

interface MockupStore extends MockupState {
  setProductImage: (url: string) => void;
  setProductMask: (mask: ProductMask) => void;
  setLogoUrl: (url: string | null) => void;
  setLogoPosition: (position: Partial<LogoPosition>) => void;
  setImprintMethod: (method: ImprintMethod) => void;
  setProcessing: (isProcessing: boolean, status?: string) => void;
  setPremium: (isPremium: boolean) => void;
  resetLogo: () => void;
  resetAll: () => void;
}

export const useMockupStore = create<MockupStore>((set) => ({
  ...defaultMockupState,

  setProductImage: (url) => set({ productImageUrl: url }),

  setProductMask: (mask) => set({ productMask: mask }),

  setLogoUrl: (url) => set({ logoUrl: url }),

  setLogoPosition: (position) =>
    set((state) => ({
      logoPosition: { ...state.logoPosition, ...position },
    })),

  setImprintMethod: (method) => set({ imprintMethod: method }),

  setProcessing: (isProcessing, status = "") =>
    set({ isProcessing, processingStatus: status }),

  setPremium: (isPremium) => set({ isPremium }),

  resetLogo: () =>
    set({
      logoUrl: null,
      logoPosition: defaultLogoPosition,
    }),

  resetAll: () => set(defaultMockupState),
}));
