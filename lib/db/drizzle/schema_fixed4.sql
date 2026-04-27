CREATE TABLE `leads` (
	`id` bigint unsigned NOT NULL AUTO_INCREMENT,
	`name` varchar(255) NOT NULL,
	`category` varchar(128),
	`address` varchar(512),
	`phone` varchar(64),
	`rating` double,
	`reviews` int,
	`website` varchar(512),
	`city` varchar(128),
	`country` varchar(128),
	`latitude` double,
	`longitude` double,
	`place_id` varchar(128),
	`score` double NOT NULL DEFAULT 0,
	`stage` varchar(32) NOT NULL DEFAULT 'new',
	`status` varchar(32) NOT NULL DEFAULT 'active',
	`notes` text,
	`contacted` boolean NOT NULL DEFAULT false,
	`last_contacted_at` datetime,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	`updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `leads_id` PRIMARY KEY(`id`)
);

CREATE TABLE `messages` (
	`id` bigint unsigned NOT NULL AUTO_INCREMENT,
	`lead_id` bigint unsigned NOT NULL,
	`message` text NOT NULL,
	`direction` varchar(16) NOT NULL DEFAULT 'outbound',
	`channel` varchar(16) NOT NULL DEFAULT 'whatsapp',
	`sent_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);

CREATE TABLE `followups` (
	`id` bigint unsigned NOT NULL AUTO_INCREMENT,
	`lead_id` bigint unsigned NOT NULL,
	`scheduled_at` datetime NOT NULL,
	`message` text,
	`channel` varchar(16) NOT NULL DEFAULT 'whatsapp',
	`sent` boolean NOT NULL DEFAULT false,
	`sent_at` datetime,
	`created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT `followups_id` PRIMARY KEY(`id`)
);

CREATE TABLE `pipeline_history` (
	`id` bigint unsigned NOT NULL AUTO_INCREMENT,
	`lead_id` bigint unsigned NOT NULL,
	`stage` varchar(32) NOT NULL,
	`notes` text,
	`updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `pipeline_history_id` PRIMARY KEY(`id`)
);

ALTER TABLE `messages` ADD CONSTRAINT `messages_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE cascade ON UPDATE no action;
ALTER TABLE `followups` ADD CONSTRAINT `followups_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE cascade ON UPDATE no action;
ALTER TABLE `pipeline_history` ADD CONSTRAINT `pipeline_history_lead_id_leads_id_fk` FOREIGN KEY (`lead_id`) REFERENCES `leads`(`id`) ON DELETE cascade ON UPDATE no action;
