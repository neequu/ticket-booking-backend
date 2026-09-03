/*
  Warnings:

  - You are about to drop the `tickets` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "tickets";

-- CreateTable
CREATE TABLE "shows" (
    "id" UUID NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT,
    "start_time" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shows_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_inventories" (
    "id" UUID NOT NULL,
    "show_id" UUID NOT NULL,
    "name" VARCHAR(80) NOT NULL,
    "price" INTEGER NOT NULL,
    "total_quantity" INTEGER NOT NULL,
    "available_count" INTEGER NOT NULL,

    CONSTRAINT "ticket_inventories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_bookings" (
    "id" UUID NOT NULL,
    "inventory_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_bookings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "user_bookings_user_id_idx" ON "user_bookings"("user_id");

-- AddForeignKey
ALTER TABLE "ticket_inventories" ADD CONSTRAINT "ticket_inventories_show_id_fkey" FOREIGN KEY ("show_id") REFERENCES "shows"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_bookings" ADD CONSTRAINT "user_bookings_inventory_id_fkey" FOREIGN KEY ("inventory_id") REFERENCES "ticket_inventories"("id") ON DELETE CASCADE ON UPDATE CASCADE;
