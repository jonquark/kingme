// KingMe backend — walking skeleton.
// Serves the static PWA from ../web and a small JSON API backed by
// PostgreSQL (schema `kingme`):
//   GET  /api/monarchs   -> the full monarch dataset (seeded from data/monarchs.json)
//   GET  /api/reviews    -> review state for the current user
//   POST /api/reviews    -> record one graded answer (upsert review state)
//
// Single user for now (user id 1, "jon"); the schema is multi-user-ready.
// FSRS scheduling lands in Phase 2; until then a review just bumps
// reps/lapses and sets last_review/due to now.
//
// API guard: when KINGME_API_TOKEN is set, /api/* requires
// `Authorization: Bearer <token>`. The PWA gets the token from /config.js.
// This is a drive-by-write guard, not real auth — the served JS is public, so
// anyone determined can read the token. Real per-user auth is a later phase.
// When the variable is unset (local dev), the API is open.

use axum::{
    extract::State,
    http::{header, HeaderMap, StatusCode, Uri},
    response::{IntoResponse, Response},
    routing::get,
    Json, Router,
};
use serde::Deserialize;
use serde_json::{json, Value};
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::Arc;
use tokio::sync::Mutex;
use tokio_postgres::NoTls;

struct AppState {
    db: Mutex<tokio_postgres::Client>,
    web_dir: PathBuf,
    api_token: Option<String>,
}

// Returns true when the request may use the API.
fn authorized(state: &AppState, headers: &HeaderMap) -> bool {
    match &state.api_token {
        None => true,
        Some(token) => headers
            .get(header::AUTHORIZATION)
            .and_then(|v| v.to_str().ok())
            .map(|v| v == format!("Bearer {token}"))
            .unwrap_or(false),
    }
}

#[derive(Deserialize)]
struct ReviewIn {
    monarch_id: String,
    question_type: String,
    correct: bool,
}

const USER_ID: i64 = 1;

#[tokio::main]
async fn main() {
    // Clever Cloud injects POSTGRESQL_ADDON_URI; locally we use DATABASE_URL
    // or fall back to the dev cluster socket.
    let database_url = std::env::var("DATABASE_URL")
        .or_else(|_| std::env::var("POSTGRESQL_ADDON_URI"))
        .unwrap_or_else(|_| "host=/tmp/kingme-pg port=5433 user=jon dbname=kingme".to_string());
    // Clever Cloud sets PORT and expects the app to listen on 0.0.0.0.
    let port: u16 = std::env::var("PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(8080);

    let (client, conn) = tokio_postgres::connect(&database_url, NoTls)
        .await
        .expect("failed to connect to PostgreSQL — is the dev cluster running? (server/dev-db.sh)");
    tokio::spawn(async move {
        if let Err(e) = conn.await {
            eprintln!("postgres connection error: {e}");
        }
    });

    seed_monarchs(&client).await;

    let web_dir = std::env::var("KINGME_WEB_DIR")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("../web"));

    let api_token = std::env::var("KINGME_API_TOKEN").ok().filter(|t| !t.is_empty());
    let state = Arc::new(AppState { db: Mutex::new(client), web_dir, api_token });

    let app = Router::new()
        .route("/api/monarchs", get(get_monarchs))
        .route("/api/reviews", get(get_reviews).post(post_review))
        .fallback(serve_static)
        .with_state(state.clone());

    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    println!("KingMe server listening on http://{addr} (web dir: {})", state.web_dir.display());
    let listener = tokio::net::TcpListener::bind(addr).await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

// Seed the monarchs table from data/monarchs.json (idempotent). The dataset
// is closed and curated, so it is embedded at compile time — the deployed
// binary is self-contained and needs no data file at runtime.
async fn seed_monarchs(client: &tokio_postgres::Client) {
    let raw = include_str!("../../data/monarchs.json");
    let monarchs: Vec<Value> = serde_json::from_str(raw).expect("data/monarchs.json is not valid JSON");
    for m in &monarchs {
        client
            .execute(
                "INSERT INTO kingme.monarchs (id, name, house, born, died, reign, living, facts)
                 VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
                 ON CONFLICT (id) DO NOTHING",
                &[
                    &m["id"].as_str().unwrap(),
                    &m["name"].as_str().unwrap(),
                    &m["house"].as_str().unwrap(),
                    &m["born"],
                    &m["died"],
                    &m["reign"],
                    &m["living"].as_bool().unwrap_or(false),
                    &m["facts"],
                ],
            )
            .await
            .expect("failed to seed monarch");
    }
    println!("seeded {} monarchs into kingme.monarchs", monarchs.len());
}

async fn get_monarchs(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    if !authorized(&state, &headers) {
        return StatusCode::UNAUTHORIZED.into_response();
    }
    let db = state.db.lock().await;
    let rows = db
        .query(
            "SELECT to_jsonb(m) - 'living' AS monarch
             FROM kingme.monarchs m
             ORDER BY (m.reign->>'start')::int",
            &[],
        )
        .await
        .unwrap();
    let monarchs: Vec<Value> = rows.iter().map(|r| r.get(0)).collect();
    Json(monarchs).into_response()
}

async fn get_reviews(State(state): State<Arc<AppState>>, headers: HeaderMap) -> Response {
    if !authorized(&state, &headers) {
        return StatusCode::UNAUTHORIZED.into_response();
    }
    let db = state.db.lock().await;
    let rows = db
        .query(
            "SELECT monarch_id, reps, lapses, last_review::text, due::text, scheduler_state
             FROM kingme.review_state WHERE user_id = $1 ORDER BY monarch_id",
            &[&USER_ID],
        )
        .await
        .unwrap();
    let reviews: Vec<Value> = rows
        .iter()
        .map(|r| {
            json!({
                "monarch_id": r.get::<_, String>(0),
                "reps": r.get::<_, i32>(1),
                "lapses": r.get::<_, i32>(2),
                "last_review": r.get::<_, Option<String>>(3),
                "due": r.get::<_, String>(4),
                "scheduler_state": r.get::<_, Value>(5),
            })
        })
        .collect();
    Json(reviews).into_response()
}

async fn post_review(
    State(state): State<Arc<AppState>>,
    headers: HeaderMap,
    Json(input): Json<ReviewIn>,
) -> Result<Json<Value>, StatusCode> {
    if !authorized(&state, &headers) {
        return Err(StatusCode::UNAUTHORIZED);
    }
    let db = state.db.lock().await;
    db.execute(
        "INSERT INTO kingme.review_state (user_id, monarch_id, reps, lapses, last_review, due)
         VALUES ($1, $2,
                 CASE WHEN $3 THEN 1 ELSE 0 END,
                 CASE WHEN $3 THEN 0 ELSE 1 END,
                 now(), now())
         ON CONFLICT (user_id, monarch_id) DO UPDATE SET
           reps = kingme.review_state.reps + CASE WHEN $3 THEN 1 ELSE 0 END,
           lapses = kingme.review_state.lapses + CASE WHEN $3 THEN 0 ELSE 1 END,
           last_review = now(),
           due = now()",
        &[&USER_ID, &input.monarch_id, &input.correct],
    )
    .await
    .map_err(|e| {
        eprintln!("POST /api/reviews failed: {e}");
        StatusCode::INTERNAL_SERVER_ERROR
    })?;
    Ok(Json(json!({
        "ok": true,
        "monarch_id": input.monarch_id,
        "question_type": input.question_type,
        "correct": input.correct,
    })))
}

// Minimal static file serving for the PWA (no external deps).
async fn serve_static(State(state): State<Arc<AppState>>, uri: Uri) -> Response {
    let mut path = uri.path().trim_start_matches('/').to_string();
    if path.is_empty() {
        path = "index.html".to_string();
    }
    // Served to anyone; the token in it is public by necessity (see header
    // comment). It only keeps casual non-browser clients off the API.
    if path == "config.js" {
        let token = state.api_token.clone().unwrap_or_default();
        return (
            [(header::CONTENT_TYPE, "text/javascript; charset=utf-8")],
            format!("window.KINGME_API_TOKEN = {token:?};\n"),
        )
            .into_response();
    }
    // Prevent path traversal.
    if path.split('/').any(|seg| seg == "..") {
        return StatusCode::BAD_REQUEST.into_response();
    }
    let file = state.web_dir.join(&path);
    match tokio::fs::read(&file).await {
        Ok(bytes) => {
            let content_type = match file.extension().and_then(|e| e.to_str()) {
                Some("html") => "text/html; charset=utf-8",
                Some("js") => "text/javascript; charset=utf-8",
                Some("css") => "text/css; charset=utf-8",
                Some("json") => "application/json; charset=utf-8",
                Some("svg") => "image/svg+xml",
                Some("png") => "image/png",
                Some("ico") => "image/x-icon",
                _ => "application/octet-stream",
            };
            ([ (header::CONTENT_TYPE, content_type) ], bytes).into_response()
        }
        Err(_) => StatusCode::NOT_FOUND.into_response(),
    }
}
