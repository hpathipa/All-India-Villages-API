const express = require("express"); // ✅ FIXED
const cors = require("cors");
const { PrismaClient } = require("@prisma/client");

const formatResponse = require("./responseFormatter");
const apiAuth = require("./apiAuth");

const rateLimit = require("express-rate-limit");

const app = express();
const prisma = new PrismaClient();

// ✅ RATE LIMIT
const limiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 5000,
  message: {
    success: false,
    message: "API limit exceeded"
  }
});

// ✅ MIDDLEWARE ORDER (IMPORTANT)
app.use(cors());
app.use(express.json());

// ✅ APPLY TO /v1 (FIXED)
app.use("/v1", apiAuth);
app.use("/v1", limiter);

// ✅ ROOT
app.get("/", (req, res) => {
  res.send("API is running 🚀");
});

// ✅ STATES
app.get("/v1/states", async (req, res) => {
  try {
    const states = await prisma.state.findMany();
    res.json(formatResponse(states));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ DISTRICTS
app.get("/v1/states/:id/districts", async (req, res) => {
  try {
    const districts = await prisma.district.findMany({
      where: { stateId: Number(req.params.id) }
    });
    res.json(formatResponse(districts));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ SUBDISTRICTS (FIXED)
app.get("/v1/districts/:id/subdistricts", async (req, res) => {
  try {
    const subDistricts = await prisma.subDistrict.findMany({
      where: { districtId: Number(req.params.id) }
    });

    res.json(formatResponse(subDistricts)); // ✅ FIXED
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ VILLAGES
app.get("/v1/subdistricts/:id/villages", async (req, res) => {
  try {
    const villages = await prisma.village.findMany({
      where: { subDistrictId: Number(req.params.id) },
      take: 50
    });

    res.json(formatResponse(villages));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ SEARCH
app.get("/v1/search", async (req, res) => {
  try {
    const q = req.query.q;

    const villages = await prisma.village.findMany({
      where: {
        name: {
          contains: q
        }
      },
      take: 20
    });

    res.json(formatResponse(villages));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ EXTRA SEARCH (KEEPED — NO REMOVAL)
app.get("/v1/villages/search", async (req, res) => {
  try {
    const q = req.query.q;

    const villages = await prisma.village.findMany({
      where: {
        name: {
          contains: q
        }
      },
      take: 20
    });

    res.json(formatResponse(villages));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ START SERVER
app.listen(3000, () => {
  console.log("🚀 Server running on http://localhost:3000");
});