// Works with any model validator that returns { fields, errors }.
export function validate(validator, options) {
    return (req, res, next) => {
        const { fields, errors } = validator(req.body, options);
        if (errors.length > 0) {
            return res.status(400).json({
                error: { status: 400, message: 'Validation failed', details: errors }
            });
        }
        req.body = fields;
        next();
    };
}
