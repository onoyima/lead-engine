-- ============================================================================
-- Local Business Lead Engine + Outreach CRM
-- MySQL schema dump (importable into a local MySQL / MariaDB instance)
--
-- Usage:
--   mysql -u root -p -e "CREATE DATABASE IF NOT EXISTS lead_engine
--                         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
--   mysql -u root -p lead_engine < database/lead_engine_mysql.sql
--   mysql -u root -p lead_engine < database/lead_engine_seed.sql   -- optional sample data
--
-- This schema mirrors the Drizzle/Postgres schema used by the running
-- TypeScript backend (lib/db/src/schema/*). Field names use snake_case to
-- stay idiomatic in MySQL; the API layer maps them to camelCase for the UI.
-- ============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS `pipeline_history`;
DROP TABLE IF EXISTS `followups`;
DROP TABLE IF EXISTS `messages`;
DROP TABLE IF EXISTS `leads`;

-- ----------------------------------------------------------------------------
-- leads
-- ----------------------------------------------------------------------------
CREATE TABLE `leads` (
  `id`                INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  `name`              VARCHAR(255)      NOT NULL,
  `category`          VARCHAR(128)      NULL,
  `address`           VARCHAR(512)      NULL,
  `phone`             VARCHAR(64)       NULL,
  `rating`            DOUBLE            NULL,
  `reviews`           INT               NULL,
  `website`           VARCHAR(512)      NULL,
  `city`              VARCHAR(128)      NULL,
  `country`           VARCHAR(128)      NULL,
  `latitude`          DOUBLE            NULL,
  `longitude`        DOUBLE             NULL,
  `place_id`          VARCHAR(128)      NULL,
  `score`             DOUBLE            NOT NULL DEFAULT 0,
  `stage`             VARCHAR(32)       NOT NULL DEFAULT 'new',
  `status`            VARCHAR(32)       NOT NULL DEFAULT 'active',
  `notes`             TEXT              NULL,
  `contacted`         TINYINT(1)        NOT NULL DEFAULT 0,
  `last_contacted_at` DATETIME          NULL,
  `created_at`        DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at`        DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP
                                        ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `ux_leads_place_id` (`place_id`),
  KEY `ix_leads_city`    (`city`),
  KEY `ix_leads_stage`   (`stage`),
  KEY `ix_leads_score`   (`score`),
  KEY `ix_leads_rating`  (`rating`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- messages (outreach + replies)
-- ----------------------------------------------------------------------------
CREATE TABLE `messages` (
  `id`         INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  `lead_id`    INT UNSIGNED   NOT NULL,
  `message`    TEXT           NOT NULL,
  `direction`  VARCHAR(16)    NOT NULL DEFAULT 'outbound',
  `channel`    VARCHAR(16)    NOT NULL DEFAULT 'whatsapp',
  `sent_at`    DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_messages_lead_id` (`lead_id`),
  CONSTRAINT `fk_messages_lead`
    FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- followups (scheduled outreach)
-- ----------------------------------------------------------------------------
CREATE TABLE `followups` (
  `id`            INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  `lead_id`       INT UNSIGNED  NOT NULL,
  `scheduled_at`  DATETIME      NOT NULL,
  `message`       TEXT          NULL,
  `channel`       VARCHAR(16)   NOT NULL DEFAULT 'whatsapp',
  `sent`          TINYINT(1)    NOT NULL DEFAULT 0,
  `sent_at`       DATETIME      NULL,
  `created_at`    DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_followups_lead_id`      (`lead_id`),
  KEY `ix_followups_scheduled_at` (`scheduled_at`),
  KEY `ix_followups_sent`         (`sent`),
  CONSTRAINT `fk_followups_lead`
    FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ----------------------------------------------------------------------------
-- pipeline_history (audit log of stage transitions)
-- ----------------------------------------------------------------------------
CREATE TABLE `pipeline_history` (
  `id`         INT UNSIGNED   NOT NULL AUTO_INCREMENT,
  `lead_id`    INT UNSIGNED   NOT NULL,
  `stage`      VARCHAR(32)    NOT NULL,
  `notes`      TEXT           NULL,
  `updated_at` DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `ix_pipeline_history_lead_id` (`lead_id`),
  CONSTRAINT `fk_pipeline_history_lead`
    FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

SET FOREIGN_KEY_CHECKS = 1;
