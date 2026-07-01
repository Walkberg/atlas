-- CreateTable
CREATE TABLE "SelectOption" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "propertyId" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#e5e7eb',
    "position" REAL NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "SelectOption_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "DatabaseProperty" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "SelectOption_propertyId_idx" ON "SelectOption"("propertyId");

-- CreateIndex
CREATE INDEX "SelectOption_propertyId_position_idx" ON "SelectOption"("propertyId", "position");
