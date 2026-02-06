CREATE TABLE `auditReports` (
	`id` int AUTO_INCREMENT NOT NULL,
	`documentId` int NOT NULL,
	`reportUrl` varchar(500) NOT NULL,
	`algorithm` varchar(50) NOT NULL,
	`timestamp` int NOT NULL,
	`generatedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditReports_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `documents` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`fileHash` varchar(64) NOT NULL,
	`fileSize` int NOT NULL,
	`mimeType` varchar(100),
	`txHash` varchar(66),
	`blockNumber` int,
	`gasUsed` varchar(255),
	`status` enum('pending','confirmed','failed') NOT NULL DEFAULT 'pending',
	`complianceExplanation` text,
	`auditReportUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `documents_id` PRIMARY KEY(`id`),
	CONSTRAINT `documents_fileHash_unique` UNIQUE(`fileHash`)
);
--> statement-breakpoint
CREATE TABLE `transactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`documentId` int NOT NULL,
	`txHash` varchar(66) NOT NULL,
	`fromAddress` varchar(42) NOT NULL,
	`toAddress` varchar(42),
	`gasPrice` varchar(255) NOT NULL,
	`gasLimit` varchar(255) NOT NULL,
	`nonce` int NOT NULL,
	`status` enum('pending','confirmed','failed') NOT NULL DEFAULT 'pending',
	`blockNumber` int,
	`blockHash` varchar(66),
	`confirmations` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `transactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `transactions_txHash_unique` UNIQUE(`txHash`)
);
--> statement-breakpoint
CREATE TABLE `verifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`documentId` int NOT NULL,
	`uploadedHash` varchar(64) NOT NULL,
	`isValid` int NOT NULL,
	`verifiedAt` timestamp NOT NULL DEFAULT (now()),
	`ipAddress` varchar(45),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `verifications_id` PRIMARY KEY(`id`)
);
