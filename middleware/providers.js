const {body} = require("express-validator");

const validateProvider = [
    body("name")
        .notEmpty()
        .withMessage("Provider name is required"),
    body("contacts")
        .isArray()
        .withMessage("Contacts must be a JSON array"),
    body("contacts.*.type")
        .isIn(["email", "phone"])
        .withMessage("Contact type must be 'email' or 'phone'"),
    body("contacts.*.value")
        .notEmpty()
        .withMessage("Each contact must have a value"),
    body("phone")
        .notEmpty()
        .withMessage("Phone number is required"),
    body("address")
        .notEmpty()
        .withMessage("Address is required"),
    body("city")
        .notEmpty()
        .withMessage("City is required"),
    body("state")
        .notEmpty()
        .withMessage("State is required"),
    body("zip_code")
        .notEmpty()
        .withMessage("Zip code is required"),
    body("country")
        .notEmpty()
        .withMessage("Country is required"),
    body("category_id").isInt()
        .withMessage("Category ID must be an integer"),
    body("status")
        .isIn(["active", "inactive", "pending"])
        .withMessage("Status must be 'active', 'inactive', or 'pending'"),
];
const statusUpdateValidation = [
    body('status')
        .notEmpty()
        .isIn(['active', 'inactive', 'pending'])
        .withMessage('Status must be active, inactive, or pending'),
];


module.exports = {
    validateProvider,
    statusUpdateValidation
};