-- Eventos do funil. Só entram leads REAIS (camada 3 do cloaker).
-- Ver docs/superpowers/specs/2026-08-02-dashboard-funil-design.md

CREATE TABLE IF NOT EXISTS eventos (
  id              BIGSERIAL PRIMARY KEY,
  ts              TIMESTAMPTZ NOT NULL DEFAULT now(),

  funil           TEXT NOT NULL,
  etapa           TEXT NOT NULL,
  tipo            TEXT NOT NULL,

  lead_id         TEXT NOT NULL,
  impressao       TEXT,
  ip              TEXT,
  pais            TEXT,

  valor_cents     INTEGER,
  produto         TEXT,
  comprador       TEXT,
  cidade          TEXT,

  campanha        TEXT,
  criativo        TEXT,
  posicionamento  TEXT,

  teste           BOOLEAN NOT NULL DEFAULT false,
  dedup_key       TEXT NOT NULL UNIQUE
);

-- Consulta principal do dashboard: contagem por etapa num período.
CREATE INDEX IF NOT EXISTS eventos_funil_ts ON eventos (funil, ts DESC);

-- Consulta do percurso individual.
CREATE INDEX IF NOT EXISTS eventos_lead ON eventos (lead_id, ts);

-- Reconciliação de etiquetas duplicadas por corrida na primeira visita.
CREATE INDEX IF NOT EXISTS eventos_impressao ON eventos (impressao, ts);
