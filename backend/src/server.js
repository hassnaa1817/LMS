const path = require("node:path");

// Resolve the backend's .env from this file's location, so startup works even
// when Node is launched from the repository root or another working directory.
const envFile = path.resolve(__dirname, "../.env");
const envResult = require("dotenv").config({ path: envFile, override: false });
if (envResult.error && envResult.error.code !== "ENOENT") {
  console.error("Could not load the backend environment file:", envResult.error.message);
}

const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");
const redactDatabaseSecrets = require("./redactDatabaseSecrets");
const { getSupabaseConfig } = require("./supabaseConfig");
const { authenticate, allowRoles } = require("./middleware/auth");

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  throw new Error("DATABASE_URL is missing or empty. Configure it in the backend .env file locally and in Vercel Production Environment Variables.");
}

function getConnectionDetails(value) {
  try {
    const url = new URL(value);
    return {
      protocol: url.protocol,
      hostname: url.hostname,
      port: url.port || "5432 (default)",
      username: url.username ? `${decodeURIComponent(url.username).slice(0, 2)}***` : "missing",
      database: url.pathname.slice(1) || "missing",
      passwordPresent: Boolean(url.password),
      sslMode: url.searchParams.get("sslmode") || "configured by pool",
    };
  } catch {
    return null;
  }
}

const connectionDetails = getConnectionDetails(connectionString);
if (!connectionDetails || !["postgres:", "postgresql:"].includes(connectionDetails.protocol)) {
  throw new Error("DATABASE_URL must be a valid PostgreSQL connection URL.");
}

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

pool.on("error", (error) => {
  console.error("Unexpected database pool error:", {
    code: error.code || "unknown",
    message: redactDatabaseSecrets(error.message),
  });
});

console.log("PostgreSQL connection target:", connectionDetails);

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
if (!getSupabaseConfig().configured) {
  console.warn("Supabase Auth is unavailable: SUPABASE_URL must be the project URL (without an API path) and SUPABASE_ANON_KEY must be set in this deployment environment.");
}
app.get("/api/health", async (_req, res, next) => {
  try { await pool.query("select 1"); res.json({ status: "ok", database: "connected" }); } catch (error) { next(error); }
});
app.get("/api/db-test", async (_req, res) => {
  try {
    const { rows } = await pool.query("SELECT NOW() AS server_time");
    res.json({ success: true, server_time: rows[0].server_time });
  } catch (error) {
    console.error("Database health check failed:", {
      code: error.code || "unknown",
      message: redactDatabaseSecrets(error.message),
    });
    res.status(503).json({ success: false, message: "Database connection failed." });
  }
});

async function supabaseAuthRequest(path, body) {
  const { url, anonKey, configured } = getSupabaseConfig();
  if (!configured) {
    const error = new Error("Supabase Auth is not configured with a valid project URL and anon key.");
    error.status = 503;
    throw error;
  }
  const response = await fetch(`${url}/auth/v1/${path}`, {
    method: "POST",
    headers: { apikey: anonKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.msg || payload.message || payload.error_description || "Authentication failed.");
    error.status = response.status === 400 ? 401 : response.status;
    throw error;
  }
  return payload;
}

app.post("/api/auth/login", async (req, res, next) => {
  try {
    const session = await supabaseAuthRequest("token?grant_type=password", {
      email: clean(req.body.email), password: req.body.password,
    });
    const [profile] = await query("select id,full_name,email,phone,role,created_at from public.profiles where id=$1", [session.user.id]);
    if (!profile) return fail(res, 403, "Your account does not have a library profile yet.");
    res.json({ access_token: session.access_token, refresh_token: session.refresh_token, expires_at: session.expires_at, user: profile });
  } catch (error) { next(error); }
});

app.post("/api/auth/register", async (req, res, next) => {
  try {
    const fullName = clean(req.body.fullName);
    const email = clean(req.body.email)?.toLowerCase();
    const password = req.body.password;
    if (!fullName || !email || typeof password !== "string" || password.length < 8) return fail(res, 400, "Enter a name, valid email, and password with at least 8 characters.");
    const result = await supabaseAuthRequest("signup", { email, password, data: { full_name: fullName } });
    if (result.user?.id) {
      await pool.query("insert into public.profiles(id,full_name,email,role) values($1,$2,$3,'member') on conflict (id) do nothing", [result.user.id, fullName, email]);
    }
    res.status(201).json({ registered: true, confirmation_required: !result.access_token });
  } catch (error) { next(error); }
});

app.post("/api/auth/refresh", async (req, res, next) => {
  try {
    const session = await supabaseAuthRequest("token?grant_type=refresh_token", { refresh_token: req.body.refresh_token });
    const [profile] = await query("select id,full_name,email,phone,role,created_at from public.profiles where id=$1", [session.user.id]);
    if (!profile) return fail(res, 403, "Your account does not have a library profile yet.");
    res.json({ access_token: session.access_token, refresh_token: session.refresh_token, expires_at: session.expires_at, user: profile });
  } catch (error) { next(error); }
});

app.get("/api/auth/me", authenticate, async (req, res, next) => {
  try {
    const [profile] = await query("select id,full_name,email,phone,role,created_at from public.profiles where id=$1", [req.user.id]);
    profile ? res.json(profile) : fail(res, 404, "Library profile not found.");
  } catch (error) { next(error); }
});
app.use("/api", authenticate);
const staff = allowRoles("admin", "librarian");
const query = async (sql, params = []) => (await pool.query(sql, params)).rows;
const clean = (value) => typeof value === "string" ? value.trim() : value;
const fail = (res, status, message) => res.status(status).json({ error: message });

app.patch("/api/profile", async (req, res, next) => {
  try {
    const [profile] = await query("update public.profiles set full_name=coalesce($1,full_name),phone=coalesce($2,phone) where id=$3 returning id,full_name,email,phone,role,created_at", [clean(req.body.full_name) || null, clean(req.body.phone) || null, req.user.id]);
    profile ? res.json(profile) : fail(res, 404, "Library profile not found.");
  } catch (error) { next(error); }
});

app.patch("/api/members/:id", async (req, res, next) => {
  if (req.user.id !== req.params.id && !["admin", "librarian"].includes(req.user.role)) return fail(res, 403, "You do not have permission to update this member.");
  try {
    const [profile] = await query("update public.profiles set full_name=coalesce($1,full_name),phone=coalesce($2,phone) where id=$3 and role='member' returning id,full_name,email,phone,role,created_at", [clean(req.body.full_name) || null, clean(req.body.phone) || null, req.params.id]);
    profile ? res.json(profile) : fail(res, 404, "Member not found.");
  } catch (error) { next(error); }
});

app.get("/api/books", async (req, res, next) => {
  try { res.json(await query(`select b.*, c.name category, count(cp.id)::int stock, count(cp.id) filter (where cp.availability_status='available')::int available, coalesce(array_agg(cp.id) filter (where cp.availability_status='available'), '{}') available_copy_ids from public.books b left join public.categories c on c.id=b.category_id left join public.book_copies cp on cp.book_id=b.id group by b.id,c.name order by b.title`)); } catch (e) { next(e); }
});
app.get("/api/books/:id", async (req, res, next) => {
  try { const [book] = await query(`select b.*, c.name category, count(cp.id)::int stock, count(cp.id) filter (where cp.availability_status='available')::int available, coalesce(array_agg(cp.id) filter (where cp.availability_status='available'), '{}') available_copy_ids from public.books b left join public.categories c on c.id=b.category_id left join public.book_copies cp on cp.book_id=b.id where b.id=$1 group by b.id,c.name`, [req.params.id]); book ? res.json(book) : fail(res,404,"Book not found."); } catch(e){next(e);}
});
app.post("/api/books", staff, async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { title, author, isbn, publisher, publication_year, description, category_id, cover_image_url } = req.body;
    const stock = Number(req.body.stock ?? 0);
    if (!clean(title) || !clean(author) || !Number.isInteger(stock) || stock < 0) return fail(res, 400, "Title, author, and a non-negative whole-number copy count are required.");
    await client.query("begin");
    const [book] = (await client.query("insert into public.books(title,author,isbn,publisher,publication_year,description,category_id,cover_image_url) values($1,$2,$3,$4,$5,$6,$7,$8) returning *", [clean(title), clean(author), clean(isbn) || null, clean(publisher) || null, publication_year || null, description || null, category_id || null, cover_image_url || null])).rows;
    if (stock) await client.query("insert into public.book_copies(book_id,barcode) select $1,'LMS-' || gen_random_uuid()::text from generate_series(1,$2::int)", [book.id, stock]);
    await client.query("commit"); res.status(201).json(book);
  } catch (error) { await client.query("rollback"); next(error); }
  finally { client.release(); }
});
app.put("/api/books/:id", staff, async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { title, author, isbn, publisher, publication_year, description, category_id, cover_image_url } = req.body;
    const desiredStock = Number(req.body.stock);
    if (!Number.isInteger(desiredStock) || desiredStock < 0) return fail(res, 400, "Copy count must be a non-negative whole number.");
    await client.query("begin");
    const copies = await client.query("select cp.id,cp.availability_status,exists(select 1 from public.borrowing_items i where i.book_copy_id=cp.id) has_history from public.book_copies cp where cp.book_id=$1 for update", [req.params.id]);
    if (!copies.rowCount) {
      const exists = await client.query("select 1 from public.books where id=$1", [req.params.id]);
      if (!exists.rowCount) { await client.query("rollback"); return fail(res, 404, "Book not found."); }
    }
    const currentlyBorrowed = copies.rows.filter((copy) => copy.availability_status === "borrowed").length;
    if (desiredStock < currentlyBorrowed) { await client.query("rollback"); return fail(res, 409, "Copy count cannot be lower than copies currently borrowed."); }
    const [book] = (await client.query("update public.books set title=$1,author=$2,isbn=$3,publisher=$4,publication_year=$5,description=$6,category_id=$7,cover_image_url=$8 where id=$9 returning *", [clean(title), clean(author), clean(isbn) || null, clean(publisher) || null, publication_year || null, description || null, category_id || null, cover_image_url || null, req.params.id])).rows;
    if (!book) { await client.query("rollback"); return fail(res, 404, "Book not found."); }
    const additions = desiredStock - copies.rowCount;
    if (additions > 0) await client.query("insert into public.book_copies(book_id,barcode) select $1,'LMS-' || gen_random_uuid()::text from generate_series(1,$2::int)", [book.id, additions]);
    if (additions < 0) {
      const removable = copies.rows.filter((copy) => copy.availability_status === "available" && !copy.has_history).slice(0, -additions);
      if (removable.length < -additions) { await client.query("rollback"); return fail(res, 409, "Some copies have borrowing history and must be kept for the transaction record."); }
      await client.query("delete from public.book_copies where id=any($1::uuid[])", [removable.map((copy) => copy.id)]);
    }
    await client.query("commit"); res.json(book);
  } catch (error) { await client.query("rollback"); next(error); }
  finally { client.release(); }
});
app.delete("/api/books/:id",staff,async(req,res,next)=>{try{const result=await pool.query("delete from public.books where id=$1",[req.params.id]);result.rowCount?res.status(204).end():fail(res,404,"Book not found.");}catch(e){next(e);}});

app.get("/api/categories",async(_req,res,next)=>{try{res.json(await query("select * from public.categories order by name"));}catch(e){next(e);}});
app.post("/api/categories",staff,async(req,res,next)=>{try{if(!clean(req.body.name))return fail(res,400,"Category name is required.");const [row]=await query("insert into public.categories(name,description) values($1,$2) returning *",[clean(req.body.name),req.body.description]);res.status(201).json(row);}catch(e){next(e);}});
app.put("/api/categories/:id",staff,async(req,res,next)=>{try{const [row]=await query("update public.categories set name=$1,description=$2 where id=$3 returning *",[clean(req.body.name),req.body.description,req.params.id]);row?res.json(row):fail(res,404,"Category not found.");}catch(e){next(e);}});
app.delete("/api/categories/:id",staff,async(req,res,next)=>{try{const out=await pool.query("delete from public.categories where id=$1",[req.params.id]);out.rowCount?res.status(204).end():fail(res,404,"Category not found.");}catch(e){next(e);}});

app.get("/api/members",staff,async(_req,res,next)=>{try{res.json(await query("select id,full_name,email,phone,role,created_at from public.profiles where role='member' order by full_name"));}catch(e){next(e);}});
app.get("/api/members/:id",async(req,res,next)=>{if(req.user.id!==req.params.id&&!['admin','librarian'].includes(req.user.role))return fail(res,403,"You do not have permission to view this member.");try{const [row]=await query("select id,full_name,email,phone,role,created_at from public.profiles where id=$1",[req.params.id]);row?res.json(row):fail(res,404,"Member not found.");}catch(e){next(e);}});

app.get("/api/borrowings",async(req,res,next)=>{try{const isStaff=['admin','librarian'].includes(req.user.role);res.json(await query(`select b.*,p.full_name member_name,p.email member_email,coalesce(json_agg(json_build_object('copy_id',i.book_copy_id,'book_id',bk.id,'title',bk.title,'author',bk.author,'isbn',bk.isbn,'barcode',cp.barcode)) filter(where i.id is not null),'[]') items from public.borrowings b join public.profiles p on p.id=b.member_id left join public.borrowing_items i on i.borrowing_id=b.id left join public.book_copies cp on cp.id=i.book_copy_id left join public.books bk on bk.id=cp.book_id where ($1::boolean or b.member_id=$2) group by b.id,p.full_name,p.email order by b.borrowed_at desc`,[isStaff,req.user.id]));}catch(e){next(e);}});
app.get("/api/borrowings/:id",async(req,res,next)=>{try{const [row]=await query(`select b.*,p.full_name member_name,p.email member_email,coalesce(json_agg(json_build_object('copy_id',i.book_copy_id,'book_id',bk.id,'title',bk.title,'author',bk.author,'isbn',bk.isbn,'barcode',cp.barcode)) filter(where i.id is not null),'[]') items from public.borrowings b join public.profiles p on p.id=b.member_id left join public.borrowing_items i on i.borrowing_id=b.id left join public.book_copies cp on cp.id=i.book_copy_id left join public.books bk on bk.id=cp.book_id where b.id=$1 and (b.member_id=$2 or $3) group by b.id,p.full_name,p.email`,[req.params.id,req.user.id,['admin','librarian'].includes(req.user.role)]);row?res.json(row):fail(res,404,"Borrowing not found.");}catch(e){next(e);}});
app.post("/api/borrowings",async(req,res,next)=>{const client=await pool.connect();try{const isStaff=['admin','librarian'].includes(req.user.role);const memberId=isStaff?(req.body.member_id||req.user.id):req.user.id;const copyIds=[...new Set(req.body.book_copy_ids||[])];if(!copyIds.length)return fail(res,400,"Select at least one physical copy.");await client.query("begin");if(!isStaff){await client.query("select id from public.profiles where id=$1 for update",[memberId]);const active=await client.query("select count(*)::int count from public.borrowings where member_id=$1 and status in ('pending','borrowed','overdue')",[memberId]);if(active.rows[0].count>=2){await client.query("rollback");return fail(res,409,"You have reached the borrowing limit of 2 books.");}}const copies=await client.query("select id,availability_status from public.book_copies where id=any($1::uuid[]) for update",[copyIds]);if(copies.rowCount!==copyIds.length||copies.rows.some(c=>c.availability_status!=='available')){await client.query("rollback");return fail(res,409,"One or more copies are unavailable.");}const [borrowing]= (await client.query("insert into public.borrowings(member_id,due_date,notes) values($1,coalesce($2::date,current_date+14),$3) returning *",[memberId,req.body.due_date||null,req.body.notes||null])).rows;for(const id of copyIds){await client.query("insert into public.borrowing_items(borrowing_id,book_copy_id) values($1,$2)",[borrowing.id,id]);}await client.query("update public.book_copies set availability_status='borrowed' where id=any($1::uuid[])",[copyIds]);await client.query("commit");res.status(201).json(borrowing);}catch(e){await client.query("rollback");next(e);}finally{client.release();}});
async function returnBorrowing(req,res,next){const client=await pool.connect();try{await client.query("begin");const [row]=(await client.query("select b.* from public.borrowings b where b.id=$1 and ($2 or b.member_id=$3) for update",[req.params.id,['admin','librarian'].includes(req.user.role),req.user.id])).rows;if(!row||row.returned_at){await client.query("rollback");return fail(res,404,"Active borrowing not found.");}const copies=await client.query("select book_copy_id from public.borrowing_items where borrowing_id=$1",[row.id]);const returnedAt=new Date();await client.query("update public.borrowings set returned_at=$2,status='returned' where id=$1",[row.id,returnedAt]);await client.query("update public.book_copies set availability_status='available' where id=any($1::uuid[])",[copies.rows.map(c=>c.book_copy_id)]);const late=Math.max(0,Math.ceil((returnedAt-new Date(`${row.due_date}T00:00:00Z`))/86400000));const rate=Number(process.env.FINE_PER_DAY||0);if(late&&rate>0)await client.query("insert into public.fines(borrowing_id,member_id,amount,reason) values($1,$2,$3,$4)",[row.id,row.member_id,late*rate,`Overdue by ${late} day(s)`]);await client.query("commit");res.json({id:row.id,status:"returned",returned_at:returnedAt,days_late:late,fine:late*rate});}catch(e){await client.query("rollback");next(e);}finally{client.release();}}
app.post("/api/borrowings/:id/return",returnBorrowing);
app.get("/api/fines",async(req,res,next)=>{try{const isStaff=['admin','librarian'].includes(req.user.role);res.json(await query("select * from public.fines where member_id=$1 or $2 order by created_at desc",[req.user.id,isStaff]));}catch(e){next(e);}});
app.get("/api/fines/:id",async(req,res,next)=>{try{const [row]=await query("select * from public.fines where id=$1 and (member_id=$2 or $3)",[req.params.id,req.user.id,['admin','librarian'].includes(req.user.role)]);row?res.json(row):fail(res,404,"Fine not found.");}catch(e){next(e);}});

app.use((error,_req,res,next)=>{void next;const safeMessage=redactDatabaseSecrets(error.message);console.error("Request failed:",safeMessage);const status=error.status|| (error.code==="23505"?409:error.code==="23503"?409:error.code==="23514"?400:500);res.status(status).json({error:status<500?safeMessage:"The request could not be completed."});});
const port=Number(process.env.PORT||5000);
app.listen(port,()=>console.log(`LMS API listening on port ${port}`));
