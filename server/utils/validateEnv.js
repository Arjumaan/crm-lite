const Joi = require('joi');

function validateEnv() {
  const schema = Joi.object({
    PORT: Joi.number().default(5000),
    MONGODB_URI: Joi.string().uri().allow(''),
    JWT_SECRET: Joi.string().min(10).required(),
    JWT_REFRESH_SECRET: Joi.string().min(10).required(),
  }).unknown(true); // Missing closing brace removed

  const { error, value } = schema.validate(process.env);

  if (error) {
    console.error(`Config validation error: ${error.message}`);
    process.exit(1);
  }

  // Overwrite process.env with validated and default values
  Object.assign(process.env, value);
}

module.exports = { validateEnv };
