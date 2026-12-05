const STORAGE_TURNOS_KEY = "monitor_99_turnos_v23";
const STORAGE_CONFIG_KEY = "monitor_99_config_v23";

const PACOTES_99 = {
  DIA_1: {
    id: "DIA_1",
    nome: "Pacote 1 dia ilimitado",
    preco: 49.99,
    tipo: "TEMPO",
    diasValidade: 1,
    limiteGanho: Infinity
  },
  DIA_3: {
    id: "DIA_3",
    nome: "Pacote 3 dias ilimitado",
    preco: 135.99,
    tipo: "TEMPO",
    diasValidade: 3,
    limiteGanho: Infinity
  },
  GANHO_150: {
    id: "GANHO_150",
    nome: "Pacote ganhos R$ 150",
    preco: 28.99,
    tipo: "GANHO",
    diasValidade: 180,
    limiteGanho: 150
  },
  GANHO_600: {
    id: "GANHO_600",
    nome: "Pacote ganhos R$ 600",
    preco: 93.99,
    tipo: "GANHO",
    diasValidade: 180,
    limiteGanho: 600
  }
};

const CONFIG_PADRAO = {
  metaValor: 300,
  metaHoras: 6,
  consumoKmL: 10.5,
  precoCombustivel: 6.19,
  abastecimentoPadraoDia: null,
  limiteKmDia: null,
  horaCidade: null,
  pacoteEscolhido: "DIA_1"
};

const DADOS_EXEMPLO = [
  { id: 1, data: "2026-12-02", horaInicio: "07:00", horaFim: "14:00", horario: "07:00 às 14:00", km: 140, faturamentoBruto: 430.00, combustivelTurno: null },
  { id: 2, data: "2026-12-03", horaInicio: "14:00", horaFim: "21:00", horario: "14:00 às 21:00", km: 150, faturamentoBruto: 445.00, combustivelTurno: null },
  { id: 3, data: "2026-12-04", horaInicio: "14:00", horaFim: "20:00", horario: "14:00 às 20:00", km: 115, faturamentoBruto: 310.00, combustivelTurno: null }
];

function carregarConfig() {
  try {
    const salvo = localStorage.getItem(STORAGE_CONFIG_KEY);
    return salvo ? { ...CONFIG_PADRAO, ...JSON.parse(salvo) } : { ...CONFIG_PADRAO };
  } catch (e) {
    return { ...CONFIG_PADRAO };
  }
}

function salvarConfig() {
  localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
}

function carregarTurnos() {
  try {
    const salvo = localStorage.getItem(STORAGE_TURNOS_KEY);
    const parsed = salvo ? JSON.parse(salvo) : null;
    return Array.isArray(parsed) ? parsed : [...DADOS_EXEMPLO];
  } catch (e) {
    return [...DADOS_EXEMPLO];
  }
}

function salvarTurnos() {
  localStorage.setItem(STORAGE_TURNOS_KEY, JSON.stringify(turnos));
}

let config = carregarConfig();
let turnos = carregarTurnos();

const formTurno = document.getElementById("form-turno");
const tabelaCorpo = document.getElementById("tabela-corpo");
const btnExemplo = document.getElementById("btn-exemplo");
const btnLimpar = document.getElementById("btn-limpar");
const btnSalvarConfig = document.getElementById("btn-salvar-config");
const btnExportar = document.getElementById("btn-exportar");
const btnImportar = document.getElementById("btn-importar");
const inputImportarJson = document.getElementById("input-importar-json");
const msgBackup = document.getElementById("msg-backup");
const msgTurno = document.getElementById("msg-turno");
const selectHoraInicio = document.getElementById("hora-inicio");
const selectHoraFim = document.getElementById("hora-fim");

const campoData = document.getElementById("data");
if (campoData) {
  campoData.valueAsDate = new Date();
}

function popularSeletoresHorario() {
  if (!selectHoraInicio || !selectHoraFim) return;

  const opcoes = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const hh = String(h).padStart(2, "0");
      const mm = String(m).padStart(2, "0");
      const valor = `${hh}:${mm}`;
      opcoes.push(`<option value="${valor}">${valor}</option>`);
    }
  }

  selectHoraInicio.innerHTML = opcoes.join("");
  selectHoraFim.innerHTML = opcoes.join("");
  selectHoraInicio.value = "14:00";
  selectHoraFim.value = "22:00";
}

function exibirMensagemBackup(texto) {
  if (!msgBackup) return;
  msgBackup.textContent = texto;
  setTimeout(() => {
    if (msgBackup.textContent === texto) {
      msgBackup.textContent = "";
    }
  }, 4000);
}

function exibirMensagemTurno(texto) {
  if (!msgTurno) return;
  msgTurno.textContent = texto;
  setTimeout(() => {
    if (msgTurno.textContent === texto) {
      msgTurno.textContent = "";
    }
  }, 3500);
}

function preencherCamposConfig() {
  document.getElementById("cfg-meta-valor").value = config.metaValor;
  document.getElementById("cfg-meta-horas").value = config.metaHoras;
  document.getElementById("cfg-consumo").value = config.consumoKmL;
  document.getElementById("cfg-preco-comb").value = config.precoCombustivel;
  document.getElementById("cfg-abastecimento-padrao").value = config.abastecimentoPadraoDia ?? "";
  document.getElementById("cfg-limite-km").value = config.limiteKmDia ?? "";
  document.getElementById("cfg-hora-cidade").value = config.horaCidade ?? "";
  document.getElementById("cfg-pacote-escolhido").value = config.pacoteEscolhido;
}

function calcularHorasEntreSeletores(inicioStr, fimStr) {
  if (!inicioStr || !fimStr) return null;
  const [hIni, mIni] = inicioStr.split(":").map(Number);
  const [hFim, mFim] = fimStr.split(":").map(Number);

  if ([hIni, mIni, hFim, mFim].some((n) => Number.isNaN(n))) return null;

  const inicioMin = hIni * 60 + mIni;
  const fimMin = hFim * 60 + mFim;

  if (inicioMin === fimMin) return null;

  let diffMin = fimMin - inicioMin;
  if (diffMin < 0) {
    diffMin += 24 * 60;
  }

  return diffMin / 60;
}

function obterHorasTurno(turno) {
  if (turno.horaInicio && turno.horaFim) {
    const calc = calcularHorasEntreSeletores(turno.horaInicio, turno.horaFim);
    if (typeof calc === "number" && calc > 0) return calc;
  }
  if (typeof turno.horas === "number" && Number.isFinite(turno.horas) && turno.horas > 0) {
    return turno.horas;
  }
  return config.metaHoras > 0 ? config.metaHoras : 1;
}

function formatarHorarioExibicao(turno) {
  if (turno.horaInicio && turno.horaFim) {
    return `${turno.horaInicio} às ${turno.horaFim}`;
  }
  return turno.horario || "—";
}

function formatarMoeda(valor) {
  const convertido = Number(valor);
  const num = Number.isFinite(convertido) ? convertido : 0;
  return num.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function formatarHoras(horas) {
  const convertido = Number(horas);
  const num = Number.isFinite(convertido) ? convertido : 0;
  const arredondado = Math.round(num * 10) / 10;
  if (Number.isInteger(arredondado)) {
    return `${arredondado}h`;
  }
  return `${arredondado.toFixed(1).replace(".", ",")}h`;
}

function calcularCombustivelPorKm(km) {
  return (km / config.consumoKmL) * config.precoCombustivel;
}

function calcularCombustivelTurno(turno) {
  if (typeof turno.combustivelTurno === "number" && !Number.isNaN(turno.combustivelTurno) && turno.combustivelTurno >= 0) {
    return turno.combustivelTurno;
  }
  if (typeof config.abastecimentoPadraoDia === "number" && !Number.isNaN(config.abastecimentoPadraoDia) && config.abastecimentoPadraoDia >= 0) {
    return config.abastecimentoPadraoDia;
  }
  return calcularCombustivelPorKm(turno.km);
}

function calcularCustoPacote(pacoteId, volumeBrutoDiario) {
  const pacote = PACOTES_99[pacoteId] || PACOTES_99.DIA_1;

  if (pacote.tipo === "GANHO") {
    const qtd = Math.max(1, Math.ceil(volumeBrutoDiario / pacote.limiteGanho));
    const custoTotal = pacote.preco * qtd;
    return {
      pacote,
      qtd,
      custoDiario: custoTotal,
      custoCheio: custoTotal,
      descricaoQtd: `${qtd}x ${pacote.nome}`
    };
  }

  const custoDiario = pacote.preco / pacote.diasValidade;
  return {
    pacote,
    qtd: 1,
    custoDiario,
    custoCheio: pacote.preco,
    descricaoQtd: pacote.diasValidade > 1
      ? `${pacote.nome} (${formatarMoeda(custoDiario)}/dia)`
      : pacote.nome
  };
}

function analisarPacotesMatematicamente(volumeBrutoReferencia, pacoteEscolhidoId) {
  const escolhido = calcularCustoPacote(pacoteEscolhidoId, volumeBrutoReferencia);
  const ganho150 = calcularCustoPacote("GANHO_150", volumeBrutoReferencia);
  const ganho600 = calcularCustoPacote("GANHO_600", volumeBrutoReferencia);
  const dia1 = calcularCustoPacote("DIA_1", volumeBrutoReferencia);
  const dia3 = calcularCustoPacote("DIA_3", volumeBrutoReferencia);

  const candidatos = [ganho150, ganho600, dia1, dia3];
  const maisBarato = [...candidatos].sort((a, b) => a.custoDiario - b.custoDiario)[0];

  const diferencaDiaria = escolhido.custoDiario - maisBarato.custoDiario;
  const ehMelhorOpcao = diferencaDiaria <= 0.009;

  const ilimitadosVencemGanhos =
    dia1.custoDiario <= ganho150.custoDiario && dia1.custoDiario <= ganho600.custoDiario;

  let cenarioIdealTexto = "";
  let resumoMelhorOpcao = `${maisBarato.descricaoQtd} — ${formatarMoeda(maisBarato.custoDiario)}/dia`;
  let explicacao = "";

  if (ilimitadosVencemGanhos) {
    const economia3Dias = (dia1.custoCheio * 3) - dia3.custoCheio;
    resumoMelhorOpcao = `1 dia (${formatarMoeda(dia1.custoDiario)}/dia) ou 3 dias (${formatarMoeda(dia3.custoDiario)}/dia)`;
    cenarioIdealTexto = `Cenário ideal para o seu volume: se for rodar <strong>apenas 1 dia</strong>, escolha o <strong>Pacote 1 dia ilimitado (${formatarMoeda(dia1.custoCheio)}/dia)</strong>; se for rodar <strong>3 dias seguidos</strong>, escolha o <strong>Pacote 3 dias ilimitado (${formatarMoeda(dia3.custoCheio)} = ${formatarMoeda(dia3.custoDiario)}/dia, economizando ${formatarMoeda(economia3Dias)} nos 3 dias)</strong>.`;

    if (pacoteEscolhidoId === "DIA_3") {
      explicacao = `Para ${formatarMoeda(volumeBrutoReferencia)}/dia, o pacote de 3 dias dilui para ${formatarMoeda(dia3.custoDiario)}/dia. Só vale sobre o de 1 dia se você rodar os 3 dias seguidos.`;
    } else if (pacoteEscolhidoId === "DIA_1") {
      explicacao = `Para ${formatarMoeda(volumeBrutoReferencia)}/dia, o pacote de 1 dia custa ${formatarMoeda(dia1.custoDiario)}/dia. Se for rodar 3 dias seguidos, o de 3 dias cai para ${formatarMoeda(dia3.custoDiario)}/dia.`;
    } else {
      explicacao = `Para ${formatarMoeda(volumeBrutoReferencia)}/dia, sua escolha sai por ${formatarMoeda(escolhido.custoDiario)}/dia, acima dos ilimitados (${formatarMoeda(dia1.custoDiario)}/dia no 1 dia ou ${formatarMoeda(dia3.custoDiario)}/dia no 3 dias).`;
    }
  } else {
    cenarioIdealTexto = `Cenário ideal para o seu volume: <strong>${maisBarato.descricaoQtd}</strong> (${formatarMoeda(maisBarato.custoDiario)}/dia). Caso a meta suba além dos pacotes por ganho, use <strong>1 dia (${formatarMoeda(dia1.custoCheio)}/dia)</strong> se rodar só 1 dia ou <strong>3 dias (${formatarMoeda(dia3.custoDiario)}/dia)</strong> se rodar 3 dias seguidos.`;

    if (ehMelhorOpcao) {
      explicacao = `Matematicamente, esta é a opção mais econômica para cobrir um volume diário de ${formatarMoeda(volumeBrutoReferencia)}.`;
    } else {
      explicacao = `Para cobrir ${formatarMoeda(volumeBrutoReferencia)}/dia, sua escolha custa ${formatarMoeda(escolhido.custoDiario)}/dia (${escolhido.descricaoQtd}), enquanto ${maisBarato.descricaoQtd} sairia por ${formatarMoeda(maisBarato.custoDiario)}/dia — economia de ${formatarMoeda(diferencaDiaria)}/dia.`;
    }
  }

  return {
    escolhido,
    maisBarato,
    resumoMelhorOpcao,
    cenarioIdealTexto,
    diferencaDiaria,
    ehMelhorOpcao,
    ilimitadosVencemGanhos,
    explicacao
  };
}

function obterParametrosPlanejamento() {
  const custoCombustivelPorKm = config.precoCombustivel / config.consumoKmL;
  const temAbastecimentoPadrao = typeof config.abastecimentoPadraoDia === "number" && !Number.isNaN(config.abastecimentoPadraoDia) && config.abastecimentoPadraoDia >= 0;
  const temLimiteKm = typeof config.limiteKmDia === "number" && !Number.isNaN(config.limiteKmDia) && config.limiteKmDia > 0;
  const temHoraCidade = typeof config.horaCidade === "number" && !Number.isNaN(config.horaCidade) && config.horaCidade > 0;

  const combustivelPlanejadoDia = temAbastecimentoPadrao
    ? config.abastecimentoPadraoDia
    : (temLimiteKm ? calcularCombustivelPorKm(config.limiteKmDia) : 0);

  const custoPacoteEscolhido = calcularCustoPacote(
    config.pacoteEscolhido,
    config.metaValor + combustivelPlanejadoDia
  ).custoDiario;

  const baseNecessariaEscolhido = config.metaValor + custoPacoteEscolhido + combustivelPlanejadoDia;
  const analisePacote = analisarPacotesMatematicamente(baseNecessariaEscolhido, config.pacoteEscolhido);
  const baseNecessariaOtimo = config.metaValor + analisePacote.maisBarato.custoDiario + combustivelPlanejadoDia;

  const ritmoLiquidoHora = config.metaHoras > 0 ? config.metaValor / config.metaHoras : 0;
  const ritmoBaseHora = config.metaHoras > 0 ? baseNecessariaEscolhido / config.metaHoras : 0;

  const ritmoHoraReferencia = temHoraCidade ? config.horaCidade : ritmoBaseHora;
  const horasExtrasTaxa = ritmoHoraReferencia > 0 ? analisePacote.escolhido.custoDiario / ritmoHoraReferencia : 0;

  const rKmNecessarioLimite = temLimiteKm ? baseNecessariaEscolhido / config.limiteKmDia : null;
  const rKmReferencia = temLimiteKm ? rKmNecessarioLimite : custoCombustivelPorKm + 1.0;

  return {
    custoCombustivelPorKm,
    temAbastecimentoPadrao,
    temLimiteKm,
    temHoraCidade,
    combustivelPlanejadoDia,
    analisePacote,
    baseNecessariaEscolhido,
    baseNecessariaOtimo,
    ritmoLiquidoHora,
    ritmoBaseHora,
    ritmoHoraReferencia,
    horasExtrasTaxa,
    rKmNecessarioLimite,
    rKmReferencia
  };
}

function renderizarPlanejamento() {
  const p = obterParametrosPlanejamento();

  let classeAlerta = "alerta-ok";
  let textoAlerta = p.temLimiteKm
    ? `Com limite de ${config.limiteKmDia} km, você precisa girar ${formatarMoeda(p.baseNecessariaEscolhido)} brutos (mín. ${formatarMoeda(p.rKmNecessarioLimite)}/km) para sobrar ${formatarMoeda(config.metaValor)}.`
    : `Para sobrar ${formatarMoeda(config.metaValor)} em ${formatarHoras(config.metaHoras)}, você precisa cobrir ${formatarMoeda(p.baseNecessariaEscolhido)} (meta + pacote + combustível previsto).`;

  if (p.ritmoLiquidoHora > 70) {
    classeAlerta = "alerta-bad";
    textoAlerta = `Meta puxada: exige ${formatarMoeda(p.ritmoLiquidoHora)}/h líquido. Avalie ajustar horas ou meta.`;
  } else if (p.ritmoLiquidoHora > 45) {
    classeAlerta = "alerta-warn";
    textoAlerta = `Ritmo de ${formatarMoeda(p.ritmoLiquidoHora)}/h líquido dentro de ${formatarHoras(config.metaHoras)}.`;
  }

  const infoHoraCidade = p.temHoraCidade
    ? `<div><strong>Hora média na cidade:</strong> ${formatarMoeda(config.horaCidade)}/h (taxa equivale a ~+${formatarHoras(p.horasExtrasTaxa)})</div>`
    : `<div><strong>Tempo extra estimado da taxa:</strong> ~+${formatarHoras(p.horasExtrasTaxa)} no ritmo de ${formatarMoeda(p.ritmoHoraReferencia)}/h (opcional da cidade deixado em branco)</div>`;

  let infoCombustivel = "";
  if (p.temAbastecimentoPadrao) {
    infoCombustivel = `<div><strong>Abastecimento padrão do dia:</strong> ${formatarMoeda(config.abastecimentoPadraoDia)} (fixo no dia)</div>`;
  } else if (p.temLimiteKm) {
    infoCombustivel = `<div><strong>Combustível do limite (${config.limiteKmDia} km):</strong> ${formatarMoeda(p.combustivelPlanejadoDia)} (${formatarMoeda(p.custoCombustivelPorKm)}/km)</div>`;
  } else {
    infoCombustivel = `<div><strong>Custo do combustível por km:</strong> ${formatarMoeda(p.custoCombustivelPorKm)}/km (abastecimento padrão e limite de km deixados em branco)</div>`;
  }

  document.getElementById("box-meta").innerHTML = `
    <div class="insight-title">${p.temLimiteKm ? `Bruto Necessário (${config.limiteKmDia} km): ${formatarMoeda(p.baseNecessariaEscolhido)}` : `Base Mínima (Meta + Pacote): ${formatarMoeda(p.baseNecessariaEscolhido)}`}</div>
    <div><strong>Meta líquida desejada:</strong> ${formatarMoeda(config.metaValor)} em ${formatarHoras(config.metaHoras)}</div>
    <div><strong>Taxa diária do pacote:</strong> ${formatarMoeda(p.analisePacote.escolhido.custoDiario)} (${p.analisePacote.escolhido.descricaoQtd})</div>
    ${infoHoraCidade}
    ${infoCombustivel}
    ${p.temLimiteKm ? `<div><strong>Média mínima exigida no limite:</strong> ${formatarMoeda(p.rKmNecessarioLimite)}/km bruto</div>` : ""}
    ${!p.analisePacote.ehMelhorOpcao ? `<div><strong>Total diário com pacote mais barato:</strong> ${formatarMoeda(p.baseNecessariaOtimo)}</div>` : ""}
    <span class="alerta-tag ${classeAlerta}">${textoAlerta}</span>
  `;

  document.getElementById("box-pacote").innerHTML = `
    <div class="insight-title">Comparativo Matemático de Pacotes</div>
    <div><strong>Sua escolha:</strong> ${p.analisePacote.escolhido.descricaoQtd} — <strong>${formatarMoeda(p.analisePacote.escolhido.custoDiario)}/dia</strong></div>
    <div><strong>Cenário mais econômico:</strong> <strong>${p.analisePacote.resumoMelhorOpcao}</strong></div>
    <div style="margin-top: 6px;">${p.analisePacote.cenarioIdealTexto}</div>
    <div style="margin-top: 6px;">${p.analisePacote.explicacao}</div>
    <span class="alerta-tag ${p.analisePacote.ilimitadosVencemGanhos || p.analisePacote.ehMelhorOpcao ? "alerta-ok" : "alerta-warn"}">
      ${p.analisePacote.ilimitadosVencemGanhos
        ? "Disputa entre 1 dia (avulso) e 3 dias (seguidos)"
        : (p.analisePacote.ehMelhorOpcao ? "Escolha otimizada matematicamente" : `Diferença de +${formatarMoeda(p.analisePacote.diferencaDiaria)}/dia no custo da taxa`)}
    </span>
  `;

  const ritmoBrutoMeta = p.ritmoBaseHora;
  const valor15Min = ritmoBrutoMeta * 0.25;
  const valor30Min = ritmoBrutoMeta * 0.5;

  const textoLimiteConclusao = p.temLimiteKm
    ? `Como você definiu limite de <strong>${config.limiteKmDia} km/dia</strong>, o piso real para bater a meta dentro desse teto é <strong>${formatarMoeda(p.rKmNecessarioLimite)}/km bruto</strong>.`
    : `Como seu combustível custa <strong>${formatarMoeda(p.custoCombustivelPorKm)}/km</strong>, mire corridas com referência a partir de <strong>${formatarMoeda(p.rKmReferencia)}/km bruto</strong>.`;

  const textoHoraConclusao = p.temHoraCidade
    ? `Para gerar <strong>${formatarMoeda(p.baseNecessariaEscolhido)}</strong> brutos em <strong>${formatarHoras(config.metaHoras)}</strong>, o ritmo bruto exigido é de <strong>${formatarMoeda(ritmoBrutoMeta)}/h</strong> (na cidade, a hora média informada de <strong>${formatarMoeda(config.horaCidade)}/h</strong> faz a taxa pesar cerca de <strong>+${formatarHoras(p.horasExtrasTaxa)}</strong>).`
    : `Para gerar <strong>${formatarMoeda(p.baseNecessariaEscolhido)}</strong> brutos em <strong>${formatarHoras(config.metaHoras)}</strong>, o ritmo bruto exigido é de <strong>${formatarMoeda(ritmoBrutoMeta)}/h</strong> considerando o <strong>tempo total</strong> da corrida.`;

  document.getElementById("box-conclusao").innerHTML = `
    <div class="insight-title">Norte de Cabeça para Aceitar Corridas</div>
    <div>
      Sem integração ao vivo com o app, leve essa referência para a rua: para atingir <strong>${formatarMoeda(config.metaValor)}</strong> líquidos em <strong>${formatarHoras(config.metaHoras)}</strong>,
      ${textoLimiteConclusao} ${textoHoraConclusao}
    </div>
    <div style="margin-top: 6px;">
      <strong>Ritmo bruto para caber nas suas ${formatarHoras(config.metaHoras)}:</strong> para fechar <strong>${formatarMoeda(p.baseNecessariaEscolhido)}</strong> brutos no tempo alvo, o ritmo precisa girar em torno de <strong>${formatarMoeda(ritmoBrutoMeta)}/h</strong> — o que dá cerca de <strong>${formatarMoeda(valor15Min)}</strong> em <strong>15 min</strong> e <strong>${formatarMoeda(valor30Min)}</strong> em <strong>30 min</strong> de tempo total. Corridas que pagam abaixo dessa proporção pelo tempo gasto empurram seu fechamento para além das suas <strong>${formatarHoras(config.metaHoras)}</strong>.
    </div>
    <span class="alerta-tag alerta-ok">Norte: R$/km ≥ ${formatarMoeda(p.rKmReferencia)} | ritmo bruto da meta ~${formatarMoeda(ritmoBrutoMeta)}/h (${formatarMoeda(valor15Min)}/15min • ${formatarMoeda(valor30Min)}/30min)</span>
  `;
}

function calcularTurno(turno) {
  const bruto = Number(turno.faturamentoBruto ?? turno.faturamento ?? 0) || 0;
  const km = Number(turno.km) || 0;
  const horas = obterHorasTurno(turno);
  const custoCombustivel = calcularCombustivelTurno({ ...turno, km });
  const pacoteAplicado = calcularCustoPacote(config.pacoteEscolhido, bruto);
  const lucroLiquido = bruto - custoCombustivel - pacoteAplicado.custoDiario;
  const lucroPorKm = km > 0 ? lucroLiquido / km : 0;
  const ganhoPorHora = horas > 0 ? lucroLiquido / horas : 0;
  const bateuMeta = lucroLiquido >= config.metaValor;
  const excedeuLimiteKm = typeof config.limiteKmDia === "number" && config.limiteKmDia > 0 && km > config.limiteKmDia;

  return {
    ...turno,
    km,
    horas,
    horarioExibicao: formatarHorarioExibicao(turno),
    faturamentoBruto: bruto,
    custoCombustivel,
    pacoteNome: pacoteAplicado.descricaoQtd,
    custoPacote: pacoteAplicado.custoDiario,
    lucroLiquido,
    lucroPorKm,
    ganhoPorHora,
    bateuMeta,
    excedeuLimiteKm
  };
}

function atualizarKPIs(listaCalculada) {
  const totais = listaCalculada.reduce(
    (acc, item) => {
      acc.lucro += item.lucroLiquido;
      acc.km += item.km;
      acc.horas += item.horas;
      return acc;
    },
    { lucro: 0, km: 0, horas: 0 }
  );

  const mediaKm = totais.km > 0 ? totais.lucro / totais.km : 0;
  const mediaHora = totais.horas > 0 ? totais.lucro / totais.horas : 0;

  document.getElementById("kpi-lucro").textContent = formatarMoeda(totais.lucro);
  document.getElementById("kpi-km").textContent = formatarMoeda(mediaKm);
  document.getElementById("kpi-hora").textContent = formatarMoeda(mediaHora);
  document.getElementById("kpi-distancia").textContent = `${totais.km.toFixed(1)} km`;
}

function renderizarTabela(listaCalculada) {
  if (listaCalculada.length === 0) {
    tabelaCorpo.innerHTML = `<tr><td colspan="12" class="empty">Nenhum turno registrado. Adicione um turno acima.</td></tr>`;
    return;
  }

  tabelaCorpo.innerHTML = listaCalculada
    .map((item) => `
      <tr>
        <td>${String(item.data || "").split("-").reverse().join("/")}</td>
        <td>${item.horarioExibicao}</td>
        <td>${item.km.toFixed(1)} km ${item.excedeuLimiteKm ? `<span class="badge badge-low">>${config.limiteKmDia}km</span>` : ""}</td>
        <td>${formatarHoras(item.horas)}</td>
        <td>${formatarMoeda(item.faturamentoBruto)}</td>
        <td>${formatarMoeda(item.custoCombustivel)}</td>
        <td>${item.pacoteNome} (${formatarMoeda(item.custoPacote)})</td>
        <td><strong>${formatarMoeda(item.lucroLiquido)}</strong></td>
        <td>${formatarMoeda(item.lucroPorKm)}</td>
        <td>${formatarMoeda(item.ganhoPorHora)}</td>
        <td>
          <span class="badge ${item.bateuMeta ? "badge-ok" : "badge-low"}">
            ${item.bateuMeta ? "Meta batida" : "Abaixo da meta"}
          </span>
        </td>
        <td>
          <button type="button" class="btn-danger" onclick="removerTurno(${item.id})">Excluir</button>
        </td>
      </tr>
    `)
    .join("");
}

function renderizarTudo() {
  renderizarPlanejamento();
  const listaCalculada = turnos.map(calcularTurno);
  atualizarKPIs(listaCalculada);
  renderizarTabela(listaCalculada);
}

function exportarDadosJson() {
  const payload = {
    exportadoEm: new Date().toISOString(),
    config,
    turnos
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "dados.json";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  exibirMensagemBackup("Arquivo dados.json exportado com sucesso.");
}

function importarDadosJson(arquivo) {
  if (!arquivo) return;
  const leitor = new FileReader();
  leitor.onload = (evento) => {
    try {
      const dados = JSON.parse(String(evento.target?.result || ""));
      if (!dados || !Array.isArray(dados.turnos)) {
        exibirMensagemBackup("Arquivo inválido: esperado um JSON com a lista de turnos.");
        return;
      }

      if (dados.config && typeof dados.config === "object") {
        config = { ...CONFIG_PADRAO, ...dados.config };
        salvarConfig();
        preencherCamposConfig();
      }

      turnos = dados.turnos;
      salvarTurnos();
      renderizarTudo();
      exibirMensagemBackup(`Importado com sucesso: ${turnos.length} turno(s) carregado(s).`);
    } catch (e) {
      exibirMensagemBackup("Erro ao ler o arquivo JSON. Verifique se o formato está válido.");
    }
  };
  leitor.readAsText(arquivo);
}

btnExportar.addEventListener("click", exportarDadosJson);

btnImportar.addEventListener("click", () => {
  inputImportarJson.value = "";
  inputImportarJson.click();
});

inputImportarJson.addEventListener("change", (event) => {
  const arquivo = event.target.files?.[0];
  importarDadosJson(arquivo);
});

btnSalvarConfig.addEventListener("click", () => {
  const abastecimentoRaw = parseFloat(document.getElementById("cfg-abastecimento-padrao").value);
  const abastecimentoPadraoValido = !Number.isNaN(abastecimentoRaw) && abastecimentoRaw >= 0 ? abastecimentoRaw : null;

  const limiteRaw = parseFloat(document.getElementById("cfg-limite-km").value);
  const limiteKmValido = !Number.isNaN(limiteRaw) && limiteRaw > 0 ? limiteRaw : null;

  const horaCidadeRaw = parseFloat(document.getElementById("cfg-hora-cidade").value);
  const horaCidadeValida = !Number.isNaN(horaCidadeRaw) && horaCidadeRaw > 0 ? horaCidadeRaw : null;

  config = {
    metaValor: Math.max(1, parseFloat(document.getElementById("cfg-meta-valor").value) || CONFIG_PADRAO.metaValor),
    metaHoras: Math.max(0.5, parseFloat(document.getElementById("cfg-meta-horas").value) || CONFIG_PADRAO.metaHoras),
    consumoKmL: Math.max(1, parseFloat(document.getElementById("cfg-consumo").value) || CONFIG_PADRAO.consumoKmL),
    precoCombustivel: Math.max(0.1, parseFloat(document.getElementById("cfg-preco-comb").value) || CONFIG_PADRAO.precoCombustivel),
    abastecimentoPadraoDia: abastecimentoPadraoValido,
    limiteKmDia: limiteKmValido,
    horaCidade: horaCidadeValida,
    pacoteEscolhido: document.getElementById("cfg-pacote-escolhido").value
  };

  salvarConfig();
  renderizarTudo();

  const msg = document.getElementById("msg-config");
  msg.textContent = "Dados atualizados e norte de corrida recalculado.";
  setTimeout(() => { msg.textContent = ""; }, 3000);
});

formTurno.addEventListener("submit", (event) => {
  event.preventDefault();

  const horaInicio = selectHoraInicio.value;
  const horaFim = selectHoraFim.value;
  const horasCalculadas = calcularHorasEntreSeletores(horaInicio, horaFim);

  if (!horasCalculadas || horasCalculadas <= 0) {
    exibirMensagemTurno("Selecione uma Hora Término diferente da Hora Início.");
    return;
  }

  const combTurnoRaw = parseFloat(document.getElementById("combustivel-turno").value);
  const combTurnoValido = !Number.isNaN(combTurnoRaw) && combTurnoRaw >= 0 ? combTurnoRaw : null;

  const novoTurno = {
    id: Date.now(),
    data: document.getElementById("data").value,
    horaInicio,
    horaFim,
    horario: `${horaInicio} às ${horaFim}`,
    km: parseFloat(document.getElementById("km").value),
    faturamentoBruto: parseFloat(document.getElementById("faturamento").value),
    combustivelTurno: combTurnoValido
  };

  turnos.unshift(novoTurno);
  salvarTurnos();
  renderizarTudo();
  formTurno.reset();
  if (campoData) {
    campoData.valueAsDate = new Date();
  }
  selectHoraInicio.value = "14:00";
  selectHoraFim.value = "22:00";
});

function removerTurno(id) {
  turnos = turnos.filter((t) => t.id !== id);
  salvarTurnos();
  renderizarTudo();
}

btnExemplo.addEventListener("click", () => {
  turnos = [...DADOS_EXEMPLO];
  salvarTurnos();
  renderizarTudo();
});

btnLimpar.addEventListener("click", () => {
  turnos = [];
  salvarTurnos();
  renderizarTudo();
});

popularSeletoresHorario();
preencherCamposConfig();
renderizarTudo();