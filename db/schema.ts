import {sqliteTable,text,integer,uniqueIndex} from 'drizzle-orm/sqlite-core';
export const people=sqliteTable('people',{id:text('id').primaryKey(),role:text('role').notNull(),name:text('name').notNull(),code:text('code').notNull().unique(),guardian:text('guardian'),pin:text('pin'),meta:text('meta').notNull().default('{}')});
export const links=sqliteTable('links',{id:text('id').primaryKey(),student:text('student').notNull(),teacher:text('teacher').notNull(),status:text('status').notNull()});
export const assignments=sqliteTable('assignments',{id:text('id').primaryKey(),student:text('student').notNull(),author:text('author').notNull(),status:text('status').notNull(),level:text('level').notNull(),due:text('due').notNull(),payload:text('payload').notNull(),revision:integer('revision').notNull().default(0)});
export const files=sqliteTable('files',{id:text('id').primaryKey(),owner:text('owner').notNull(),scope:text('scope').notNull(),type:text('type').notNull(),name:text('name').notNull()});
export const sessions=sqliteTable('sessions',{id:text('id').primaryKey(),student:text('student').notNull(),expires:integer('expires').notNull()});
export const attempts=sqliteTable('login_attempts',{id:text('id').primaryKey(),count:integer('count').notNull(),until:integer('until').notNull()});
export const credentials=sqliteTable('credentials',{user:text('user').primaryKey(),username:text('username').notNull().unique(),password:text('password').notNull()});
export const previews=sqliteTable('previews',{id:text('id').primaryKey(),parent:text('parent').notNull(),student:text('student').notNull(),expires:integer('expires').notNull()});
export const notificationReads=sqliteTable('notification_reads',{id:text('id').primaryKey(),user:text('user').notNull(),event:text('event').notNull(),readAt:text('read_at').notNull()});

export const mediaImports=sqliteTable('media_imports',{id:text('id').primaryKey(),importedAt:text('imported_at').notNull(),itemCount:integer('item_count').notNull()});

export const gameSessions=sqliteTable('game_sessions',{id:text('id').primaryKey(),student:text('student').notNull(),game:text('game').notNull(),status:text('status').notNull(),cost:integer('cost').notNull(),freeDay:text('free_day'),started:text('started').notNull(),payload:text('payload').notNull()},table=>[uniqueIndex('game_daily_free').on(table.student,table.freeDay)]);
