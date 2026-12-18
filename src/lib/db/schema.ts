import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

export const users = pgTable(
  "users",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull().unique(),
    hashed_password: varchar("hashed_password", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("users_name_idx").on(table.name),
  ]
);

export const companies = pgTable(
  "companies",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 255 }).notNull(),
    domain: varchar("domain", { length: 255 }),
    linkedinUrl: varchar("linkedin_url", { length: 500 }),
    createdBy: integer("created_by")
      .notNull()
      .references(() => users.id),
    isDeleted: boolean("is_deleted").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("companies_name_idx").on(table.name),
    index("companies_created_by_idx").on(table.createdBy),
    uniqueIndex("companies_domain_active_unique")
      .on(table.domain)
      .where(sql`${table.isDeleted} = false AND ${table.domain} IS NOT NULL`),
    uniqueIndex("companies_linkedin_active_unique")
      .on(table.linkedinUrl)
      .where(sql`${table.isDeleted} = false AND ${table.linkedinUrl} IS NOT NULL`),
  ]
);

export const companyAddresses = pgTable(
  "company_addresses",
  {
    id: serial("id").primaryKey(),
    companyId: integer("company_id")
      .notNull()
      .references(() => companies.id),
    addressType: varchar("address_type", { length: 50 })
      .default("office")
      .notNull(),
    isPrimary: boolean("is_primary").default(false).notNull(),
    street: varchar("street", { length: 255 }).notNull(),
    city: varchar("city", { length: 100 }).notNull(),
    state: varchar("state", { length: 100 }).notNull(),
    country: varchar("country", { length: 100 }).notNull(),
    postalCode: varchar("postal_code", { length: 20 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("company_addresses_company_id_idx").on(table.companyId),
    uniqueIndex("company_primary_address_unique")
      .on(table.companyId)
      .where(sql`${table.isPrimary} = true`),
  ]
);

export const roles = pgTable(
  "roles",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull().unique(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  }
);

export const jobPosts = pgTable(
  "job_posts",
  {
    id: serial("id").primaryKey(),
    title: varchar("title", { length: 255 }).notNull(),
    companyId: integer("company_id")
      .notNull()
      .references(() => companies.id),
    jobDescription: text("job_description").notNull(),
    roleId: integer("role_id")
      .notNull()
      .references(() => roles.id),
    link: varchar("link", { length: 2048 }),
    country: varchar("country", { length: 100 }),
    expiryAt: timestamp("expiry_at", { withTimezone: true }),
    isDeleted: boolean("is_deleted").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("job_posts_title_idx").on(table.title),
    index("job_posts_company_id_idx").on(table.companyId),
    index("job_posts_role_id_idx").on(table.roleId),
    check(
      "job_posts_expiry_check",
      sql`${table.expiryAt} IS NULL OR ${table.expiryAt} >= ${table.createdAt}`
    ),
  ]
);

export const applicationStages = pgTable(
  "application_stages",
  {
    id: serial("id").primaryKey(),
    name: varchar("name", { length: 100 }).notNull().unique(),
    createdBy: integer("created_by")
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
);

export const documentTypeEnum = pgEnum("document_type", [
  "resume",
  "cover_letter",
]);

export const documents = pgTable(
  "documents",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    name: varchar("name", { length: 255 }).notNull(),
    type: documentTypeEnum("type").notNull(),
    link: varchar("link", { length: 2048 }).notNull(),
    isDeleted: boolean("is_deleted").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("document_link_active_unique")
      .on(table.link)
      .where(sql`${table.isDeleted} = false`),
  ]
);

export const applications = pgTable(
  "applications",
  {
    id: serial("id").primaryKey(),
    userId: integer("user_id")
      .notNull()
      .references(() => users.id),
    jobPostId: integer("job_post_id")
      .notNull()
      .references(() => jobPosts.id),
    link: varchar("link", { length: 2048 }),
    currentStageId: integer("current_stage_id")
      .notNull()
      .references(() => applicationStages.id),
    isDeleted: boolean("is_deleted").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("user_job_application_unique").on(
      table.userId,
      table.jobPostId
    ).where(sql`${table.isDeleted} = false`),
    index("applications_user_id_idx").on(table.userId),
    index("applications_job_post_id_idx").on(table.jobPostId),
    index("applications_current_stage_id_idx").on(table.currentStageId),
  ]
);

export const applicationsDocs = pgTable(
  "application_docs",
  {
    id: serial("id").primaryKey(),
    applicationId: integer("application_id")
      .notNull()
      .references(() => applications.id),
    documentId: integer("document_id")
      .notNull()
      .references(() => documents.id),
  },
  (table) => [
    uniqueIndex("application_docs_application_document_unique").on(
      table.applicationId,
      table.documentId
    ),
    index("application_docs_document_id_idx").on(table.documentId),
  ]
);

export const applicationStageHistories = pgTable(
  "application_stage_histories",
  {
    id: serial("id").primaryKey(),
    applicationId: integer("application_id")
      .notNull()
      .references(() => applications.id),
    fromStageId: integer("from_stage_id")
      .references(() => applicationStages.id),
    toStageId: integer("to_stage_id")
      .notNull()
      .references(() => applicationStages.id),
    changedBy: integer("changed_by").references(() => users.id),
    notes: text("notes"),
    isDeleted: boolean("is_deleted").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("application_stage_histories_application_id_idx").on(
      table.applicationId
    ),
    index("application_stage_histories_to_stage_id_idx")
      .on(table.toStageId),
    check("application_stage_transition_check",
      sql`${table.fromStageId} IS NULL OR ${table.fromStageId} <> ${table.toStageId}`
    )
  ]
);