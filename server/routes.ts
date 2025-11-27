import type { Express, Request, Response } from "express";
import express from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import sharp from "sharp";
import { storage } from "./storage";

const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const multerStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, file.fieldname + "-" + uniqueSuffix + ext);
  },
});

const upload = multer({
  storage: multerStorage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/svg+xml",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only JPG, PNG, WebP, and SVG are allowed."));
    }
  },
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use("/uploads", (req, res, next) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    next();
  });
  app.use("/uploads", express.static(uploadDir));

  app.post(
    "/api/upload/product",
    upload.single("image"),
    async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({
            success: false,
            error: "No file uploaded",
          });
        }

        const optimizedPath = req.file.path.replace(
          path.extname(req.file.path),
          "-optimized.webp"
        );

        await sharp(req.file.path)
          .resize(1200, 1200, {
            fit: "inside",
            withoutEnlargement: true,
          })
          .webp({ quality: 85 })
          .toFile(optimizedPath);

        fs.unlinkSync(req.file.path);

        const url = `/uploads/${path.basename(optimizedPath)}`;

        res.json({
          success: true,
          url,
          filename: path.basename(optimizedPath),
        });
      } catch (error) {
        console.error("Product upload error:", error);
        res.status(500).json({
          success: false,
          error: "Failed to process product image",
        });
      }
    }
  );

  app.post(
    "/api/upload/logo",
    upload.single("logo"),
    async (req: Request, res: Response) => {
      try {
        if (!req.file) {
          return res.status(400).json({
            success: false,
            error: "No file uploaded",
          });
        }

        let finalPath = req.file.path;
        let url = `/uploads/${path.basename(req.file.path)}`;

        if (req.file.mimetype !== "image/svg+xml") {
          const optimizedPath = req.file.path.replace(
            path.extname(req.file.path),
            "-logo.png"
          );

          await sharp(req.file.path)
            .resize(800, 800, {
              fit: "inside",
              withoutEnlargement: true,
            })
            .png()
            .toFile(optimizedPath);

          fs.unlinkSync(req.file.path);
          finalPath = optimizedPath;
          url = `/uploads/${path.basename(optimizedPath)}`;
        }

        res.json({
          success: true,
          url,
          filename: path.basename(finalPath),
        });
      } catch (error) {
        console.error("Logo upload error:", error);
        res.status(500).json({
          success: false,
          error: "Failed to process logo",
        });
      }
    }
  );

  app.post("/api/detect-shape", async (req: Request, res: Response) => {
    try {
      const { imageUrl } = req.body;

      if (!imageUrl) {
        return res.status(400).json({
          success: false,
          error: "No image URL provided",
        });
      }

      const imagePath = path.join(process.cwd(), imageUrl);
      
      if (!fs.existsSync(imagePath)) {
        return res.status(404).json({
          success: false,
          error: "Image not found",
        });
      }

      const metadata = await sharp(imagePath).metadata();
      const { width = 800, height = 800 } = metadata;

      const buffer = await sharp(imagePath)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true });

      const { data, info } = buffer;
      const pixels = new Uint8ClampedArray(data);
      const maskData = new Uint8ClampedArray(info.width * info.height * 4);

      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const a = pixels[i + 3];

        const isBackground =
          a < 10 ||
          (r > 240 && g > 240 && b > 240) ||
          (r < 15 && g < 15 && b < 15 && a < 128);

        if (!isBackground) {
          maskData[i] = 255;
          maskData[i + 1] = 255;
          maskData[i + 2] = 255;
          maskData[i + 3] = 255;
        } else {
          maskData[i] = 0;
          maskData[i + 1] = 0;
          maskData[i + 2] = 0;
          maskData[i + 3] = 0;
        }
      }

      const maskBuffer = await sharp(Buffer.from(maskData), {
        raw: {
          width: info.width,
          height: info.height,
          channels: 4,
        },
      })
        .blur(2)
        .png()
        .toBuffer();

      const maskDataUrl = `data:image/png;base64,${maskBuffer.toString("base64")}`;

      let minX = info.width,
        minY = info.height,
        maxX = 0,
        maxY = 0;
      for (let y = 0; y < info.height; y++) {
        for (let x = 0; x < info.width; x++) {
          const idx = (y * info.width + x) * 4;
          if (maskData[idx + 3] > 0) {
            minX = Math.min(minX, x);
            minY = Math.min(minY, y);
            maxX = Math.max(maxX, x);
            maxY = Math.max(maxY, y);
          }
        }
      }

      const recommendedMethod = detectProductType(imagePath);

      res.json({
        success: true,
        mask: {
          width: info.width,
          height: info.height,
          maskDataUrl,
          boundingBox: {
            x: minX,
            y: minY,
            width: maxX - minX,
            height: maxY - minY,
          },
        },
        recommendedMethod,
      });
    } catch (error) {
      console.error("Shape detection error:", error);
      res.json({
        success: true,
        mask: null,
        recommendedMethod: "print",
      });
    }
  });

  app.get("/api/mockup/:id", async (req: Request, res: Response) => {
    try {
      const project = await storage.getMockupProject(req.params.id);
      if (!project) {
        return res.status(404).json({
          success: false,
          error: "Project not found",
        });
      }
      res.json({ success: true, project });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: "Failed to get project",
      });
    }
  });

  app.post("/api/mockup", async (req: Request, res: Response) => {
    try {
      const project = await storage.createMockupProject(req.body);
      res.json({ success: true, project });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: "Failed to create project",
      });
    }
  });

  app.patch("/api/mockup/:id", async (req: Request, res: Response) => {
    try {
      const project = await storage.updateMockupProject(req.params.id, req.body);
      if (!project) {
        return res.status(404).json({
          success: false,
          error: "Project not found",
        });
      }
      res.json({ success: true, project });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: "Failed to update project",
      });
    }
  });

  return httpServer;
}

function detectProductType(imagePath: string): string {
  const filename = path.basename(imagePath).toLowerCase();
  
  if (filename.includes("mug") || filename.includes("cup")) {
    return "laser-engrave";
  }
  if (filename.includes("wood") || filename.includes("board") || filename.includes("plaque")) {
    return "wood-engrave";
  }
  if (filename.includes("metal") || filename.includes("steel") || filename.includes("aluminum")) {
    return "metal-etch";
  }
  if (filename.includes("leather") || filename.includes("notebook") || filename.includes("journal")) {
    return "embossed";
  }
  if (filename.includes("shirt") || filename.includes("tee") || filename.includes("fabric")) {
    return "print";
  }
  if (filename.includes("bottle") || filename.includes("flask") || filename.includes("tumbler")) {
    return "laser-engrave";
  }
  if (filename.includes("box") || filename.includes("package")) {
    return "print";
  }
  if (filename.includes("glass") || filename.includes("acrylic")) {
    return "uv-print";
  }
  
  return "print";
}
