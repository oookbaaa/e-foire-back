const express = require("express");
const router = express.Router();

router.use("/file", require("../files_management/fileUpload"));
router.use("/common", require("../app/common/routes"));
router.use("/logs", require("../app/system-history/routes"));
router.use("/roles", require("../app/roles/routes"));

module.exports = router;
