import { PrismaClient } from '@prisma/client';
import path from 'path';

const prisma = new PrismaClient();

async function fixCvPaths() {
  try {
    console.log('Starting CV path migration...');

    const candidates = await prisma.candidate.findMany();

    console.log(`Found ${candidates.length} candidates with CV files`);

    let updated = 0;
    for (const candidate of candidates) {
      if (candidate.cvFilePath && path.isAbsolute(candidate.cvFilePath)) {
        const relativePath = path.relative(process.cwd(), candidate.cvFilePath);

        await prisma.candidate.update({
          where: { id: candidate.id },
          data: { cvFilePath: relativePath },
        });

        console.log(
          `Updated candidate ${candidate.id}: ${candidate.cvFilePath} -> ${relativePath}`,
        );
        updated++;
      }
    }

    console.log(`Migration complete! Updated ${updated} records.`);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

fixCvPaths();
