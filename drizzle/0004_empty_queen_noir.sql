CREATE TABLE `game_sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`student` text NOT NULL,
	`game` text NOT NULL,
	`status` text NOT NULL,
	`cost` integer NOT NULL,
	`free_day` text,
	`started` text NOT NULL,
	`payload` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `game_daily_free` ON `game_sessions` (`student`,`free_day`);