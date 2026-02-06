import { int, mysqlEnum, mysqlTable, text, timestamp, varchar } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const documents = mysqlTable("documents", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileHash: varchar("fileHash", { length: 64 }).notNull().unique(),
  fileSize: int("fileSize").notNull(),
  mimeType: varchar("mimeType", { length: 100 }),
  txHash: varchar("txHash", { length: 66 }),
  blockNumber: int("blockNumber"),
  gasUsed: varchar("gasUsed", { length: 255 }),
  status: mysqlEnum("status", ["pending", "confirmed", "failed"]).default("pending").notNull(),
  complianceExplanation: text("complianceExplanation"),
  auditReportUrl: varchar("auditReportUrl", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Document = typeof documents.$inferSelect;
export type InsertDocument = typeof documents.$inferInsert;

export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId").notNull(),
  txHash: varchar("txHash", { length: 66 }).notNull().unique(),
  fromAddress: varchar("fromAddress", { length: 42 }).notNull(),
  toAddress: varchar("toAddress", { length: 42 }),
  gasPrice: varchar("gasPrice", { length: 255 }).notNull(),
  gasLimit: varchar("gasLimit", { length: 255 }).notNull(),
  nonce: int("nonce").notNull(),
  status: mysqlEnum("status", ["pending", "confirmed", "failed"]).default("pending").notNull(),
  blockNumber: int("blockNumber"),
  blockHash: varchar("blockHash", { length: 66 }),
  confirmations: int("confirmations").default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = typeof transactions.$inferInsert;

export const verifications = mysqlTable("verifications", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId").notNull(),
  uploadedHash: varchar("uploadedHash", { length: 64 }).notNull(),
  isValid: int("isValid").notNull(),
  verifiedAt: timestamp("verifiedAt").defaultNow().notNull(),
  ipAddress: varchar("ipAddress", { length: 45 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Verification = typeof verifications.$inferSelect;
export type InsertVerification = typeof verifications.$inferInsert;

export const auditReports = mysqlTable("auditReports", {
  id: int("id").autoincrement().primaryKey(),
  documentId: int("documentId").notNull(),
  reportUrl: varchar("reportUrl", { length: 500 }).notNull(),
  algorithm: varchar("algorithm", { length: 50 }).notNull(),
  timestamp: int("timestamp").notNull(),
  generatedAt: timestamp("generatedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditReport = typeof auditReports.$inferSelect;
export type InsertAuditReport = typeof auditReports.$inferInsert;