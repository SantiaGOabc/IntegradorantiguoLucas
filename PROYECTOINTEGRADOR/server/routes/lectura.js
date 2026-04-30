const express = require("express");
const router = express.Router();
const lecturasController = require("../controllers/lecturasController");

router.get("/", lecturasController.getLecturas);
router.post("/", lecturasController.createLectura);

module.exports = router;
