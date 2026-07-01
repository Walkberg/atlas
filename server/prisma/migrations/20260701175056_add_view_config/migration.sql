-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_DatabaseView" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "databaseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'TABLE',
    "filters" TEXT NOT NULL DEFAULT '[]',
    "sorts" TEXT NOT NULL DEFAULT '[]',
    "visibleProperties" TEXT NOT NULL DEFAULT '[]',
    "config" TEXT NOT NULL DEFAULT '{}',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DatabaseView_databaseId_fkey" FOREIGN KEY ("databaseId") REFERENCES "Database" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_DatabaseView" ("createdAt", "databaseId", "filters", "id", "name", "sorts", "type", "updatedAt", "visibleProperties") SELECT "createdAt", "databaseId", "filters", "id", "name", "sorts", "type", "updatedAt", "visibleProperties" FROM "DatabaseView";
DROP TABLE "DatabaseView";
ALTER TABLE "new_DatabaseView" RENAME TO "DatabaseView";
CREATE INDEX "DatabaseView_databaseId_idx" ON "DatabaseView"("databaseId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
