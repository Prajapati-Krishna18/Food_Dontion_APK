
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
console.log("Supabase URL:", supabaseUrl);
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
    throw new Error("Supabase credentials are missing in .env");
}

const supabase = createClient(
    supabaseUrl,
    supabaseServiceRoleKey
);

module.exports = supabase;
