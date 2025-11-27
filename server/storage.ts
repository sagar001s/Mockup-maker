import { type User, type InsertUser, type MockupProject, type InsertMockupProject } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getMockupProject(id: string): Promise<MockupProject | undefined>;
  createMockupProject(project: InsertMockupProject): Promise<MockupProject>;
  updateMockupProject(id: string, updates: Partial<InsertMockupProject>): Promise<MockupProject | undefined>;
  deleteMockupProject(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private mockupProjects: Map<string, MockupProject>;

  constructor() {
    this.users = new Map();
    this.mockupProjects = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getMockupProject(id: string): Promise<MockupProject | undefined> {
    return this.mockupProjects.get(id);
  }

  async createMockupProject(insertProject: InsertMockupProject): Promise<MockupProject> {
    const id = randomUUID();
    const project: MockupProject = {
      id,
      name: insertProject.name,
      productImageUrl: insertProject.productImageUrl ?? null,
      logoUrl: insertProject.logoUrl ?? null,
      maskData: insertProject.maskData ?? null,
      logoPositionX: insertProject.logoPositionX ?? 0.5,
      logoPositionY: insertProject.logoPositionY ?? 0.5,
      logoScale: insertProject.logoScale ?? 0.3,
      logoRotation: insertProject.logoRotation ?? 0,
      imprintMethod: insertProject.imprintMethod ?? "print",
    };
    this.mockupProjects.set(id, project);
    return project;
  }

  async updateMockupProject(id: string, updates: Partial<InsertMockupProject>): Promise<MockupProject | undefined> {
    const project = this.mockupProjects.get(id);
    if (!project) return undefined;

    const updatedProject: MockupProject = {
      ...project,
      ...updates,
    };
    this.mockupProjects.set(id, updatedProject);
    return updatedProject;
  }

  async deleteMockupProject(id: string): Promise<boolean> {
    return this.mockupProjects.delete(id);
  }
}

export const storage = new MemStorage();
