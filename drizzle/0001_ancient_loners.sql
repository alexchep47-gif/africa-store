CREATE TABLE `customers` (
	`id` varchar(36) NOT NULL,
	`storeId` varchar(36) NOT NULL,
	`name` varchar(160) NOT NULL,
	`phone` varchar(40) NOT NULL,
	`totalPaid` int NOT NULL DEFAULT 0,
	`totalDue` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `customers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `expenses` (
	`id` varchar(36) NOT NULL,
	`storeId` varchar(36) NOT NULL,
	`label` varchar(160) NOT NULL,
	`amount` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `expenses_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` varchar(36) NOT NULL,
	`storeId` varchar(36) NOT NULL,
	`name` varchar(160) NOT NULL,
	`category` varchar(80) NOT NULL,
	`price` int NOT NULL,
	`stock` int NOT NULL,
	`lowStockThreshold` int NOT NULL DEFAULT 3,
	`photoUri` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sale_items` (
	`id` varchar(36) NOT NULL,
	`storeId` varchar(36) NOT NULL,
	`saleId` varchar(36) NOT NULL,
	`productId` varchar(36) NOT NULL,
	`productName` varchar(160) NOT NULL,
	`quantity` int NOT NULL,
	`unitPrice` int NOT NULL,
	`lineTotal` int NOT NULL,
	CONSTRAINT `sale_items_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `sales` (
	`id` varchar(36) NOT NULL,
	`storeId` varchar(36) NOT NULL,
	`customerId` varchar(36),
	`customerName` varchar(160),
	`paymentMethod` enum('cash','credit','whatsapp') NOT NULL,
	`total` int NOT NULL,
	`amountPaid` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `sales_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `stores` (
	`id` varchar(36) NOT NULL,
	`ownerKey` varchar(128) NOT NULL,
	`name` varchar(120) NOT NULL,
	`sellerName` varchar(120) NOT NULL,
	`currency` varchar(8) NOT NULL DEFAULT 'XOF',
	`premium` int NOT NULL DEFAULT 0,
	`verified` int NOT NULL DEFAULT 0,
	`trustScore` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `stores_id` PRIMARY KEY(`id`),
	CONSTRAINT `stores_ownerKey_unique` UNIQUE(`ownerKey`)
);
