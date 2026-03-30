"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const pg_1 = require("pg");
const dotenv_1 = require("dotenv");
// Using Volumes for local machines, When using CI/CD Pipelines use Secrets Managers
(0, dotenv_1.config)({ path: "/etc/express_env/.env" });
const { DB_CONN_LINK } = process.env;
const pool = new pg_1.Pool({
    connectionString: DB_CONN_LINK,
});
exports.default = pool;
