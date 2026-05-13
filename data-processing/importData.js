const XLSX = require('xlsx');
const { PrismaClient } = require('../backend/node_modules/@prisma/client');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

// ✅ Correct dataset folder (ONLY ONE dataset folder)
const folderPath = path.join(__dirname, '../dataset');

async function importData() {
  try {
    console.log("Reading all files...");

    const files = fs.readdirSync(folderPath);

    for (const file of files) {

      // skip non-excel files
      if (!file.endsWith('.xls') && !file.endsWith('.ods')) continue;

      console.log("Processing:", file);

      const filePath = path.join(folderPath, file);

      const workbook = XLSX.readFile(filePath);
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(sheet);

      for (const row of rows) {

        const stateCode = String(row['MDDS STC'] || '');
        const stateName = row['STATE NAME'];

        const districtCode = String(row['MDDS DTC'] || '');
        const districtName = row['DISTRICT NAME'];

        const subDistrictCode = String(row['MDDS Sub_DT'] || '');
        const subDistrictName = row['SUB-DISTRICT NAME'];

        const villageCode = String(row['MDDS PLCN'] || '');
        const villageName = row['Area Name'];

        if (!stateCode || !districtCode || !subDistrictCode || !villageCode) continue;

        const state = await prisma.state.upsert({
          where: { code: stateCode },
          update: {},
          create: { code: stateCode, name: stateName }
        });

        const district = await prisma.district.upsert({
          where: { code: districtCode },
          update: {},
          create: {
            code: districtCode,
            name: districtName,
            stateId: state.id
          }
        });

        const subDistrict = await prisma.subDistrict.upsert({
          where: { code: subDistrictCode },
          update: {},
          create: {
            code: subDistrictCode,
            name: subDistrictName,
            districtId: district.id
          }
        });

        await prisma.village.upsert({
  where: { code: villageCode },
  update: {},
  create: {
    code: villageCode,
    name: villageName,
    subDistrictId: subDistrict.id
  }
});
      }
    }

    console.log("✅ ALL DATA IMPORTED");

  } catch (err) {
    console.error("❌ ERROR:", err);
  } finally {
    await prisma.$disconnect();
  }
}

importData();