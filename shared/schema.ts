import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, jsonb, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const imprintMethods = [
  "print",
  "laser-engrave",
  "embossed",
  "debossed",
  "metal-etch",
  "wood-engrave",
  "sticker",
  "uv-print",
] as const;

export type ImprintMethod = (typeof imprintMethods)[number];

export const imprintMethodLabels: Record<ImprintMethod, string> = {
  "print": "Print",
  "laser-engrave": "Laser Engrave",
  "embossed": "Embossed",
  "debossed": "Debossed",
  "metal-etch": "Metal Etch",
  "wood-engrave": "Wood Engrave",
  "sticker": "Sticker / Label",
  "uv-print": "UV Print",
};

export const imprintMethodDescriptions: Record<ImprintMethod, string> = {
  "print": "Normal full-color flat print preview",
  "laser-engrave": "Metallic/grey engraved effect with slight depth shadow",
  "embossed": "Raised 3D depth effect with light and shadow",
  "debossed": "Pressed inward depth effect with shadow",
  "metal-etch": "Slight glossy engraved metallic look",
  "wood-engrave": "Burnt engraved texture for wooden products",
  "sticker": "Realistic label overlay with soft edges",
  "uv-print": "Slight glossy top layer look",
};

export interface LogoPosition {
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface ProductMask {
  width: number;
  height: number;
  maskDataUrl: string;
  boundingBox: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
}

export interface MockupState {
  productImageUrl: string | null;
  productMask: ProductMask | null;
  logoUrl: string | null;
  logoPosition: LogoPosition;
  imprintMethod: ImprintMethod;
  isProcessing: boolean;
  processingStatus: string;
  isPremium: boolean;
}

export const defaultLogoPosition: LogoPosition = {
  x: 0.5,
  y: 0.5,
  scale: 0.3,
  rotation: 0,
};

export const defaultMockupState: MockupState = {
  productImageUrl: null,
  productMask: null,
  logoUrl: null,
  logoPosition: defaultLogoPosition,
  imprintMethod: "print",
  isProcessing: false,
  processingStatus: "",
  isPremium: false,
};

export const mockupProjects = pgTable("mockup_projects", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  productImageUrl: text("product_image_url"),
  logoUrl: text("logo_url"),
  maskData: text("mask_data"),
  logoPositionX: real("logo_position_x").default(0.5),
  logoPositionY: real("logo_position_y").default(0.5),
  logoScale: real("logo_scale").default(0.3),
  logoRotation: real("logo_rotation").default(0),
  imprintMethod: text("imprint_method").default("print"),
});

export const insertMockupProjectSchema = createInsertSchema(mockupProjects).omit({
  id: true,
});

export type InsertMockupProject = z.infer<typeof insertMockupProjectSchema>;
export type MockupProject = typeof mockupProjects.$inferSelect;

export const uploadResponseSchema = z.object({
  success: z.boolean(),
  url: z.string().optional(),
  error: z.string().optional(),
});

export type UploadResponse = z.infer<typeof uploadResponseSchema>;

export const shapeDetectionResponseSchema = z.object({
  success: z.boolean(),
  mask: z.object({
    width: z.number(),
    height: z.number(),
    maskDataUrl: z.string(),
    boundingBox: z.object({
      x: z.number(),
      y: z.number(),
      width: z.number(),
      height: z.number(),
    }),
  }).optional(),
  error: z.string().optional(),
});

export type ShapeDetectionResponse = z.infer<typeof shapeDetectionResponseSchema>;
