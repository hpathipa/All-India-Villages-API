const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  await prisma.state.create({
    data: {
      name: "Andhra Pradesh",
      districts: {
        create: [
          {
            name: "Anantapur",
            subdistricts: {
              create: [
                {
                  name: "Gooty",
                  villages: {
                    create: [
                      { name: "Kothacheruvu" },
                      { name: "Village2" }
                    ]
                  }
                }
              ]
            }
          }
        ]
      }
    }
  });

  console.log("✅ Sample data inserted");
}

main()
  .catch(e => console.error(e))
  .finally(() => prisma.$disconnect());