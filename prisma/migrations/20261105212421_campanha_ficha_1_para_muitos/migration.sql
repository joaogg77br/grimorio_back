/*
  Warnings:

  - You are about to drop the `_CampanhaToFichaTormenta20` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "_CampanhaToFichaTormenta20" DROP CONSTRAINT "_CampanhaToFichaTormenta20_A_fkey";

-- DropForeignKey
ALTER TABLE "_CampanhaToFichaTormenta20" DROP CONSTRAINT "_CampanhaToFichaTormenta20_B_fkey";

-- DropTable
DROP TABLE "_CampanhaToFichaTormenta20";

-- AddForeignKey
ALTER TABLE "FichaTormenta20" ADD CONSTRAINT "FichaTormenta20_campanhaId_fkey" FOREIGN KEY ("campanhaId") REFERENCES "Campanha"("id") ON DELETE SET NULL ON UPDATE CASCADE;
