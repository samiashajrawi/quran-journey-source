CREATE TABLE `notification_reads` (
	`id` text PRIMARY KEY NOT NULL,
	`user` text NOT NULL,
	`event` text NOT NULL,
	`read_at` text NOT NULL
);
