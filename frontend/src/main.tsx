import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Layers3,
  Database,
  Network,
  Activity,
  ChartNoAxesCombined,
  WandSparkles,
  GitCompareArrows,
  LayoutDashboard,
  Archive,
  Images,
  Search,
  ChevronRight,
  ArrowUpRight,
  Info,
  Menu,
  X,
  RotateCw,
  Download,
  FlaskConical,
  Cpu,
  CircleHelp,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import "./style.css";

type History = {
  epoca: number;
  perda_g?: number;
  perda_d?: number;
  segundos?: number;
};
type Run = {
  nome: string;
  config: Record<string, unknown>;
  historico: History[];
  checkpoints: {
    epoca: number;
    arquivo: string;
    bytes: number;
    modificado: string;
  }[];
  paineis: { epoca: number; arquivo: string; url: string }[];
  epocas: number[];
  avisos: string[];
};
type Section = { id: string; titulo: string; nivel: number };
type Doc = {
  id: string;
  html: string;
  secoes: Section[];
  formato: string;
  nota: string | null;
  fonte: string;
};
const classes = [
  "Camiseta/Top",
  "Calça",
  "Pulôver",
  "Vestido",
  "Casaco",
  "Sandália",
  "Camisa",
  "Tênis",
  "Bolsa",
  "Bota",
];
const groups = [
  { label: "BIBLIOTECA", items: [["apostila", "Apostila", BookOpen]] },
  {
    label: "EXPLORAÇÃO",
    items: [
      ["dataset", "Dataset", Database],
      ["arquitetura", "Arquitetura", Network],
      ["treinamento", "Treinamento", Activity],
      ["evolucao", "Evolução do aprendizado", ChartNoAxesCombined],
      ["metricas", "Métricas", ChartNoAxesCombined],
    ],
  },
  {
    label: "GERAÇÃO",
    items: [
      ["gerador", "Gerador condicional", WandSparkles],
      ["comparacao", "Comparação de classes", GitCompareArrows],
    ],
  },
  {
    label: "RESULTADOS",
    items: [
      ["painel", "Painel final", LayoutDashboard],
      ["checkpoints", "Checkpoints", Archive],
      ["galeria", "Galeria", Images],
    ],
  },
] as const;
const pageNames = Object.fromEntries(
  groups.flatMap((g) => g.items.map((i) => [i[0], i[1]])),
);
const titles: Record<string, [string, string]> = {
  apostila: [
    "Aprender, um conceito por vez.",
    "A documentação do projeto, integrada à exploração.",
  ],
  dataset: [
    "Antes do modelo, os dados.",
    "Explore os exemplos reais que dão forma ao aprendizado.",
  ],
  arquitetura: [
    "Duas redes. Uma condição.",
    "Entenda como a categoria participa do processo adversarial.",
  ],
  treinamento: [
    "Por dentro da execução.",
    "Parâmetros e registros produzidos pelos notebooks.",
  ],
  evolucao: [
    "Como a GAN aprende?",
    "Acompanhe a transformação das imagens, uma época de cada vez.",
  ],
  metricas: [
    "Os sinais do treinamento.",
    "Observe as perdas e o tempo de cada passagem pelos dados.",
  ],
  gerador: [
    "Do ruído à imagem.",
    "Explore o gerador condicionado por uma categoria.",
  ],
  comparacao: [
    "Um ruído, diferentes classes.",
    "Mantenha a entrada aleatória e observe o efeito da condição.",
  ],
  painel: [
    "Uma visão do resultado.",
    "Início, meio e final da mesma execução, lado a lado.",
  ],
  checkpoints: [
    "Aprendizado preservado.",
    "Modelos salvos em diferentes momentos do treinamento.",
  ],
  galeria: [
    "Um registro visual.",
    "Os painéis exportados, organizados por época.",
  ],
};
function useApi<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    setData(null);
    setError("");
    if (!url) return;
    const controller = new AbortController();
    setLoading(true);
    fetch(url, { signal: controller.signal })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw Error(d.error || "Falha ao carregar");
        return d;
      })
      .then(setData)
      .catch((e) => {
        if (e.name !== "AbortError") setError(e.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [url]);
  return { data, error, loading };
}
function Note({
  children,
  kind = "info",
}: {
  children: React.ReactNode;
  kind?: string;
}) {
  return (
    <div className={"note " + kind}>
      <Info size={17} />
      <div>{children}</div>
    </div>
  );
}
function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="empty">
      <Layers3 size={30} />
      <h3>Sem dados disponíveis</h3>
      <p>{children}</p>
    </div>
  );
}
function Load({ error, loading }: { error: string; loading: boolean }) {
  return error ? (
    <Note kind="error">{error}</Note>
  ) : loading ? (
    <div className="loading">
      <RotateCw size={17} className="spin" /> Carregando artefatos…
    </div>
  ) : null;
}
function fmt(x: unknown, dec = 0) {
  return typeof x === "number"
    ? x.toLocaleString("pt-BR", { maximumFractionDigits: dec })
    : "Não informado";
}
function Metric({
  label,
  value,
  detail,
}: {
  label: string;
  value: React.ReactNode;
  detail?: string;
}) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {detail && <small>{detail}</small>}
    </div>
  );
}
function ClassSelect({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="field">
      Categoria
      <select aria-label="Categoria" value={value} onChange={(e) => onChange(+e.target.value)}>
        {classes.map((c, i) => (
          <option value={i} key={c}>
            {String(i).padStart(2, "0")} · {c}
          </option>
        ))}
      </select>
    </label>
  );
}
function Chart({
  history,
  time = false,
}: {
  history: History[];
  time?: boolean;
}) {
  if (!history.length)
    return (
      <Empty>O histórico CSV desta execução ainda não está disponível.</Empty>
    );
  return (
    <div className="chart">
      <ResponsiveContainer width="100%" height={260}>
        {time ? (
          <BarChart data={history}>
            <CartesianGrid
              strokeDasharray="3 5"
              stroke="#293040"
              vertical={false}
            />
            <XAxis dataKey="epoca" stroke="#9099ac" />
            <YAxis stroke="#9099ac" />
            <Tooltip
              contentStyle={{
                background: "#171d29",
                border: "1px solid #394156",
                borderRadius: 8,
              }}
            />
            <Bar
              dataKey="segundos"
              name="Segundos"
              fill="#7dd3c4"
              radius={[4, 4, 0, 0]}
              isAnimationActive={false}
            />
          </BarChart>
        ) : (
          <LineChart data={history}>
            <CartesianGrid
              strokeDasharray="3 5"
              stroke="#293040"
              vertical={false}
            />
            <XAxis dataKey="epoca" stroke="#9099ac" />
            <YAxis stroke="#9099ac" />
            <Tooltip
              contentStyle={{
                background: "#171d29",
                border: "1px solid #394156",
                borderRadius: 8,
              }}
            />
            <Legend />
            <Line
              name="Gerador"
              dataKey="perda_g"
              stroke="#a294ff"
              strokeWidth={2.5}
              dot={{ r: 4 }}
              isAnimationActive={false}
            />
            <Line
              name="Discriminador"
              dataKey="perda_d"
              stroke="#65cdbb"
              strokeWidth={2.5}
              dot={{ r: 4 }}
              isAnimationActive={false}
            />
          </LineChart>
        )}
      </ResponsiveContainer>
      <div className="axis-label">Época concluída</div>
    </div>
  );
}
function EpochImage({
  run,
  epoch,
  classe,
}: {
  run: string;
  epoch: number;
  classe: number;
}) {
  const { data, error, loading } = useApi<{ image: string; origem: string }>(
    `/api/evolution?run=${encodeURIComponent(run)}&epoch=${epoch}&class=${classe}`,
  );
  return (
    <>
      <Load error={error} loading={loading} />
      {data && (
        <>
          <img
            className="generated-strip"
            src={data.image}
            alt={`${classes[classe]}, três ruídos fixos na época ${epoch}`}
          />
          <p className="provenance">{data.origem}</p>
        </>
      )}
    </>
  );
}
function Evolution({
  run,
  epoch,
  setEpoch,
}: {
  run: Run;
  epoch: number;
  setEpoch: (n: number) => void;
}) {
  const [classe, setClasse] = useState(0);
  const moments =
    run.epocas.length < 3
      ? run.epocas
      : [
          run.epocas[0],
          run.epocas[Math.floor(run.epocas.length / 2)],
          run.epocas.at(-1)!,
        ];
  const row = run.historico.find((h) => h.epoca === epoch);
  return (
    <>
      <div className="grid-cards">
        <Metric
          label="Épocas registradas"
          value={run.historico.length}
          detail="Passagens concluídas no histórico"
        />
        <Metric
          label="Imagens de treino"
          value={fmt(run.config.imagens_treino)}
          detail="Conforme configuração da execução"
        />
        <Metric
          label="Categorias"
          value="10"
          detail="Condição compartilhada pelas redes"
        />
        <Metric
          label="Última perda do gerador"
          value={fmt(run.historico.at(-1)?.perda_g, 4)}
          detail="Não representa acurácia"
        />
      </div>
      <div className="section-title">
        <h2>
          <span className="dot" /> Explorador temporal
        </h2>
        <span className="subtle">MESMO RUÍDO · MESMA CATEGORIA</span>
      </div>
      <section className="card">
        <div className="control-row">
          <ClassSelect value={classe} onChange={setClasse} />
          <div className="epoch-number">
            <span>ÉPOCA SELECIONADA</span>
            <strong>
              {String(epoch).padStart(2, "0")}{" "}
              <small>/ {String(run.epocas.at(-1) ?? 0).padStart(2, "0")}</small>
            </strong>
          </div>
        </div>
        {run.epocas.length ? (
          <>
            <label className="slider-label" htmlFor="timeline">
              Percorrer as épocas
            </label>
            <input
              id="timeline"
              aria-label="Época da evolução"
              className="timeline"
              type="range"
              min={0}
              max={Math.max(0, run.epocas.length - 1)}
              step={1}
              value={Math.max(0, run.epocas.indexOf(epoch))}
              onChange={(e) => setEpoch(run.epocas[+e.target.value])}
            />
            <div className="ticks">
              {(run.epocas.length > 10 ? moments : run.epocas).map((e) => (
                <button
                  key={e}
                  className={e === epoch ? "selected" : ""}
                  onClick={() => setEpoch(e)}
                >
                  {e === 0 ? "Antes do treino" : `Época ${e}`}
                </button>
              ))}
            </div>
            <div className="evolution-detail">
              <div className="image-stage">
                <EpochImage run={run.nome} epoch={epoch} classe={classe} />
              </div>
              <div className="epoch-stats">
                <span className="eyebrow">LEITURA DESTA ÉPOCA</span>
                <Metric label="Perda do gerador" value={fmt(row?.perda_g, 4)} />
                <Metric
                  label="Perda do discriminador"
                  value={fmt(row?.perda_d, 4)}
                />
                <Metric
                  label="Duração"
                  value={
                    row?.segundos != null
                      ? `${fmt(row.segundos, 2)} s`
                      : "Sem treino registrado"
                  }
                />
              </div>
            </div>
          </>
        ) : (
          <Empty>Não há épocas exportadas para explorar.</Empty>
        )}
      </section>
      <div className="section-title">
        <h2>Compare os momentos</h2>
        <span className="subtle">{classes[classe]}</span>
      </div>
      <div className="comparison-grid">
        {moments.map((e, i) => (
          <article className="card moment" key={e}>
            <div className="moment-head">
              <span>
                {i === 0
                  ? "INÍCIO"
                  : i === moments.length - 1
                    ? "ÚLTIMO REGISTRO"
                    : "INTERMEDIÁRIO"}
              </span>
              <strong>Época {e}</strong>
            </div>
            <EpochImage run={run.nome} epoch={e} classe={classe} />
          </article>
        ))}
      </div>
      <Note>
        Observe contornos, variedade e coerência com a classe. Entradas fixas
        permitem comparar a mesma amostra ao longo do aprendizado; não garantem
        uma melhora a cada época.
      </Note>
    </>
  );
}
function Dataset() {
  const [classe, setClasse] = useState(0);
  const { data, error, loading } = useApi<{
    image: string;
    origem: string;
    contagens: number[];
    treino_oficial: number;
  }>(`/api/dataset?classe=${classe}`);
  return (
    <>
      <div className="grid-cards">
        <Metric label="Categorias" value="10" />
        <Metric label="Treino oficial" value="60.000" />
        <Metric label="Teste oficial" value="10.000" />
        <Metric
          label="Resolução"
          value="28 × 28"
          detail="1 canal · tons de cinza"
        />
      </div>
      <div className="dataset-layout">
        <section className="card">
          <div className="section-title">
            <h2>Exemplos reais</h2>
            <span className="badge teal">FASHION-MNIST</span>
          </div>
          <ClassSelect value={classe} onChange={setClasse} />
          <Load error={error} loading={loading} />
          {data && (
            <>
              <img
                className="dataset-images"
                src={data.image}
                alt={`16 exemplos reais de ${classes[classe]}`}
              />
              <p className="provenance">{data.origem}</p>
            </>
          )}
        </section>
        <aside className="card">
          <h2>As dez categorias</h2>
          <div className="class-list">
            {classes.map((c, i) => (
              <button
                key={c}
                onClick={() => setClasse(i)}
                className={i === classe ? "active" : ""}
              >
                <span className="class-id">{String(i).padStart(2, "0")}</span>
                <span>{c}</span>
                <small>{data ? fmt(data.contagens[i]) : "—"}</small>
              </button>
            ))}
          </div>
          <Note>
            Os notebooks reservam 10.000 das 60.000 imagens de treino para
            validação. O treinamento completo usa 50.000; o teste oficial
            permanece separado.
          </Note>
        </aside>
      </div>
    </>
  );
}
function Architecture() {
  return (
    <>
      <div className="card intro-card">
        <span className="badge">cgan_conv_v1</span>
        <h2>A classe participa das duas redes.</h2>
        <p>
          O condicionamento é uma entrada do modelo. Não é uma classificação ou
          filtragem aplicada depois que a imagem está pronta.
        </p>
      </div>
      <div className="architecture-grid">
        {[
          {
            name: "Gerador",
            accent: "violet",
            input: "Ruído z + categoria",
            desc: "100 números aleatórios + embedding de 10 valores",
            layers: [
              "Concatenação → 110 × 1 × 1",
              "Conv. transposta → 128 × 7 × 7",
              "BatchNorm + ReLU",
              "Conv. transposta → 64 × 14 × 14",
              "BatchNorm + ReLU",
              "Conv. transposta + Tanh → 1 × 28 × 28",
            ],
            output: "Imagem gerada",
            note: "A classe se transforma em um vetor aprendido, que acompanha o ruído desde a primeira camada.",
          },
          {
            name: "Discriminador",
            accent: "teal",
            input: "Imagem + categoria",
            desc: "Imagem 28 × 28 + embedding convertido em mapa 28 × 28",
            layers: [
              "Concatenação → 2 × 28 × 28",
              "Convolução + LeakyReLU → 64 × 14 × 14",
              "Convolução → 128 × 7 × 7",
              "BatchNorm + LeakyReLU",
              "Convolução → 1 × 1 × 1",
            ],
            output: "Logit real / gerada",
            note: "BCEWithLogitsLoss aplica a transformação apropriada no cálculo da perda. A saída bruta não é uma porcentagem.",
          },
        ].map((net) => (
          <section className={"card network " + net.accent} key={net.name}>
            <h2>
              <Network size={20} />
              {net.name}
            </h2>
            <div className="node condition">
              <strong>{net.input}</strong>
              <small>{net.desc}</small>
            </div>
            <div className="flow-line" />
            {net.layers.map((l, i) => (
              <React.Fragment key={l}>
                <div className="node">
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {l}
                </div>
                <div className="flow-line" />
              </React.Fragment>
            ))}
            <div className="node output">{net.output}</div>
            <p>{net.note}</p>
          </section>
        ))}
      </div>
      <div className="card">
        <h2>O ciclo adversarial</h2>
        <div className="process">
          {[
            "Dados reais + classe",
            "D distingue reais e geradas",
            "G recebe o sinal de erro",
            "Atualizações alternadas",
          ].map((x, i) => (
            <React.Fragment key={x}>
              <div>
                <small>0{i + 1}</small>
                <strong>{x}</strong>
              </div>
              {i < 3 && <ChevronRight size={20} />}
            </React.Fragment>
          ))}
        </div>
        <Note>
          A interface não executa esse ciclo. Os notebooks treinam, exportam os
          artefatos e salvam o gerador; aqui, apenas carregamos os resultados
          para análise e inferência.
        </Note>
      </div>
    </>
  );
}
function Training({
  run,
  onlyMetrics = false,
}: {
  run: Run;
  onlyMetrics?: boolean;
}) {
  return (
    <>
      {!onlyMetrics && (
        <>
          <div className="grid-cards">
            <Metric
              label="Imagens de treino"
              value={fmt(run.config.imagens_treino)}
            />
            <Metric label="Batch size" value={fmt(run.config.batch_size)} />
            <Metric
              label="Dimensão latente"
              value={
                run.config.arquitetura === "cgan_conv_v1"
                  ? "100"
                  : "Não informada"
              }
            />
            <Metric
              label="Data da execução"
              value={String(
                run.config.data ??
                  run.config.ultima_execucao ??
                  "Não registrada",
              )}
            />
          </div>
          <div className="card">
            <div className="section-title">
              <h2>Configuração da execução</h2>
              <span className="badge">{run.nome}</span>
            </div>
            {Object.keys(run.config).length ? (
              <dl className="config-grid">
                {Object.entries(run.config).map(([key, v]) => (
                  <div key={key}>
                    <dt>{key.replaceAll("_", " ")}</dt>
                    <dd>{String(v)}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <Empty>Não há configuração disponível.</Empty>
            )}
          </div>
        </>
      )}
      <Note>
        As perdas em GANs não representam acurácia. Oscilações são esperadas
        durante o treinamento. Leia os gráficos junto aos painéis visuais.
      </Note>
      <div className="chart-grid">
        <section className="card">
          <h2>Perdas das redes</h2>
          <p>Médias registradas por época</p>
          <Chart history={run.historico} />
        </section>
        <section className="card">
          <h2>Tempo por época</h2>
          <p>Duração do laço de treinamento, em segundos</p>
          <Chart history={run.historico} time />
        </section>
      </div>
      <section className="card">
        <h2>Registro de treinamento</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Época</th>
                <th>Perda G</th>
                <th>Perda D</th>
                <th>Duração</th>
              </tr>
            </thead>
            <tbody>
              {run.historico.map((h) => (
                <tr key={h.epoca}>
                  <td>{h.epoca}</td>
                  <td>{fmt(h.perda_g, 5)}</td>
                  <td>{fmt(h.perda_d, 5)}</td>
                  <td>
                    {h.segundos != null ? `${fmt(h.segundos, 2)} s` : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!run.historico.length && (
            <Empty>Histórico CSV ainda não disponível.</Empty>
          )}
        </div>
      </section>
    </>
  );
}
type Generation = {
  image: string | null;
  classes: { classe: number; nome: string; image: string }[];
  run: string;
  epoch: number;
  classe: number;
  seed: number;
  count: number;
  checkpoint: string;
  metadata: Record<string, unknown>;
};
function Generator({
  run,
  epoch,
  setEpoch,
  compare = false,
}: {
  run: Run;
  epoch: number;
  setEpoch: (n: number) => void;
  compare?: boolean;
}) {
  const [classe, setClasse] = useState(0),
    [seed, setSeed] = useState("123"),
    [count, setCount] = useState(compare ? 3 : 16),
    [result, setResult] = useState<Generation | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const controller = useRef<AbortController | null>(null);
  useEffect(() => {
    controller.current?.abort();
    setBusy(false);
    setResult(null);
    setError("");
  }, [run.nome, compare]);
  useEffect(() => () => controller.current?.abort(), []);
  async function generate() {
    controller.current?.abort();
    const current = new AbortController();
    controller.current = current;
    setBusy(true);
    setError("");
    try {
      if (!/^\d+$/.test(seed) || +seed > 4294967295)
        throw Error("Informe uma semente inteira de 0 a 4294967295.");
      const r = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: current.signal,
        body: JSON.stringify({
          run: run.nome,
          epoch,
          class: classe,
          seed: +seed,
          count,
          compare,
        }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      if (!current.signal.aborted) setResult(d);
    } catch (e) {
      if (!current.signal.aborted) setError((e as Error).message);
    } finally {
      if (!current.signal.aborted) setBusy(false);
    }
  }
  return (
    <>
      <div className="generation-layout">
        <section className="card controls">
          <span className="eyebrow">CONFIGURE O EXPERIMENTO</span>
          <h2>{compare ? "Comparar categorias" : "Gerar uma amostra"}</h2>
          <fieldset disabled={busy}>
            {!compare && <ClassSelect value={classe} onChange={setClasse} />}
            <label className="field">
              Checkpoint
              <select value={epoch} onChange={(e) => setEpoch(+e.target.value)}>
                {run.checkpoints.map((c) => (
                  <option key={c.epoca} value={c.epoca}>
                    Época {c.epoca}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              Semente
              <input
                aria-label="Semente"
                type="number"
                min={0}
                max={4294967295}
                value={seed}
                onChange={(e) => setSeed(e.target.value)}
              />
              <small>Repita a semente para repetir o ruído.</small>
            </label>
            <label className="field">
              {compare ? "Imagens por categoria" : "Quantidade de imagens"}
              <select value={count} onChange={(e) => setCount(+e.target.value)}>
                {(compare ? [1, 2, 3, 4] : [1, 4, 9, 16, 25, 36, 64]).map(
                  (n) => (
                    <option key={n}>{n}</option>
                  ),
                )}
              </select>
            </label>
          </fieldset>
          <button
            className="primary"
            disabled={busy || !run.checkpoints.some((c) => c.epoca === epoch)}
            onClick={generate}
          >
            {busy ? (
              <RotateCw size={17} className="spin" />
            ) : (
              <WandSparkles size={17} />
            )}{" "}
            {busy ? "Gerando…" : compare ? "Comparar classes" : "Gerar imagens"}
          </button>
          {error && <Note kind="error">{error}</Note>}
          <p className="provenance">
            Somente inferência em CPU. Nenhum treinamento é iniciado.
          </p>
        </section>
        <section className="card result">
          <div className="section-title">
            <h2>
              {result ? "Resultado da geração" : "Seu experimento começa aqui"}
            </h2>
            <span className="badge teal">
              {compare ? "10 CATEGORIAS" : "CONDICIONAL"}
            </span>
          </div>
          {result ? (
            <>
              <div className="result-meta">
                <span>
                  Época <b>{result.epoch}</b>
                </span>
                <span>
                  Seed <b>{result.seed}</b>
                </span>
                <span>
                  {result.count} {compare ? "por classe" : "imagens"}
                </span>
              </div>
              {result.image ? (
                <>
                  <h3>{classes[result.classe]}</h3>
                  <img
                    className="result-image"
                    src={result.image}
                    alt={`Imagens da categoria solicitada ${classes[result.classe]}`}
                  />
                  <a
                    className="secondary download"
                    href={result.image}
                    download={`cgan-${result.run}-e${result.epoch}-classe${result.classe}-seed${result.seed}.png`}
                  >
                    <Download size={16} /> Baixar grade PNG
                  </a>
                </>
              ) : (
                <div className="class-comparison">
                  {result.classes.map((c) => (
                    <div key={c.classe}>
                      <h3>
                        <span>{String(c.classe).padStart(2, "0")}</span>
                        {c.nome}
                      </h3>
                      <img
                        src={c.image}
                        alt={`Categoria solicitada: ${c.nome}`}
                      />
                    </div>
                  ))}
                </div>
              )}
              <p className="provenance">
                Execução: {result.run} · Modelo: {result.checkpoint}
              </p>
              {!!result.metadata.teste_rapido && (
                <Note kind="warning">
                  Checkpoint de teste curto. Estas imagens verificam o
                  funcionamento do código; não demonstram qualidade aprendida.
                </Note>
              )}
            </>
          ) : (
            <div className="generation-placeholder">
              <div className="noise-icon">
                <WandSparkles size={32} />
              </div>
              <h3>
                {compare
                  ? "Isole o efeito da condição."
                  : "Escolha uma classe e uma semente."}
              </h3>
              <p>
                {compare
                  ? "O mesmo ruído será usado nas dez categorias."
                  : "O gerador combina números aleatórios com a categoria escolhida."}
              </p>
              <div className="mini-flow">
                <span>Ruído</span>
                <b>+</b>
                <span>Classe</span>
                <ChevronRight size={16} />
                <span>Imagem</span>
              </div>
            </div>
          )}
        </section>
      </div>
      <Note>
        Classe solicitada não é classe garantida. Um modelo pouco treinado pode
        produzir texturas ou formas ambíguas; observe as saídas antes de
        interpretar o resultado.
      </Note>
    </>
  );
}
function Results({ run, page }: { run: Run; page: string }) {
  const panels =
    page === "painel" && run.paineis.length >= 3
      ? [
          run.paineis[0],
          run.paineis[Math.floor(run.paineis.length / 2)],
          run.paineis.at(-1)!,
        ]
      : run.paineis;
  return (
    <>
      {page === "checkpoints" ? (
        <section className="card">
          <h2>Versões disponíveis do gerador</h2>
          <p>
            Arquivos lidos diretamente da execução. A data abaixo é a
            modificação do arquivo, não uma data presumida de treinamento.
          </p>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Época</th>
                  <th>Arquivo</th>
                  <th>Tamanho</th>
                  <th>Modificado em</th>
                </tr>
              </thead>
              <tbody>
                {run.checkpoints.map((c) => (
                  <tr key={c.epoca}>
                    <td>
                      <span className="badge">{c.epoca}</span>
                    </td>
                    <td>
                      <code>{c.arquivo}</code>
                    </td>
                    <td>{(c.bytes / 1048576).toFixed(1)} MB</td>
                    <td>{new Date(c.modificado).toLocaleString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!run.checkpoints.length && (
            <Empty>
              Transfira os checkpoints exportados pelo notebook para esta
              execução.
            </Empty>
          )}
          <Note>
            Os checkpoints da versão incondicional não são compatíveis com esta
            arquitetura. O arquivo ultimo.pt guarda o estado de retomada; os
            arquivos gerador guardam as versões utilizadas aqui.
          </Note>
        </section>
      ) : (
        <>
          <div className="grid-cards">
            <Metric
              label="Última época"
              value={run.historico.at(-1)?.epoca ?? "Não informada"}
            />
            <Metric
              label="Tempo acumulado registrado"
              value={run.historico.some(h => h.segundos != null) ? `${fmt(
                run.historico.reduce((a, h) => a + (h.segundos ?? 0), 0),
                2,
              )} s` : "Não registrado"}
            />
            <Metric label="Painéis disponíveis" value={run.paineis.length} />
            <Metric
              label="Checkpoint por época"
              value={run.checkpoints.length}
            />
          </div>
          <Note>
            Linhas = categorias. Colunas = ruídos fixos. Todos os painéis abaixo
            pertencem a {run.nome}. A seleção mostra{" "}
            {page === "painel"
              ? "início, meio e último registro disponível"
              : "todos os arquivos encontrados"}
            .
          </Note>
          <div className="panel-grid">
            {panels.map((p) => (
              <section className="card" key={p.epoca}>
                <div className="section-title">
                  <h2>Época {p.epoca}</h2>
                  <a
                    className="icon-link"
                    href={p.url}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Ampliar painel da época ${p.epoca}`}
                  >
                    <ArrowUpRight size={18} />
                  </a>
                </div>
                <img
                  className="exported-panel"
                  src={p.url}
                  alt={`Painel exportado da época ${p.epoca}`}
                />
                <small>{p.arquivo}</small>
              </section>
            ))}
          </div>
          {!panels.length && (
            <Empty>
              Os notebooks ainda não exportaram painéis nesta execução.
            </Empty>
          )}
        </>
      )}
    </>
  );
}
function Reader({
  docId,
  setDocId,
  onSections,
}: {
  docId: string;
  setDocId: (id: string) => void;
  onSections: (s: Section[]) => void;
}) {
  const catalog = useApi<{
    documents: { id: string; nome: string; formato: string }[];
  }>("/api/docs");
  const { data, error, loading } = useApi<Doc>(
    `/api/document?id=${encodeURIComponent(docId)}`,
  );
  useEffect(() => {
    onSections(data?.secoes ?? []);
    if (data && location.hash)
      setTimeout(
        () =>
          document
            .getElementById(decodeURIComponent(location.hash.slice(1)))
            ?.scrollIntoView(),
        100,
      );
  }, [data]);
  return (
    <>
      <div className="reader-toolbar">
        <label className="field">
          Documento
          <select value={docId} onChange={(e) => setDocId(e.target.value)}>
            {catalog.data?.documents.map((d) => (
              <option key={d.id} value={d.id}>
                {d.id}
              </option>
            ))}
          </select>
        </label>
        <a
          className="secondary"
          href={`/api/document?id=${encodeURIComponent(docId)}&download=1`}
        >
          <Download size={16} /> Fonte original
        </a>
      </div>
      <Load error={error || catalog.error} loading={loading} />
      {data && (
        <>
          <div className="document-badge">
            <span className="badge">{data.formato.toUpperCase()}</span>
            <span>{data.secoes.length} seções · conteúdo do repositório</span>
          </div>
          {data.nota && <Note>{data.nota}</Note>}
          <article
            className="card prose"
            dangerouslySetInnerHTML={{ __html: data.html }}
          />
        </>
      )}
    </>
  );
}
function App() {
  const params = new URLSearchParams(location.search);
  const [page, setPage] = useState(
      pageNames[params.get("page") ?? ""] ? params.get("page")! : "evolucao",
    ),
    [docId, setDocId] = useState(
      params.get("doc") ?? "docs/apostila_educativa.tex",
    ),
    [sections, setSections] = useState<Section[]>([]),
    [runName, setRunName] = useState(""),
    [chosenEpoch, setEpoch] = useState<number | null>(null),
    [menu, setMenu] = useState(false),
    [search, setSearch] = useState(""),
    [query, setQuery] = useState(""),
    [refresh, setRefresh] = useState(0);
  const { data, error, loading } = useApi<{ runs: Run[]; classes: string[] }>(
    `/api/runs?refresh=${refresh}`,
  );
  const results = useApi<{
    results: { id: string; trecho: string; ancora: string }[];
  }>(query.length >= 2 ? `/api/search?q=${encodeURIComponent(query)}` : null);
  const runs = data?.runs ?? [];
  const run = runs.find((r) => r.nome === runName)
    ?? runs.find((r) => r.nome === "noturna_lote64" && r.checkpoints.length)
    ?? runs.find((r) => r.checkpoints.length && r.config.teste_rapido === false)
    ?? runs[0];
  const epochs = page === "gerador" || page === "comparacao"
    ? (run?.checkpoints ?? []).map((c) => c.epoca)
    : (run?.epocas ?? []);
  const epoch = chosenEpoch !== null && epochs.includes(chosenEpoch)
    ? chosenEpoch
    : epochs.reduce((latest, n) => Math.max(latest, n), 0);
  useEffect(() => {
    const t = setTimeout(() => setQuery(search), 250);
    return () => clearTimeout(t);
  }, [search]);
  useEffect(() => {
    const pop = () => {
      const q = new URLSearchParams(location.search);
      setPage(pageNames[q.get("page") ?? ""] ? q.get("page")! : "evolucao");
      setDocId(q.get("doc") ?? "docs/apostila_educativa.tex");
    };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  function nav(next: string, id?: string, anchor?: string) {
    setPage(next);
    if (id) setDocId(id);
    setMenu(false);
    setSearch("");
    setQuery("");
    history.pushState(
      {},
      "",
      `/?page=${next}${next === "apostila" ? `&doc=${encodeURIComponent(id ?? docId)}` : ""}${anchor ? "#" + anchor : ""}`,
    );
    window.scrollTo({ top: 0 });
  }
  const category =
    groups.find((g) => g.items.some((i) => i[0] === page))?.label ?? "";
  return (
    <div className="app-shell">
      <aside className={"sidebar " + (menu ? "open" : "")}>
        <a
          className="brand"
          href="/?page=evolucao"
          onClick={(e) => {
            e.preventDefault();
            nav("evolucao");
          }}
        >
          <div className="brand-mark">
            <Layers3 size={23} />
          </div>
          <div>
            <strong>
              cGAN<span>lab</span>
            </strong>
            <small>FASHION-MNIST</small>
          </div>
        </a>
        <button
          className="mobile-close"
          onClick={() => setMenu(false)}
          aria-label="Fechar navegação"
        >
          <X />
        </button>
        <div className="workspace">
          <span className="status-dot" /> Laboratório local{" "}
          <span className="workspace-tag">v1.0</span>
        </div>
        <nav aria-label="Navegação principal">
          {groups.map((g) => (
            <div className="nav-group" key={g.label}>
              <span className="nav-label">{g.label}</span>
              {g.items.map(([id, label, Icon]) => (
                <React.Fragment key={id}>
                  <button
                    className={"nav-item " + (page === id ? "active" : "")}
                    onClick={() => nav(id)}
                  >
                    <Icon size={17} />
                    <span>{label}</span>
                    {page === id && <span className="nav-active-dot" />}
                  </button>
                  {id === "apostila" && page === "apostila" && (
                    <div className="toc">
                      {sections.map((s) => (
                        <a
                          key={s.id}
                          style={{ paddingLeft: 10 + (s.nivel - 1) * 8 }}
                          href={"#" + s.id}
                          onClick={() => setMenu(false)}
                        >
                          {s.titulo}
                        </a>
                      ))}
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>
          ))}
        </nav>
        <div className="sidebar-footer">
          <FlaskConical size={19} />
          <div>
            <b>Aprenda. Observe. Experimente.</b>
            <small>Projeto acadêmico · UTFPR</small>
          </div>
        </div>
      </aside>
      {menu && (
        <button
          className="sidebar-overlay"
          onClick={() => setMenu(false)}
          aria-label="Fechar menu"
        />
      )}
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="mobile-toggle"
              onClick={() => setMenu(true)}
              aria-label="Abrir navegação"
            >
              <Menu size={21} />
            </button>
            <span>{category.toLowerCase()}</span>
            <ChevronRight size={14} />
            <strong>{pageNames[page]}</strong>
          </div>
          <div className="search-wrap">
            <Search size={16} />
            <input
              aria-label="Pesquisar na documentação"
              placeholder="Pesquisar na documentação…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                onClick={() => setSearch("")}
                aria-label="Limpar pesquisa"
              >
                <X size={15} />
              </button>
            )}
            {search.length >= 2 && (
              <div className="search-results">
                <small>RESULTADOS NA DOCUMENTAÇÃO</small>
                <Load error={results.error} loading={results.loading} />
                {results.data?.results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => nav("apostila", r.id, r.ancora)}
                  >
                    <b>{r.id}</b>
                    <span>{r.trecho}</span>
                    <ArrowUpRight size={14} />
                  </button>
                ))}
                {results.data?.results.length === 0 && (
                  <p>Nenhum documento encontrado.</p>
                )}
              </div>
            )}
          </div>
          <div className="local-chip">
            <span className="status-dot" /> LOCAL
          </div>
        </header>
        <main>
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <FlaskConical size={14} /> MINI LABORATÓRIO DE GANs CONDICIONAIS
              </div>
              <h1>{titles[page][0]}</h1>
              <p>{titles[page][1]}</p>
            </div>
            <a
              className="help-link"
              href="/?page=apostila&doc=conteudo%2Fguia.md"
            >
              <CircleHelp size={18} /> Guia do laboratório{" "}
              <ArrowUpRight size={14} />
            </a>
          </div>
          {!["apostila", "dataset", "arquitetura"].includes(page) && (
            <div className="run-bar">
              <label>
                <span className="run-icon">
                  <Layers3 size={18} />
                </span>
                <span className="run-select">
                  <small>EXECUÇÃO ATIVA</small>
                  <select
                    aria-label="Execução ativa"
                    value={run?.nome ?? ""}
                    onChange={(e) => {
                      setRunName(e.target.value);
                      setEpoch(null);
                    }}
                  >
                    {data?.runs.map((r) => (
                      <option value={r.nome} key={r.nome}>
                        {r.nome}
                      </option>
                    ))}
                  </select>
                </span>
              </label>
              <div className="run-status">
                {run && (
                  <span
                    className={
                      "badge " + (run.config.teste_rapido ? "amber" : "teal")
                    }
                  >
                    {run.config.teste_rapido
                      ? "TESTE CURTO"
                      : run.config.teste_rapido === false
                        ? "TREINO COMPLETO"
                        : "MODO NÃO INFORMADO"}
                  </span>
                )}
                <button
                  className="icon-button"
                  aria-label="Atualizar artefatos"
                  onClick={() => {
                    setEpoch(null);
                    setRefresh((n) => n + 1);
                  }}
                >
                  <RotateCw size={16} />
                </button>
              </div>
            </div>
          )}
          {run &&
            !!run.config.teste_rapido &&
            !["apostila", "dataset", "arquitetura"].includes(page) && (
              <div className="test-notice">
                <Info size={15} />
                <span>
                  Esta execução usa{" "}
                  <b>{fmt(run.config.imagens_treino)} imagens</b> para verificar
                  o código. Não é uma evidência de qualidade aprendida.
                </span>
              </div>
            )}
          <Load error={error} loading={loading} />
          {run?.avisos.map((a) => (
            <Note key={a} kind="warning">
              {a}
            </Note>
          ))}
          {page === "apostila" ? (
            <Reader
              docId={docId}
              setDocId={(id) => nav("apostila", id)}
              onSections={setSections}
            />
          ) : page === "dataset" ? (
            <Dataset />
          ) : page === "arquitetura" ? (
            <Architecture />
          ) : !run && !loading ? (
            <Empty>
              Execute os notebooks ou transfira as pastas de artefatos e
              checkpoints condicionais. A apostila, os dados e a arquitetura
              continuam acessíveis.
            </Empty>
          ) : (
            run && (
              <>
                {page === "evolucao" && (
                  <Evolution run={run} epoch={epoch} setEpoch={setEpoch} />
                )}{" "}
                {(page === "treinamento" || page === "metricas") && (
                  <Training run={run} onlyMetrics={page === "metricas"} />
                )}{" "}
                {(page === "gerador" || page === "comparacao") && (
                  <Generator
                    key={page}
                    run={run}
                    epoch={epoch}
                    setEpoch={setEpoch}
                    compare={page === "comparacao"}
                  />
                )}{" "}
                {["painel", "galeria", "checkpoints"].includes(page) && (
                  <Results run={run} page={page} />
                )}
              </>
            )
          )}
          <footer className="content-footer">
            <span>cGAN Lab · Ciência de Dados e IA</span>
            <span>
              <Cpu size={13} /> Artefatos locais · Inferência em CPU
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
